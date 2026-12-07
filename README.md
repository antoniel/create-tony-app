# Create Tony App 🚀

Compose a Bun + Turborepo monorepo by selecting its file tree.

```bash
bun create tony-app
# or
npm create tony-app
# or
yarn create tony-app
```

The interactive tree currently offers:

```text
? Compose my-app

  my-app/
  ├─ apps/
  │  ├─ ● web/
❯ │  └─ ○ api/
  └─ packages/
     ├─ ● database/
     ├─ ○ auth/
     └─ ○ storage/

  ╭─ apps/api ─────────────────────────────╮
  │ Elysia · typed HTTP API                │
  ╰────────────────────────────────────────╯

  2 of 5 folders selected
  Space toggle · Enter create
```

The details panel follows the focused folder:

- `apps/web` — Vite with TanStack Start, React Query and Chakra UI, or [Native Shell](https://nsh.dev/) for web, desktop and mobile. Choose the runtime after selecting Web.
- `apps/api` — Elysia · typed HTTP API
- `packages/database` — Drizzle · SQLite
- `packages/auth` — [Better Auth](https://www.better-auth.com/) · email and password
- `packages/storage` — Files · local disk, Cloudflare R2, S3 or Google Cloud Storage

Selecting `packages/database` adds an embedded SQLite database. Create prepares the file once, applies the starter `users` table, and writes a root `.env` from `.env.example`. Data lives in `packages/database/data.db` and does not need Docker. Use `bun run db:ensure`, `bun run db:generate`, `bun run db:migrate`, `bun run db:push`, and `bun run db:studio` for Drizzle. No seed command is generated.

Selecting `packages/auth` adds Better Auth, and also selects `apps/api` and `packages/database` because it needs both. The API serves the auth routes at `/api/auth/*`, adds `GET /me`, and requires a session for the `users` routes. The database schema gets the `users`, `sessions`, `accounts` and `verifications` tables. Create writes a random `BETTER_AUTH_SECRET` to the root `.env`. A Vite web app gets a typed client in `apps/web/src/lib/auth-client.ts`. An NSH app gets `apps/web/auth.ts`, which uses bearer tokens saved with `Storage` because NSH keeps no cookies; the API then enables the Better Auth bearer plugin. No sign-in screens are generated.

Selecting `packages/storage` adds file storage with ports and adapters. Application code uses one interface, `ObjectStorage`: `put`, `get`, `head`, `delete`, `list` and `signedUrl`. The adapters are local disk, Cloudflare R2 through a Worker binding, S3 and compatible services, and Google Cloud Storage. `STORAGE_DRIVER` selects the adapter, so the application code does not change. `bun dev` writes to `packages/storage/data` and does not need Docker. The S3 and Google adapters use `fetch` with [aws4fetch](https://github.com/mhart/aws4fetch): the package adds 5 kB (gzip) to a Worker, and the same operations with the AWS SDK add 72 kB. With `apps/api`, a `files` module adds upload, download and removal, and validates the type and the size. With `packages/database`, a `files` table keeps the metadata. With `packages/auth`, the routes require a session. `bun run storage:test` runs one contract test against each adapter that it can reach. The generated README shows how to add an adapter.

Every folder is optional. The generated integrations adapt to the selected tree: the API only imports the database package when both are selected. When Vite and API are selected together, the web app receives a fully typed Eden Treaty client inferred directly from the Elysia application.

API features are organized as lightweight vertical modules with colocated `*.models.ts`, `*.service.ts`, `*.route.ts`, and `index.ts` files. The database-backed `users` module is only generated when both API and database are selected.

Matching web modules expose React Query options from `*.service.ts` files. Request, response, and error types are inferred from Eden Treaty with `Parameters`, `Treaty.Data`, and `Treaty.Error`, so the frontend does not duplicate API contracts.

Vite's UI kit uses Chakra and lives in `apps/web/src/components/ui`. The NSH kit uses Native Shell components in `apps/web/catalog`. Each kit has one source file per component and a component gallery.

Vite projects include [Code Inspector](https://inspector.fe-dev.cn/en/) in Vite. In `bun dev`, hold Option+Shift (Mac) or Alt+Shift (Windows) and click a DOM node to open the source file in the editor.

Vite projects also include nuqs for type-safe URL state. Its TanStack Router adapter is mounted in the shared provider.

Vite projects include a visual design-system editor at `/studio`: an infinite canvas with UI SDK pan/zoom, WebGPU connections (with a Canvas 2D fallback), atomic-design layers, real component previews, token/style editing, undo/redo and local persistence. Export theme tokens and component CSS to customize the next project. See [Design Studio](docs/design-studio.md).

NSH opens the Studio at `/` with 67 interactive component previews, design tokens, a detail template and a gallery. The editor and catalog run as NSH TSX on web and native targets. `apps/web/behaviors/` adds a layer for declaring component behavior (state, parts, roles, focus and keys) in the style of UI SDK, written for NSH; fifteen catalog components are built with it. NSH projects also get a design system driven by two seed colours: `DESIGN.md` at the workspace root is the brief, `apps/web/tokens.ts` derives every brand colour from `seed` and `accent`, and a change of either one restyles every component. The measured visual reference is in `taste/wedy/`. See the [Native Shell template guide](templates/nsh/README.md).

Generated projects include [Alchemy](https://alchemy.run/) configured for production on Cloudflare. Vite and API deploy as Workers, database deploys as D1, and storage deploys as an R2 bucket bound to the API Worker. With auth, Alchemy creates the production secret and keeps it in the deployment state. A Vite build receives the API URL. An NSH build produces a static site in `apps/web/dist/Tony Studio` for a static host. Local development keeps Bun and SQLite, and production applies the database package's SQL migrations to D1. The generated README covers setup and stages.

## Run this repository locally

```bash
yarn install
yarn dev
```

Open http://localhost:3000/studio. `yarn dev` starts the local app without the project-creation prompts. On the first run it prepares a web-only workspace at `.playground/studio`; later runs reuse it and preserve its files. Other playground projects are not deleted. Node 22+ and Bun are required for development.

`yarn dev <folder>` starts an existing web playground under `.playground`. The existing playground-to-template file watcher remains active while the server runs; `src/command/create.ts` remains the source for generated package manifests. To create a separate new project interactively, use the published `bun create tony-app` CLI.

With [Native Shell](https://nsh.dev/docs/installation/) on your PATH, run `yarn dev --runtime nsh` and open the URL printed by NSH. It runs directly in `templates/nsh`, so saving a TSX file updates the running Studio. Use `yarn dev --runtime vite` to select Vite explicitly.
