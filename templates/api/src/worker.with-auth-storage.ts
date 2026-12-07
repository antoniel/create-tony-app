import { createAuth, parseTrustedOrigins } from "@app/auth";
import { createDatabase } from "@app/database/cloudflare";
import { createStorage, type WorkerStorageEnv } from "@app/storage/cloudflare";
import { WebStandardAdapter } from "elysia/adapter/web-standard";
import type { D1Database } from "@cloudflare/workers-types";
import { createApp } from "./create-app";
import { createFilesService } from "./modules/files/files.service";
import { createUsersService } from "./modules/users/users.service";

export default {
  fetch(
    request: Request,
    env: WorkerStorageEnv & { DB: D1Database; BETTER_AUTH_SECRET: string; TRUSTED_ORIGINS?: string },
  ) {
    const db = createDatabase(env.DB);
    const auth = createAuth(
      db,
      env.BETTER_AUTH_SECRET,
      new URL(request.url).origin,
      parseTrustedOrigins(env.TRUSTED_ORIGINS),
    );
    const app = createApp(
      createUsersService(db),
      createFilesService(createStorage(env), db),
      auth,
      WebStandardAdapter,
    );
    return app.fetch(request);
  },
};
