import { t } from "elysia";

// Change these two values to accept other files.
export const MAX_FILE_SIZE = 10 * 1024 * 1024;
export const ALLOWED_FILE_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
  "text/csv",
  "text/plain",
];

export const fileModel = t.Object({
  id: t.String({ format: "uuid" }),
  name: t.String(),
  contentType: t.String(),
  size: t.Number(),
  ownerId: t.Nullable(t.String()),
  createdAt: t.Date(),
});

export const uploadFileModel = t.Object({
  file: t.File({ type: ALLOWED_FILE_TYPES, maxSize: MAX_FILE_SIZE }),
});

export const fileParamsModel = t.Object({
  id: t.String({ format: "uuid" }),
});
