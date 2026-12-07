import { createStorage, type WorkerStorageEnv } from "@app/storage/cloudflare";
import { cors } from "@elysiajs/cors";
import { Elysia } from "elysia";
import { WebStandardAdapter } from "elysia/adapter/web-standard";
import { createFilesRoute, createFilesService } from "./modules/files";
import { healthRoute } from "./modules/health";

export default {
  fetch(request: Request, env: WorkerStorageEnv) {
    // Workers cannot generate code from strings while handling a request.
    const app = new Elysia({ adapter: WebStandardAdapter, aot: false, normalize: false })
      .use(cors())
      .use(healthRoute)
      .use(createFilesRoute(createFilesService(createStorage(env))));
    return app.fetch(request);
  },
};
