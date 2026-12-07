const assert = require("node:assert/strict");
const { mkdtemp, readFile, readdir, access, rm, stat } = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const { test } = require("node:test");
const { generateProject } = require("../dist/command/create");

test("Cloudflare deployment follows all eight feature selections", async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), "tony-deploy-"));
  const features = ["web", "api", "database"];
  try {
    for (let mask = 0; mask < 8; mask++) {
      const selected = features.filter((_, index) => mask & (1 << index));
      const destination = path.join(root, String(mask));
      await generateProject(destination, { projectName: `app-${mask}`, features: selected });
      const stack = await readFile(path.join(destination, "alchemy.run.ts"), "utf8");
      for (const [feature, declaration] of [
        ["web", "Cloudflare.Website.Vite"],
        ["api", "Cloudflare.Worker("],
        ["database", "Cloudflare.D1.Database"],
      ]) {
        assert.equal(
          stack.includes(declaration),
          selected.includes(feature),
          `${mask}: ${feature}`,
        );
      }
      assert.equal(
        stack.includes("VITE_API_URL"),
        selected.includes("web") && selected.includes("api"),
      );
      assert.equal(
        stack.includes("env: { DB: database }"),
        selected.includes("api") && selected.includes("database"),
      );
      if (selected.includes("api")) {
        const worker = await readFile(path.join(destination, "apps/api/src/worker.ts"), "utf8");
        assert.equal(worker.includes("createDatabase"), selected.includes("database"));
        await assert.rejects(
          access(path.join(destination, "apps/api/src/worker.with-database.ts")),
        );
        await assert.rejects(access(path.join(destination, "apps/api/src/worker.standalone.ts")));
      }
      const pkg = JSON.parse(await readFile(path.join(destination, "package.json"), "utf8"));
      assert.match(pkg.scripts.deploy, /--stage prod$/);
      assert.equal(pkg.devDependencies.alchemy, pkg.devDependencies["@alchemy.run/cloudflare"]);
    }
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("Native Shell scaffolds a standalone web runtime and keeps the selected Cloudflare backend", async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), "tony-nsh-"));
  try {
    await generateProject(root, { projectName: "studio-nsh", features: ["web", "api", "database"], webRuntime: "nsh" });
    const web = path.join(root, "apps/web");
    const pkg = JSON.parse(await readFile(path.join(web, "package.json"), "utf8"));
    assert.equal(pkg.scripts.dev, "nsh run --target web");
    assert.equal(pkg.scripts["dev:native"], "nsh run");
    assert.equal(pkg.scripts.build, "nsh package --target web -o dist");
    assert.equal(pkg.scripts.test, "nsh test");
    assert.doesNotMatch(JSON.stringify(pkg), /vite|react|build:host|ui-sdk/i);
    await access(path.join(web, "App.tsx"));
    const rootPkg = JSON.parse(await readFile(path.join(root, "package.json"), "utf8"));
    assert.equal(rootPkg.devDependencies["@alchemy.run/frontend-frameworks"], undefined);
    const cards = await readdir(path.join(web, "catalog"));
    assert.equal(cards.filter((file) => file.endsWith(".tsx") && file !== "controls.tsx").length, 67);
    assert.match(await readFile(path.join(web, "catalog/drawer.tsx"), "utf8"), /from 'nsh\/base'/);
    assert.match(await readFile(path.join(root, "DESIGN.md"), "utf8"), /Two seed colours set the brand/);
    assert.deepEqual(
      (({ seed, accent, font }) => ({ seed, accent, font }))(JSON.parse(await readFile(path.join(web, "design-defaults.json"), "utf8"))),
      { seed: "#111111", accent: "#d97746", font: "DM Sans" },
    );
    assert.ok((await stat(path.join(web, "fonts/dm-sans-latin-400-normal.woff2"))).size > 10000);
    for (const removed of ["browser", "vite.config.ts", ".nsh"]) {
      await assert.rejects(access(path.join(web, removed)));
    }
    const stack = await readFile(path.join(root, "alchemy.run.ts"), "utf8");
    assert.match(stack, /Cloudflare\.D1\.Database/);
    assert.match(stack, /Cloudflare\.Worker\(/);
    assert.doesNotMatch(stack, /Cloudflare\.Website\.Vite|VITE_API_URL/);
    assert.match(await readFile(path.join(root, "README.md"), "utf8"), /Design Studio · Native Shell/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("Better Auth adds the auth package, its tables and its deployment secret", async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), "tony-auth-"));
  try {
    await assert.rejects(
      generateProject(path.join(root, "invalid"), { projectName: "invalid", features: ["api", "auth"] }),
      /packages\/auth requires packages\/database/,
    );
    await assert.rejects(access(path.join(root, "invalid")));

    const destination = path.join(root, "app");
    await generateProject(destination, { projectName: "app", features: ["web", "api", "database", "auth"] });
    const read = (file) => readFile(path.join(destination, file), "utf8");

    assert.match(await read("packages/auth/src/index.ts"), /betterAuth\(/);
    const auth = JSON.parse(await read("packages/auth/package.json"));
    const api = JSON.parse(await read("apps/api/package.json"));
    const web = JSON.parse(await read("apps/web/package.json"));
    assert.equal(api.dependencies["@app/auth"], "workspace:*");
    assert.equal(web.dependencies["better-auth"], auth.dependencies["better-auth"]);

    assert.match(await read("packages/database/src/schema.ts"), /export const sessions/);
    assert.match(await read("packages/database/drizzle/0000_auth.sql"), /CREATE TABLE IF NOT EXISTS `sessions`/);
    assert.match(await read("apps/api/src/app.ts"), /createAuth\(/);
    assert.match(await read("apps/api/src/worker.ts"), /createAuth\(/);
    assert.match(await read("apps/api/src/create-app.ts"), /createRequireSession\(auth\)/);
    assert.match(await read("apps/web/src/lib/api.ts"), /credentials: 'include'/);
    await access(path.join(destination, "apps/web/src/lib/auth-client.ts"));

    const stack = await read("alchemy.run.ts");
    assert.match(stack, /Alchemy\.Random\('AuthSecret'\)/);
    assert.match(stack, /BETTER_AUTH_SECRET: authSecret\.text/);
    assert.match(await read(".env"), /^BETTER_AUTH_SECRET=[0-9a-f]{64}$/m);
    assert.doesNotMatch(await read(".env.example"), /BETTER_AUTH_SECRET=[0-9a-f]{64}/);
    assert.match(await read("README.md"), /## Authentication/);

    const leftovers = [];
    for (const directory of ["apps/api/src", "apps/web/src/lib", "packages/database/src", "packages/database"]) {
      for (const file of await readdir(path.join(destination, directory))) {
        if (/\.(with-auth|with-database|standalone)(\.|$)/.test(file)) leftovers.push(file);
      }
    }
    assert.deepEqual(leftovers, []);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("projects without Better Auth contain no auth files", async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), "tony-no-auth-"));
  try {
    await generateProject(root, { projectName: "app", features: ["web", "api", "database"] });
    const read = (file) => readFile(path.join(root, file), "utf8");
    for (const file of [
      "packages/auth",
      "apps/api/src/modules/auth",
      "apps/api/src/create-app.with-auth.ts",
      "apps/web/src/lib/auth-client.ts",
      "apps/web/src/lib/api.with-auth.ts",
      "packages/database/src/schema.with-auth.ts",
      "packages/database/src/index.with-auth.ts",
      "packages/database/drizzle.with-auth",
    ]) {
      await assert.rejects(access(path.join(root, file)), file);
    }
    await access(path.join(root, "packages/database/drizzle/0000_users.sql"));
    for (const file of [".env", "alchemy.run.ts", "apps/api/package.json", "apps/web/package.json", "README.md"]) {
      assert.doesNotMatch(await read(file), /better-auth|BETTER_AUTH|@app\/auth|Authentication/i, file);
    }
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("Native Shell with Better Auth uses bearer tokens instead of cookies", async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), "tony-nsh-auth-"));
  try {
    const withAuth = path.join(root, "auth");
    await generateProject(withAuth, { projectName: "app", features: ["web", "api", "database", "auth"], webRuntime: "nsh" });
    const read = (file) => readFile(path.join(withAuth, file), "utf8");
    assert.match(await read("packages/auth/src/index.ts"), /plugins: \[bearer\(\)\]/);
    await assert.rejects(access(path.join(withAuth, "packages/auth/src/index.with-bearer.ts")));
    assert.match(await read("apps/web/auth.ts"), /set-auth-token/);
    const config = JSON.parse(await read("apps/web/nsh.json"));
    assert.deepEqual(config.capabilities.network, { hosts: ["localhost"] });
    assert.equal(config.capabilities.clipboard, true);
    assert.match(await read("README.md"), /### Native Shell/);

    const withoutAuth = path.join(root, "plain");
    await generateProject(withoutAuth, { projectName: "app", features: ["web", "api", "database"], webRuntime: "nsh" });
    await assert.rejects(access(path.join(withoutAuth, "apps/web/auth.ts")));
    const plain = JSON.parse(await readFile(path.join(withoutAuth, "apps/web/nsh.json"), "utf8"));
    assert.equal(plain.capabilities.network, undefined);

    const vite = path.join(root, "vite");
    await generateProject(vite, { projectName: "app", features: ["web", "api", "database", "auth"] });
    assert.doesNotMatch(await readFile(path.join(vite, "packages/auth/src/index.ts"), "utf8"), /bearer/);
    await assert.rejects(access(path.join(vite, "packages/auth/src/index.with-bearer.ts")));
    assert.doesNotMatch(await readFile(path.join(vite, "README.md"), "utf8"), /### Native Shell/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("storage adds the package, the files module and the R2 bucket for each selection", async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), "tony-storage-"));
  const exists = (file) => access(file).then(() => true, () => false);
  try {
    for (const base of [["api"], ["api", "database"], ["web", "api", "database", "auth"], ["web"]]) {
      const destination = path.join(root, base.join("-"));
      await generateProject(destination, { projectName: "app", features: [...base, "storage"] });
      const read = (file) => readFile(path.join(destination, file), "utf8");
      const withApi = base.includes("api");
      const withDatabase = base.includes("database");
      const withAuth = base.includes("auth");

      for (const file of ["port.ts", "index.ts", "cloudflare.ts", "config.ts", "contract.ts", "storage.test.ts"]) {
        await access(path.join(destination, "packages/storage/src", file));
      }
      assert.deepEqual((await readdir(path.join(destination, "packages/storage/src/adapters"))).sort(), [
        "disk.ts",
        "gcs.ts",
        "r2.ts",
        "s3.ts",
      ]);
      const storage = JSON.parse(await read("packages/storage/package.json"));
      assert.deepEqual(Object.keys(storage.dependencies), ["aws4fetch"]);
      assert.equal(JSON.parse(await read("package.json")).scripts["storage:test"], "bun run --filter @app/storage test");
      assert.match(await read(".env"), /^STORAGE_DRIVER=disk$/m);
      assert.match(await read(".env.example"), /^STORAGE_DISK_PATH=packages\/storage\/data$/m);
      assert.match(await read(".gitignore"), /^packages\/storage\/data$/m);
      assert.match(await read("README.md"), /## Files/);

      const stack = await read("alchemy.run.ts");
      assert.match(stack, /const bucket = yield\* Cloudflare\.R2\.Bucket\('Files'\)/);
      assert.equal(stack.includes("BUCKET: bucket"), withApi);
      assert.equal(stack.includes("DB: database"), withApi && withDatabase);
      assert.equal(stack.includes("BETTER_AUTH_SECRET: authSecret.text"), withAuth);

      assert.equal(await exists(path.join(destination, "apps/api/src/modules/files")), withApi);
      if (withApi) {
        const api = JSON.parse(await read("apps/api/package.json"));
        assert.equal(api.dependencies["@app/storage"], "workspace:*");
        assert.equal(api.dependencies["drizzle-orm"] !== undefined, withDatabase);
        assert.match(await read("apps/api/src/app.ts"), /from "@app\/storage"/);
        assert.match(await read("apps/api/src/worker.ts"), /from "@app\/storage\/cloudflare"/);
        assert.equal((await read("apps/api/src/worker.ts")).includes("createDatabase"), withDatabase);
        assert.equal((await read("apps/api/src/modules/files/files.service.ts")).includes("@app/database"), withDatabase);
        assert.equal(await exists(path.join(destination, "apps/api/src/create-app.ts")), withDatabase);
        if (withDatabase) {
          const createApp = await read("apps/api/src/create-app.ts");
          assert.match(createApp, /createFilesRoute\(filesService/);
          // With auth, the files routes are inside the guard that requires a session.
          assert.equal(/guard\([\s\S]*createFilesRoute\(filesService, findOwnerId\)/.test(createApp), withAuth);
        }
      }
      if (withDatabase) {
        assert.match(await read("packages/database/src/schema.ts"), /export const files = sqliteTable\('files'/);
        assert.equal((await read("packages/database/src/schema.ts")).includes("export const sessions"), withAuth);
        const migration = withAuth ? "0000_auth_storage" : "0000_storage";
        assert.deepEqual((await readdir(path.join(destination, "packages/database/drizzle"))).sort(), [`${migration}.sql`, "meta"]);
        assert.match(await read(`packages/database/drizzle/${migration}.sql`), /CREATE TABLE IF NOT EXISTS `files`/);
        assert.match(await read("packages/database/src/index.ts"), new RegExp(`drizzle/${migration}\\.sql`));
        assert.equal(JSON.parse(await read("packages/database/drizzle/meta/_journal.json")).entries[0].tag, migration);
      }

      const leftovers = [];
      for (const directory of ["apps/api/src", "apps/api/src/modules/files", "packages/database/src", "packages/database"]) {
        if (!(await exists(path.join(destination, directory)))) continue;
        for (const file of await readdir(path.join(destination, directory))) {
          if (/\.(with-[a-z-]+|standalone)(\.|$)/.test(file)) leftovers.push(`${directory}/${file}`);
        }
      }
      assert.deepEqual(leftovers, [], base.join("+"));
    }
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("projects without storage contain no storage files", async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), "tony-no-storage-"));
  try {
    for (const features of [["api"], ["web", "api", "database"], ["web", "api", "database", "auth"]]) {
      const destination = path.join(root, features.join("-"));
      await generateProject(destination, { projectName: "app", features });
      const read = (file) => readFile(path.join(destination, file), "utf8");
      await assert.rejects(access(path.join(destination, "packages/storage")));
      await assert.rejects(access(path.join(destination, "apps/api/src/modules/files")));
      for (const directory of ["apps/api/src", ...(features.includes("database") ? ["packages/database/src", "packages/database"] : [])]) {
        for (const file of await readdir(path.join(destination, directory))) {
          assert.doesNotMatch(file, /storage/, `${directory}/${file}`);
        }
      }
      for (const file of [".env", "alchemy.run.ts", "package.json", "apps/api/package.json", "apps/api/src/app.ts", "apps/api/src/worker.ts", "README.md"]) {
        assert.doesNotMatch(await read(file), /@app\/storage|STORAGE_|R2\.Bucket|BUCKET|## Files/, file);
      }
      if (features.includes("database")) {
        assert.doesNotMatch(await read("packages/database/src/schema.ts"), /files/);
      }
    }
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
