import type { ObjectStorage } from "@app/storage/port";

// Without a database, the storage metadata keeps the original name.
export function createFilesService(storage: ObjectStorage) {
  return {
    async upload(file: File, ownerId: string | null) {
      const id = crypto.randomUUID();
      await storage.put(toKey(id), file, {
        contentType: file.type,
        metadata: { name: file.name },
      });

      return {
        id,
        name: file.name,
        contentType: file.type,
        size: file.size,
        ownerId,
        createdAt: new Date(),
      };
    },

    async download(id: string) {
      const object = await storage.get(toKey(id));
      if (!object) return null;

      return {
        name: object.metadata.name ?? id,
        contentType: object.contentType ?? "application/octet-stream",
        size: object.size,
        body: object.body,
      };
    },

    async remove(id: string) {
      if (!(await storage.head(toKey(id)))) return false;
      await storage.delete(toKey(id));

      return true;
    },
  };
}

function toKey(id: string) {
  return `files/${id}`;
}
