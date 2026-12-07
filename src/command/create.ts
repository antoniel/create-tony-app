import chalk from 'chalk';
import { Input, prompt } from 'enquirer';
import { randomBytes } from 'crypto';
import execa from 'execa';
import * as fs from 'fs-extra';
import ora from 'ora';
import path from 'path';
import { writeDeployment } from './deployment';
import { missingRequirements, promptComposeTree, type Feature } from './compose-tree';

export type WebRuntime = 'vite' | 'nsh';

interface ProjectSelection {
  projectName: string;
  features: Feature[];
  webRuntime?: WebRuntime;
}

export async function create(projectName?: string) {
  printBrand();

  const selection = await askProjectSelection(projectName);
  const projectPath = path.resolve(process.cwd(), selection.projectName);

  if (await fs.pathExists(projectPath)) {
    throw new Error(`The folder ${chalk.bold(selection.projectName)} already exists.`);
  }

  const spinner = ora(`Creating ${chalk.bold.green(selection.projectName)}...`).start();

  try {
    await generateProject(projectPath, selection);
    spinner.text = 'Installing dependencies with Bun...';
    await execa('bun', ['install'], { cwd: projectPath });
    await execa('git', ['init'], { cwd: projectPath });
    spinner.text = 'Formatting the generated project...';
    await execa('bun', ['run', 'format'], { cwd: projectPath });
    if (selection.features.includes('database')) {
      spinner.text = 'Preparing SQLite...';
      await execa('bun', ['run', 'db:ensure'], { cwd: projectPath });
    }
    spinner.succeed(`Created ${chalk.bold.green(selection.projectName)}`);
  } catch (error) {
    spinner.fail('Failed to create project');
    await fs.remove(projectPath);
    throw error;
  }

  printNextSteps(selection);
}

async function askProjectSelection(projectName?: string): Promise<ProjectSelection> {
  const name = projectName?.trim() || (await new Input({
    name: 'projectName',
    message: 'Project name',
    initial: 'my-app',
    result: (value: string) => value.trim(),
    validate: (value: string) => value.trim().length > 0 || 'Enter a project name',
  }).run());

  const safeName = toPackageName(name);
  if (!safeName) {
    throw new Error('Project name must contain letters or numbers.');
  }

  const features = await promptComposeTree(safeName);
  if (!features.includes('web')) return { projectName: safeName, features };

  const { webRuntime }: { webRuntime: WebRuntime } = await prompt({
    type: 'select',
    name: 'webRuntime',
    message: 'Web runtime',
    choices: [
      { name: 'vite', message: 'Vite · React + Chakra UI' },
      { name: 'nsh', message: 'NSH · Native Shell for web and native' },
    ],
  });
  return { projectName: safeName, features, webRuntime };
}

const FEATURE_PATHS: Record<Feature, string> = {
  web: 'apps/web',
  api: 'apps/api',
  database: 'packages/database',
  auth: 'packages/auth',
  storage: 'packages/storage',
};

export async function generateProject(projectPath: string, selection: ProjectSelection) {
  const [missing] = missingRequirements(selection.features);
  if (missing) {
    throw new Error(`${FEATURE_PATHS[missing.feature]} requires ${FEATURE_PATHS[missing.required]}.`);
  }

  await fs.ensureDir(projectPath);
  await fs.copy(templatePath('root'), projectPath);
  // DESIGN.md describes the Native Shell design system. Other selections have no code that follows it.
  if (!(selection.features.includes('web') && selection.webRuntime === 'nsh')) {
    await fs.remove(path.join(projectPath, 'DESIGN.md'));
  }
  await fs.copy(path.resolve(__dirname, '../../.agents/skills'), path.join(projectPath, '.agents/skills'));

  for (const feature of selection.features) {
    const destination = path.join(projectPath, FEATURE_PATHS[feature]);
    const template = feature === 'web' && selection.webRuntime === 'nsh' ? 'nsh' : feature;
    await fs.copy(templatePath(template), destination, template === 'nsh' ? {
      filter: (source) => !['.nsh', '.npmignore', 'dist'].includes(path.basename(source)),
    } : {});
  }

  await writeRootPackageJson(projectPath, selection);
  await writeFeaturePackageJson(projectPath, selection);
  await writeConditionalFiles(projectPath, selection);
  await writeStorageFiles(projectPath, selection);
  await writeDeployment(projectPath, selection);
  await renameGitIgnoreFiles(projectPath);
}

async function writeRootPackageJson(projectPath: string, selection: ProjectSelection) {
  const databaseScripts = selection.features.includes('database')
    ? {
        'db:ensure': 'bun run --filter @app/database db:ensure',
        'db:generate': 'bun run --filter @app/database db:generate',
        'db:migrate': 'bun run --filter @app/database db:migrate',
        'db:push': 'bun run --filter @app/database db:push',
        'db:studio': 'bun run --filter @app/database db:studio',
      }
    : {};

  await fs.outputJSON(path.join(projectPath, 'package.json'), {
    name: selection.projectName,
    private: true,
    type: 'module',
    packageManager: 'bun@1.3.14',
    workspaces: ['apps/*', 'packages/*'],
    scripts: {
      dev: 'turbo dev',
      build: 'turbo build',
      lint: 'turbo lint',
      format: 'oxfmt --write .',
      'format:check': 'oxfmt --check .',
      typecheck: 'turbo typecheck && tsc -p tsconfig.deploy.json',
      ...databaseScripts,
      'deploy:login': 'alchemy profile edit --add Cloudflare',
      'deploy:plan': 'TONY_CLOUDFLARE=1 alchemy plan --stage prod',
      deploy: 'TONY_CLOUDFLARE=1 alchemy deploy --stage prod',
    },
    devDependencies: {
      alchemy: '2.0.0-beta.87',
      '@alchemy.run/cloudflare': '2.0.0-beta.87',
      ...(selection.webRuntime === 'nsh' ? {} : { '@alchemy.run/frontend-frameworks': '2.0.0-beta.87' }),
      effect: '^4.1.4',
      '@effect/platform-bun': '^4.1.4',
      '@effect/platform-node': '^4.1.4',
      '@cloudflare/workers-types': '5.20261117.1',
      '@oxlint/plugins': '^1.80.0',
      '@types/bun': '^1.3.10',
      '@types/node': '^22.10.2',
      oxfmt: '^0.65.0',
      oxlint: '^1.80.0',
      turbo: '^2.10.12',
      typescript: '^5.7.3',
    },
  }, { spaces: 2 });
}

async function writeFeaturePackageJson(projectPath: string, selection: ProjectSelection) {
  const selected = new Set(selection.features);

  if (selected.has('web')) {
    await fs.outputJSON(
      path.join(projectPath, 'apps/web/package.json'),
      selection.webRuntime === 'nsh' ? nshPackageJson() : webPackageJson(selected.has('api'), selected.has('auth')),
      { spaces: 2 }
    );
  }

  if (selected.has('api')) {
    await fs.outputJSON(path.join(projectPath, 'apps/api/package.json'), apiPackageJson(selected.has('database'), selected.has('auth')), { spaces: 2 });
  }

  if (selected.has('database')) {
    await fs.outputJSON(path.join(projectPath, 'packages/database/package.json'), databasePackageJson(), { spaces: 2 });
  }

  if (selected.has('auth')) {
    await fs.outputJSON(path.join(projectPath, 'packages/auth/package.json'), authPackageJson(), { spaces: 2 });
  }
}

async function writeConditionalFiles(projectPath: string, { features, projectName, webRuntime }: ProjectSelection) {
  const selected = new Set(features);

  if (selected.has('web')) {
    const readme = path.join(projectPath, 'README.md');
    const contents = await fs.readFile(readme, 'utf8');
    const studio = await fs.readFile(templatePath(`${webRuntime === 'nsh' ? 'nsh' : 'web'}/README.md`), 'utf8');
    await fs.writeFile(readme, contents.replace('<!-- studio -->', studio.trimEnd()));
    await fs.remove(path.join(projectPath, 'apps/web/README.md'));
  }

  if (selected.has('api') || selected.has('database')) {
    const withDatabase = selected.has('database');
    const secret = selected.has('auth') ? randomBytes(32).toString('hex') : undefined;
    await fs.outputFile(
      path.join(projectPath, '.env.example'),
      rootEnvFile(withDatabase, secret && 'replace-with-a-random-secret-of-32-characters-or-more')
    );
    await fs.outputFile(path.join(projectPath, '.env'), rootEnvFile(withDatabase, secret));
    await fs.remove(path.join(projectPath, 'packages/database/.env.example')).catch(() => undefined);
  }

  if (selected.has('database')) {
    await appendDatabaseReadme(projectPath);
    const databasePath = path.join(projectPath, 'packages/database');
    for (const file of ['src/schema.ts', 'src/index.ts', 'drizzle']) {
      await applyVariant(databasePath, file, [selected.has('auth') ? 'with-auth' : 'base', 'with-auth']);
    }
  }

  if (selected.has('auth')) {
    const withBearer = selected.has('web') && webRuntime === 'nsh';
    await applyVariant(path.join(projectPath, 'packages/auth/src'), 'index.ts', [withBearer ? 'with-bearer' : 'base', 'with-bearer']);
    await appendAuthReadme(projectPath, withBearer);
  }

  if (selected.has('api')) {
    const variant = selected.has('auth')
      ? 'with-auth'
      : selected.has('database')
        ? 'with-database'
        : 'standalone';
    const apiSourcePath = path.join(projectPath, 'apps/api/src');

    for (const file of ['app.ts', 'env.ts', 'worker.ts']) {
      await applyVariant(apiSourcePath, file, [variant, 'standalone', 'with-database', 'with-auth']);
    }
    await applyVariant(apiSourcePath, 'create-app.ts', [selected.has('auth') ? 'with-auth' : 'base', 'with-auth']);

    if (!selected.has('database')) {
      await fs.remove(path.join(apiSourcePath, 'create-app.ts'));
      await fs.remove(path.join(apiSourcePath, 'modules/users'));
    }
    if (!selected.has('auth')) {
      await fs.remove(path.join(apiSourcePath, 'modules/auth'));
    }
  }

  if (selected.has('web') && webRuntime === 'nsh') {
    const configPath = path.join(projectPath, 'apps/web/nsh.json');
    const config = await fs.readJSON(configPath);
    const identifier = projectName.replace(/[^a-z0-9]/g, '');
    const capabilities = selected.has('auth')
      ? { ...config.capabilities, network: { hosts: ['localhost'] } }
      : config.capabilities;
    await fs.outputJSON(configPath, { ...config, id: `com.tony.app${identifier}`, capabilities }, { spaces: 2 });
    if (!selected.has('auth')) {
      await fs.remove(path.join(projectPath, 'apps/web/auth.ts'));
    }
  }

  if (selected.has('web') && webRuntime !== 'nsh') {
    const source = selected.has('api') ? 'index.with-api.tsx' : 'index.standalone.tsx';
    const webSourcePath = path.join(projectPath, 'apps/web/src');
    const routesPath = path.join(webSourcePath, 'routes');
    await fs.move(path.join(routesPath, source), path.join(routesPath, 'index.tsx'), {
      overwrite: true,
    });
    await fs.remove(path.join(routesPath, selected.has('api') ? 'index.standalone.tsx' : 'index.with-api.tsx'));

    if (!selected.has('api')) {
      await fs.remove(path.join(webSourcePath, 'lib/api.ts'));
      await fs.remove(path.join(webSourcePath, 'lib/eden.ts'));
      await fs.remove(path.join(webSourcePath, 'modules'));
    } else if (!selected.has('database')) {
      await fs.remove(path.join(webSourcePath, 'modules/users'));
    }
    if (selected.has('api')) {
      await applyVariant(webSourcePath, 'lib/api.ts', [selected.has('auth') ? 'with-auth' : 'base', 'with-auth']);
    } else {
      await fs.remove(path.join(webSourcePath, 'lib/api.with-auth.ts'));
    }
    if (!selected.has('auth')) {
      await fs.remove(path.join(webSourcePath, 'lib/auth-client.ts'));
    }
  }
}

// Template variants sit next to the default file as `name.<variant>.ext`.
// The first entry is the variant to keep; `base` keeps the default file.
async function applyVariant(directory: string, file: string, [keep, ...variants]: string[]) {
  const extension = path.extname(file);
  const stem = file.slice(0, file.length - extension.length);
  const variantPath = (variant: string) => path.join(directory, `${stem}.${variant}${extension}`);

  if (keep !== 'base') {
    await fs.remove(path.join(directory, file));
    await fs.move(variantPath(keep), path.join(directory, file));
  }
  for (const variant of variants) {
    if (variant !== keep) {
      await fs.remove(variantPath(variant));
    }
  }
}

async function appendAuthReadme(projectPath: string, withBearer: boolean) {
  await fs.appendFile(
    path.join(projectPath, 'README.md'),
    `
## Authentication

\`packages/auth\` configures [Better Auth](https://www.better-auth.com/) with email and password. The API serves it at \`/api/auth/*\`, and \`GET /me\` returns the signed-in user or 401. The \`users\`, \`sessions\`, \`accounts\` and \`verifications\` tables are in \`packages/database/src/schema.ts\`. Add providers and plugins in \`packages/auth/src/index.ts\`; when a plugin adds tables, add them to the schema and run \`bun run db:generate\`.

The root \`.env\` holds the local settings:

- \`BETTER_AUTH_SECRET\` — signs sessions. Create generated one for this workspace.
- \`BETTER_AUTH_URL\` — the public URL of the API.
- \`TRUSTED_ORIGINS\` — comma-separated origins that can call the auth routes, such as the web app.

In production, Alchemy creates the secret and keeps it in the deployment state. Set \`TRUSTED_ORIGINS\` in the shell to the web URL before \`bun run deploy\`. Browsers send the session cookie only to the same site, so serve the web app and the API from one custom domain; two \`workers.dev\` subdomains are different sites.
${withBearer ? nshAuthReadme : ''}`
  );
}

const nshAuthReadme = `
### Native Shell

NSH keeps no cookies, so \`packages/auth\` enables the Better Auth bearer plugin and \`apps/web/auth.ts\` saves the session token with \`Storage\`. It exports \`signUp\`, \`signIn\`, \`signOut\`, \`restoreSession\`, the \`user\` signal and \`authFetch\` for calls to the API. No sign-in screen is generated.

- Add the URL that \`nsh run --target web\` prints to \`TRUSTED_ORIGINS\`.
- \`apps/web/nsh.json\` permits network access to \`localhost\` only. Add the host of the deployed API to \`capabilities.network.hosts\`, and set \`apiUrl\` in \`apps/web/auth.ts\`.
`;

async function appendDatabaseReadme(projectPath: string) {
  await fs.appendFile(
    path.join(projectPath, 'README.md'),
    `
## Database

The workspace uses SQLite through Bun's built-in driver. Create prepares the database file and starter \`users\` table, and the same file opens whenever the API imports \`@app/database\`. Point \`DATABASE_URL\` in the root \`.env\` at \`packages/database/data.db\`.

Production uses Cloudflare D1 through the \`DB\` Worker binding. Local SQLite data is separate from production. Alchemy applies SQL migrations from \`packages/database/drizzle\` on deploy. Generate and commit migrations after schema changes; \`db:push\` only changes the local database.

Run Drizzle from the workspace root:

- \`bun run db:ensure\` — create the SQLite file and starter tables
- \`bun run db:generate\` — generate migrations from the schema
- \`bun run db:migrate\` — apply generated migrations
- \`bun run db:push\` — push schema changes directly
- \`bun run db:studio\` — open Drizzle Studio
`
  );
}

// Everything that `packages/storage` adds to a project. It runs after the other
// variants are in place, so each storage variant extends the file already selected.
async function writeStorageFiles(projectPath: string, { features }: ProjectSelection) {
  const selected = new Set(features);
  const withStorage = selected.has('storage');
  const withDatabase = selected.has('database');

  if (withDatabase) {
    const variant = selected.has('auth') ? 'with-auth-storage' : 'with-storage';
    for (const file of ['src/schema.ts', 'src/index.ts', 'drizzle']) {
      await applyVariant(path.join(projectPath, 'packages/database'), file, [
        withStorage ? variant : 'base',
        'with-storage',
        'with-auth-storage',
      ]);
    }
  }

  if (selected.has('api')) {
    const apiSourcePath = path.join(projectPath, 'apps/api/src');
    const variants = ['with-storage', 'with-database-storage', 'with-auth-storage'];
    const variant = variants[selected.has('auth') ? 2 : withDatabase ? 1 : 0];
    for (const file of ['app.ts', 'worker.ts']) {
      await applyVariant(apiSourcePath, file, [withStorage ? variant : 'base', ...variants]);
    }
    // Without a database, `app.ts` and `worker.ts` build the app and there is no `create-app.ts`.
    await applyVariant(apiSourcePath, 'create-app.ts', [
      withStorage && withDatabase ? variant : 'base',
      'with-database-storage',
      'with-auth-storage',
    ]);
    await applyVariant(apiSourcePath, 'modules/files/files.service.ts', [
      withStorage && withDatabase ? 'with-database' : 'base',
      'with-database',
    ]);
    if (!withStorage) {
      await fs.remove(path.join(apiSourcePath, 'modules/files'));
    }
  }

  if (!withStorage) return;

  await fs.outputJSON(path.join(projectPath, 'packages/storage/package.json'), storagePackageJson(), { spaces: 2 });
  await updateJson(path.join(projectPath, 'package.json'), (root) => ({
    ...root,
    scripts: { ...root.scripts, 'storage:test': 'bun run --filter @app/storage test' },
  }));
  if (selected.has('api')) {
    await updateJson(path.join(projectPath, 'apps/api/package.json'), (api) => ({
      ...api,
      dependencies: {
        ...api.dependencies,
        '@app/storage': 'workspace:*',
        ...(withDatabase ? { 'drizzle-orm': DRIZZLE_ORM_VERSION } : {}),
      },
    }));
  }
  for (const file of ['.env.example', '.env']) {
    await fs.appendFile(path.join(projectPath, file), 'STORAGE_DRIVER=disk\nSTORAGE_DISK_PATH=packages/storage/data\n');
  }
  await appendStorageReadme(projectPath, selected.has('api'), withDatabase, selected.has('auth'));
}

async function updateJson(file: string, update: (contents: any) => object) {
  await fs.outputJSON(file, update(await fs.readJSON(file)), { spaces: 2 });
}

const DRIZZLE_ORM_VERSION = '^0.45.2';

function storagePackageJson() {
  return {
    name: '@app/storage',
    private: true,
    type: 'module',
    exports: { '.': './src/index.ts', './cloudflare': './src/cloudflare.ts', './port': './src/port.ts' },
    scripts: {
      lint: 'oxlint .',
      typecheck: 'tsc --noEmit',
      test: 'bun test',
    },
    dependencies: {
      // Signature V4 on fetch and Web Crypto: 2.5 kB gzipped, runs on Bun and on Workers.
      aws4fetch: '^1.0.20',
    },
    devDependencies: {
      // The local Workers runtime, for the R2 contract test.
      miniflare: '^4.20260730.0',
    },
  };
}

async function appendStorageReadme(projectPath: string, withApi: boolean, withDatabase: boolean, withAuth: boolean) {
  const api = withApi
    ? `
The \`files\` module in \`apps/api/src/modules/files\` shows the port in use:

- \`POST /files\` — upload one file in the multipart field \`file\`
- \`GET /files/:id\` — download the file
- \`DELETE /files/:id\` — remove the file

\`files.models.ts\` holds the accepted types and the maximum size (10 MB).${
        withDatabase
          ? ' The `files` table in `packages/database/src/schema.ts` keeps the key, the original name, the type, the size, the owner and the date.'
          : ' Without a database, the storage metadata keeps the original name.'
      }${withAuth ? ' The routes require a session, and the signed-in user becomes the owner of an upload. Each signed-in user can download and remove each file; add your own rules in `files.service.ts`.' : ''}
`
    : '';

  await fs.appendFile(
    path.join(projectPath, 'README.md'),
    `
## Files

\`packages/storage\` stores files behind one small interface, \`ObjectStorage\` in \`src/port.ts\`: \`put\`, \`get\`, \`head\`, \`delete\`, \`list\` and \`signedUrl\`. Application code imports the types from \`@app/storage/port\` and does not know the provider. \`createStorage\` selects the provider from the environment:

| \`STORAGE_DRIVER\` | Provider | Settings |
| --- | --- | --- |
| \`disk\` (default on Bun) | A local folder | \`STORAGE_DISK_PATH\`, default \`packages/storage/data\` |
| \`r2\` (default on Workers) | Cloudflare R2 through the \`BUCKET\` binding | none |
| \`s3\` | AWS S3 and compatible services, including R2 through its S3 API | \`S3_BUCKET\`, \`S3_ACCESS_KEY_ID\`, \`S3_SECRET_ACCESS_KEY\`, \`S3_REGION\`, \`S3_ENDPOINT\` |
| \`gcs\` | Google Cloud Storage with an HMAC key | \`GCS_BUCKET\`, \`GCS_ACCESS_KEY_ID\`, \`GCS_SECRET_ACCESS_KEY\` |

\`bun dev\` uses the local folder and does not need Docker. In production, Alchemy creates the R2 bucket and binds it to the API Worker as \`BUCKET\`. Alchemy does not delete a bucket that has objects. To use \`s3\` or \`gcs\` in production, add \`STORAGE_DRIVER\` and the provider settings to the Worker \`env\` in \`alchemy.run.ts\`.

\`signedUrl\` returns a URL that lets a browser upload or download a file without the API. The \`s3\` and \`gcs\` providers support it. The \`disk\` and \`r2\` providers return \`null\`, because an R2 binding cannot sign; use \`s3\` with R2 API credentials when the app needs signed URLs. \`put\` receives the full body, so send large files through a signed URL.

The S3 and Google adapters use \`fetch\` with [aws4fetch](https://github.com/mhart/aws4fetch) and not the official SDKs, which keeps the Worker bundle small. On disk, a key cannot also be the folder of another key (\`a\` and \`a/b\`).
${api}
\`bun run storage:test\` runs one contract test against each adapter that it can reach: disk and R2 (in Miniflare) each time, S3 and Google Cloud when the \`TEST_S3_*\` or \`TEST_GCS_*\` variables are set. \`packages/storage/src/storage.test.ts\` lists the variables.

To add a provider, write \`packages/storage/src/adapters/<name>.ts\` with a function that returns an \`ObjectStorage\`, add its \`case\` to \`src/config.ts\`, and add it to \`src/storage.test.ts\`. The provider is ready when the contract test passes.
`
  );
}

async function renameGitIgnoreFiles(projectPath: string) {
  const files = await fs.readdir(projectPath);
  if (files.includes('gitignore')) {
    await fs.move(path.join(projectPath, 'gitignore'), path.join(projectPath, '.gitignore'));
  }
}

function templatePath(name: string) {
  return path.resolve(__dirname, `../../templates/${name}`);
}

function nshPackageJson() {
  return {
    name: '@app/web',
    private: true,
    type: 'module',
    scripts: {
      dev: 'nsh run --target web',
      'dev:native': 'nsh run',
      build: 'nsh package --target web -o dist',
      lint: 'oxlint .',
      typecheck: 'nsh check',
      test: 'nsh test',
    },
  };
}

const studioDependencies = {
  '@ui-sdk/core': '0.1.0-beta.6',
  '@ui-sdk/react': '0.1.0-beta.6',
  '@tanstack/react-router': '^1.170.32',
  react: '^19.2.0',
  'react-dom': '^19.2.0',
};

const studioDevDependencies = {
  '@types/react': '^19.2.10',
  '@types/react-dom': '^19.2.0',
  '@webgpu/types': '0.1.69',
};

function webPackageJson(withApi: boolean, withAuth: boolean) {
  return {
    name: '@app/web',
    private: true,
    type: 'module',
    scripts: {
      dev: 'vite dev --port 3000',
      build: 'chakra typegen src/theme/index.ts && vite build',
      'generate-routes': 'tsr generate',
      typegen: 'chakra typegen src/theme/index.ts',
      postinstall: 'chakra typegen src/theme/index.ts',
      lint: 'oxlint .',
      typecheck: 'tsr generate && chakra typegen src/theme/index.ts && tsc --noEmit',
    },
    dependencies: {
      ...(withApi ? { '@elysia/eden': '^1.4.10' } : {}),
      ...(withAuth ? { 'better-auth': BETTER_AUTH_VERSION } : {}),
      ...studioDependencies,
      '@chakra-ui/react': '^3.36.1',
      '@phosphor-icons/react': '^2.1.10',
      '@emotion/react': '^11.14.0',
      'react-icons': '^5.5.0',
      '@tanstack/react-query': '^5.102.8',
      '@tanstack/react-router-ssr-query': '^1.167.2',
      '@tanstack/react-start': '^1.168.49',
      nitro: '3.0.260610-beta',
      mesurer: '^0.1.0',
      'next-themes': '^0.4.6',
      nuqs: '^2.10.1',
    },
    devDependencies: {
      ...(withApi
        ? { '@app/api': 'workspace:*', elysia: '^1.4.30' }
        : {}),
      ...studioDevDependencies,
      '@chakra-ui/cli': '^3.36.1',
      '@tanstack/router-cli': '^1.167.33',
      '@vitejs/plugin-react': '^6.1.0',
      'code-inspector-plugin': '^2.0.8',
      vite: '^8.2.2',
    },
  };
}

const BETTER_AUTH_VERSION = '^1.7.30';

function apiPackageJson(withDatabase: boolean, withAuth: boolean) {
  return {
    name: '@app/api',
    private: true,
    type: 'module',
    exports: { '.': './src/app.ts' },
    scripts: {
      dev: 'bun --env-file=../../.env --watch src/index.ts',
      build: 'bun build src/index.ts --target bun --outdir dist',
      start: 'bun --env-file=../../.env dist/index.js',
      lint: 'oxlint .',
      typecheck: 'tsc --noEmit',
    },
    dependencies: {
      ...(withAuth ? { '@app/auth': 'workspace:*' } : {}),
      ...(withDatabase ? { '@app/database': 'workspace:*' } : {}),
      '@elysiajs/cors': '^1.4.1',
      elysia: '^1.4.30',
    },
    devDependencies: {},
  };
}

function databasePackageJson() {
  return {
    name: '@app/database',
    private: true,
    type: 'module',
    exports: { '.': './src/index.ts', './schema': './src/schema.ts', './cloudflare': './src/cloudflare.ts' },
    scripts: {
      build: 'bun build src/index.ts --target bun --outdir dist',
      lint: 'oxlint .',
      typecheck: 'tsc --noEmit',
      'db:ensure': 'bun --env-file=../../.env src/index.ts',
      'db:generate': 'bun --env-file=../../.env x drizzle-kit generate --config drizzle.cloudflare.config.ts',
      'db:migrate': 'bun --env-file=../../.env x drizzle-kit migrate',
      'db:push': 'bun --env-file=../../.env x drizzle-kit push',
      'db:studio': 'bun --env-file=../../.env x drizzle-kit studio',
    },
    dependencies: {
      'drizzle-orm': '^0.45.2',
    },
    devDependencies: {
      'drizzle-kit': '^0.31.10',
      '@libsql/client': '^0.18.0',
    },
  };
}

function authPackageJson() {
  return {
    name: '@app/auth',
    private: true,
    type: 'module',
    exports: { '.': './src/index.ts' },
    scripts: {
      lint: 'oxlint .',
      typecheck: 'tsc --noEmit',
    },
    dependencies: {
      '@app/database': 'workspace:*',
      'better-auth': BETTER_AUTH_VERSION,
      'drizzle-orm': '^0.45.2',
    },
    devDependencies: {},
  };
}

function rootEnvFile(withDatabase: boolean, authSecret?: string) {
  const lines = ['PORT=3001'];
  if (withDatabase) {
    lines.push('DATABASE_URL=packages/database/data.db');
  }
  if (authSecret) {
    lines.push(
      `BETTER_AUTH_SECRET=${authSecret}`,
      'BETTER_AUTH_URL=http://localhost:3001',
      'TRUSTED_ORIGINS=http://localhost:3000'
    );
  }
  return `${lines.join('\n')}\n`;
}

function toPackageName(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function printNextSteps({ projectName, features, webRuntime }: ProjectSelection) {
  console.log(`\n  ${chalk.dim('$')} cd ${projectName}`);
  if (features.includes('web') && webRuntime === 'nsh') {
    console.log('  Install Native Shell from https://nsh.dev/docs/installation/');
  }
  console.log(`  ${chalk.dim('$')} bun dev`);
  if (features.includes('database')) {
    console.log(`\n  SQLite is ready in ${chalk.cyan('packages/database/data.db')}.`);
    console.log(`  Use ${chalk.cyan('bun run db:studio')} to browse it.`);
  }
  if (webRuntime === 'nsh') {
    console.log(`\n  Package the website: ${chalk.cyan('bun run build')}.`);
  }
  if (webRuntime !== 'nsh' || features.some((feature) => feature !== 'web')) {
    console.log(`\n  Deploy to Cloudflare: ${chalk.cyan('bun run deploy:login')} then ${chalk.cyan('bun run deploy')}.`);
  }
  console.log();
}

function printBrand() {
  console.log(chalk.blue.bold('\n  Create Tony App\n'));
}
