import { db } from "@app/database";
import { createStorage } from "@app/storage";
import { createApp } from "./create-app";
import { createFilesService } from "./modules/files/files.service";
import { createUsersService } from "./modules/users/users.service";

export const app = createApp(createUsersService(db), createFilesService(createStorage(), db));

export type App = typeof app;
