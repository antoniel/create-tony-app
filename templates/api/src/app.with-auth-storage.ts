import { createAuth, parseTrustedOrigins } from "@app/auth";
import { db } from "@app/database";
import { createStorage } from "@app/storage";
import { createApp } from "./create-app";
import { env } from "./env";
import { createFilesService } from "./modules/files/files.service";
import { createUsersService } from "./modules/users/users.service";

const auth = createAuth(
  db,
  env.BETTER_AUTH_SECRET,
  env.BETTER_AUTH_URL,
  parseTrustedOrigins(env.TRUSTED_ORIGINS),
);

export const app = createApp(
  createUsersService(db),
  createFilesService(createStorage(), db),
  auth,
);

export type App = typeof app;
