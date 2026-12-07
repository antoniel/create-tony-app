import type { Auth } from "@app/auth";
import { cors } from "@elysiajs/cors";
import { Elysia } from "elysia";
import type { ElysiaAdapter } from "elysia";
import { createAuthRoute, createRequireSession } from "./modules/auth";
import { createFilesRoute } from "./modules/files/files.route";
import type { createFilesService } from "./modules/files/files.service";
import { healthRoute } from "./modules/health";
import { createUsersRoute } from "./modules/users/users.route";
import type { createUsersService } from "./modules/users/users.service";

export function createApp(
  usersService: ReturnType<typeof createUsersService>,
  filesService: ReturnType<typeof createFilesService>,
  auth: Auth,
  adapter?: ElysiaAdapter,
) {
  // The signed-in user owns the files that the user uploads.
  const findOwnerId = async (request: Request) => {
    const session = await auth.api.getSession({ headers: request.headers });

    return session?.user.id ?? null;
  };

  // Workers cannot generate code from strings while handling a request.
  return new Elysia({ adapter, aot: !adapter, normalize: adapter ? false : undefined })
    .use(cors())
    .use(healthRoute)
    .use(createAuthRoute(auth))
    .guard({ beforeHandle: createRequireSession(auth) }, (app) =>
      app.use(createUsersRoute(usersService)).use(createFilesRoute(filesService, findOwnerId)),
    );
}
