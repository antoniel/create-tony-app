import * as fs from "fs-extra";
import path from "path";
import type { Feature } from "./compose-tree";
import type { WebRuntime } from "./create";

export async function writeDeployment(
  projectPath: string,
  selection: { projectName: string; features: Feature[]; webRuntime?: WebRuntime },
) {
  const selected = new Set(selection.features);
  const resources: string[] = [];
  const outputs: string[] = [];

  if (selected.has("database")) {
    resources.push(`    const database = yield* Cloudflare.D1.Database('Database', {
      migrations: './packages/database/drizzle',
    });`);
    outputs.push("databaseId: database.databaseId");
  }
  if (selected.has("auth")) {
    resources.push(`    const authSecret = yield* Alchemy.Random('AuthSecret');`);
  }
  if (selected.has("storage")) {
    // Alchemy does not delete a bucket that has objects, so a removed stack keeps the files.
    resources.push(`    const bucket = yield* Cloudflare.R2.Bucket('Files');`);
    outputs.push("bucketName: bucket.bucketName");
  }
  if (selected.has("api")) {
    const bindings = [
      ...(selected.has("database") ? ["DB: database"] : []),
      ...(selected.has("storage") ? ["BUCKET: bucket"] : []),
      ...(selected.has("auth")
        ? ["BETTER_AUTH_SECRET: authSecret.text", "TRUSTED_ORIGINS: process.env.TRUSTED_ORIGINS ?? ''"]
        : []),
    ];
    const env =
      bindings.length > 1
        ? `env: {\n        ${bindings.join(",\n        ")},\n      },`
        : bindings.length === 1
          ? `env: { ${bindings[0]} },`
          : "";
    resources.push(`    const api = yield* Cloudflare.Worker('Api', {
      main: './apps/api/src/worker.ts',
      ${env}
    });`);
    outputs.push("apiUrl: api.url");
  }
  if (selected.has("web") && selection.webRuntime !== "nsh") {
    resources.push(`    const web = yield* Cloudflare.Website.Vite('Web', {
      rootDir: './apps/web',
      ${selected.has("api") ? "env: { VITE_API_URL: api.url.as<string>() }," : ""}
    });`);
    outputs.push("webUrl: web.url");
  }

  await fs.outputFile(
    path.join(projectPath, "alchemy.run.ts"),
    `import * as Alchemy from 'alchemy'
import * as Cloudflare from '@alchemy.run/cloudflare'
import * as Effect from 'effect/Effect'

export default Alchemy.Stack(
  '${selection.projectName}',
  { providers: Cloudflare.providers(), state: Cloudflare.state() },
  Effect.gen(function* () {
${resources.join("\n")}
    return { ${outputs.join(", ")} }
  }),
)
`,
  );
}
