import type { db as localDatabase } from "@app/database";
import type { createDatabase } from "@app/database/cloudflare";
import { users } from "@app/database/schema";
import type { CreateUser } from "./users.models";

export function createUsersService(db: typeof localDatabase | ReturnType<typeof createDatabase>) {
  return {
    async list() {
      const rows = await db.select().from(users);

      return rows.map(toUser);
    },

    async create(input: CreateUser) {
      const [row] = await db.insert(users).values(input).returning();

      if (!row) {
        throw new Error("Could not create user");
      }

      return toUser(row);
    },
  };
}

// The API returns these fields only, whatever else the table holds.
function toUser(row: typeof users.$inferSelect) {
  return { id: row.id, name: row.name, email: row.email, createdAt: row.createdAt };
}
