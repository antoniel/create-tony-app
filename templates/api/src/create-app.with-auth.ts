import type { Auth } from "@app/auth";
import { cors } from "@elysiajs/cors";
import { Elysia } from "elysia";
import type { ElysiaAdapter } from "elysia";
import { createAuthRoute, createRequireSession } from "./modules/auth";
import { healthRoute } from "./modules/health";
import { createUsersRoute } from "./modules/users/users.route";
import type { createUsersService } from "./modules/users/users.service";

export function createApp(
  usersService: ReturnType<typeof createUsersService>,
  auth: Auth,
  adapter?: ElysiaAdapter,
) {
  // Workers cannot generate code from strings while handling a request.
  return new Elysia({ adapter, aot: !adapter, normalize: adapter ? false : undefined })
    .use(cors())
    .use(healthRoute)
    .use(createAuthRoute(auth))
    .guard({ beforeHandle: createRequireSession(auth) }, (app) =>
      app.use(createUsersRoute(usersService)),
    );
}
