import { createStorage } from "@app/storage";
import { cors } from "@elysiajs/cors";
import { Elysia } from "elysia";
import { envSchema } from "./env";
import { createFilesRoute, createFilesService } from "./modules/files";
import { healthRoute } from "./modules/health";

export const app = new Elysia()
  .env(envSchema)
  .use(cors())
  .use(healthRoute)
  .use(createFilesRoute(createFilesService(createStorage())));

export type App = typeof app;
