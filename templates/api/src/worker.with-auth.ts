import { createAuth, parseTrustedOrigins } from "@app/auth";
import { createDatabase } from "@app/database/cloudflare";
import { WebStandardAdapter } from "elysia/adapter/web-standard";
import type { D1Database } from "@cloudflare/workers-types";
import { createApp } from "./create-app";
import { createUsersService } from "./modules/users/users.service";

export default {
  fetch(
    request: Request,
    env: { DB: D1Database; BETTER_AUTH_SECRET: string; TRUSTED_ORIGINS?: string },
  ) {
    const db = createDatabase(env.DB);
    const auth = createAuth(
      db,
      env.BETTER_AUTH_SECRET,
      new URL(request.url).origin,
      parseTrustedOrigins(env.TRUSTED_ORIGINS),
    );
    const app = createApp(createUsersService(db), auth, WebStandardAdapter);
    return app.fetch(request);
  },
};
