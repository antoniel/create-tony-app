## Design Studio · Native Shell

Install [Native Shell](https://nsh.dev/docs/installation/) v0.5.1 or later and put `nsh` on your PATH. Run `bun dev` from the generated workspace and open the URL printed in the terminal. Edit a component in `apps/web/catalog/` and save its TSX file to see the update. Within the generator repository, `yarn dev --runtime nsh` runs the same app directly from `templates/nsh/`.

The Studio opens at `/`. Its canvas contains 67 component previews, design tokens, a detail template and the component gallery. Scroll to pan, pinch or Ctrl + scroll to zoom, and use **Fit all** to see the board. Drag a card title to move it. Layers supports search, grouping and visibility. Select a component to inspect its appearance or isolate a live preview. **Gallery** opens the catalog and each component has its own detail link.

The inspector edits brand and accent colors, font, text size and per-component appearance. Undo and redo cover token edits, visibility and layout. NSH saves changes on the device. **Export design** downloads a JSON backup in the browser and copies JSON on native targets. **Import design** opens a backup, including JSON exported by the previous web Studio. To ship a design as the default for new users, replace `apps/web/design-defaults.json` with the export.

Run `bun run --filter @app/web dev:native` for the native target, `bun run --filter @app/web test` for headless Studio tests, and `bun run build` to package the static site in `apps/web/dist/Tony Studio`. A small plain JavaScript web host handles file downloads and reads drafts from the earlier browser storage format. NSH renders the UI on every target. Alchemy deploys any selected API and D1 resources.
