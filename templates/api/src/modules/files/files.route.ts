import { Elysia } from "elysia";
import { fileModel, fileParamsModel, uploadFileModel } from "./files.models";
import type { createFilesService } from "./files.service";

// `findOwnerId` returns the user that sent the request. Without authentication, files have no owner.
export function createFilesRoute(
  filesService: ReturnType<typeof createFilesService>,
  findOwnerId: (request: Request) => Promise<string | null> = async () => null,
) {
  return new Elysia({ prefix: "/files" })
    .post(
      "/",
      async ({ body, request }) => filesService.upload(body.file, await findOwnerId(request)),
      { body: uploadFileModel, response: fileModel },
    )
    .get(
      "/:id",
      async ({ params, status }) => {
        const file = await filesService.download(params.id);
        if (!file) return status(404, "Not Found");

        return new Response(file.body, {
          headers: {
            "content-type": file.contentType,
            "content-length": String(file.size),
            // `attachment` and `nosniff` stop the browser from running an uploaded file as a page.
            "content-disposition": `attachment; filename*=UTF-8''${encodeURIComponent(file.name)}`,
            "x-content-type-options": "nosniff",
          },
        });
      },
      { params: fileParamsModel },
    )
    .delete(
      "/:id",
      async ({ params, status }) =>
        (await filesService.remove(params.id)) ? status(204, null) : status(404, "Not Found"),
      { params: fileParamsModel },
    );
}
