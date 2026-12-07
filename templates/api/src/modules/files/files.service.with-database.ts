import type { db as localDatabase } from "@app/database";
import type { createDatabase } from "@app/database/cloudflare";
import { files } from "@app/database/schema";
import type { ObjectStorage } from "@app/storage/port";
import { eq } from "drizzle-orm";

// The storage keeps the bytes and the `files` table keeps the metadata.
export function createFilesService(
  storage: ObjectStorage,
  db: typeof localDatabase | ReturnType<typeof createDatabase>,
) {
  async function find(id: string) {
    const [row] = await db.select().from(files).where(eq(files.id, id));

    return row;
  }

  return {
    async upload(file: File, ownerId: string | null) {
      const id = crypto.randomUUID();
      const key = `files/${id}`;
      await storage.put(key, file, { contentType: file.type });

      try {
        const [row] = await db
          .insert(files)
          .values({ id, key, name: file.name, contentType: file.type, size: file.size, ownerId })
          .returning();
        if (!row) {
          throw new Error("Could not save the file");
        }

        return toFile(row);
      } catch (error) {
        // Do not keep bytes that no row points to.
        await storage.delete(key);
        throw error;
      }
    },

    async download(id: string) {
      const row = await find(id);
      const object = row ? await storage.get(row.key) : null;
      if (!row || !object) return null;

      return { name: row.name, contentType: row.contentType, size: row.size, body: object.body };
    },

    async remove(id: string) {
      const row = await find(id);
      if (!row) return false;
      await storage.delete(row.key);
      await db.delete(files).where(eq(files.id, id));

      return true;
    },
  };
}

// The API returns these fields only; the storage key stays private.
function toFile(row: typeof files.$inferSelect) {
  return {
    id: row.id,
    name: row.name,
    contentType: row.contentType,
    size: row.size,
    ownerId: row.ownerId,
    createdAt: row.createdAt,
  };
}
