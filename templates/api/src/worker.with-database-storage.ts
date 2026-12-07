import { createDatabase } from "@app/database/cloudflare";
import { createStorage, type WorkerStorageEnv } from "@app/storage/cloudflare";
import { WebStandardAdapter } from "elysia/adapter/web-standard";
import type { D1Database } from "@cloudflare/workers-types";
import { createApp } from "./create-app";
import { createFilesService } from "./modules/files/files.service";
import { createUsersService } from "./modules/users/users.service";

export default {
  fetch(request: Request, env: WorkerStorageEnv & { DB: D1Database }) {
    const db = createDatabase(env.DB);
    const app = createApp(
      createUsersService(db),
      createFilesService(createStorage(env), db),
      WebStandardAdapter,
    );
    return app.fetch(request);
  },
};
