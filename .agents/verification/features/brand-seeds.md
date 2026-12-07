# Brand seeds

Two seed colours set the brand of the Native Shell app. A person changes them in the Studio inspector, and every component follows: the primary action, its text colour, the soft tinted surfaces and the Studio itself. The defaults ship in `design-defaults.json`.

## Sub-features

- `brand-default` a new session shows ink `#111111` and terracotta `#d97746`, with DM Sans.
- `brand-seed` a new **Brand color** changes the primary action.
- `brand-accent` a new **Accent** changes the soft surfaces and their text.
- `brand-contrast` a light seed gives black text on the primary action.
- `brand-invalid` a value that is not a six-digit hex colour changes nothing.
- `brand-gallery` the component gallery shows the same brand.
- `brand-persist` the brand stays after a reload.
- `brand-reset` **Reset design** returns to the defaults.
- `brand-files` a generated Native Shell project has `DESIGN.md`, the seeds and the fonts; a Vite project has no `DESIGN.md`.

## How to get to it (user POV)

- Open the Studio. The inspector on the right has **Brand color** and **Accent** under Global tokens. Below 950 px, choose the **Inspector** tab first.
- Choose **Gallery** in the top bar to see every component.
- Edit `seed` and `accent` in `apps/web/design-defaults.json` of a generated project.

## Driving it with agent-browser and the shell

Preconditions:

- The procedure's health check passes.
- The capture session is new.

- **Default.** Open `/`. The `Run (0)` button fill is `rgb(17, 17, 17)` and its text is white; the `Stable` badge text is `rgb(98, 54, 32)`; the font family starts with `DM Sans`.
- **Seed.** Choose **Isolate preview**, fill the `Brand color` textbox with `#1d4ed8`, press Enter. The button fill becomes `rgb(29, 78, 216)`, the text stays white.
- **Accent.** Fill the `Accent` textbox with `#0f766e`, press Enter. In the gallery, the badge fill becomes `rgb(226, 239, 238)` and its text `rgb(7, 53, 49)`.
- **Gallery.** Choose **Back to canvas**, then **Gallery**. The button and badge have the new colours.
- **Persistence.** Reload. The route stays `#/components` and the colours stay.
- **Contrast.** Choose **Back to Studio**, fill `Brand color` with `#ffd60a`, press Enter. The button fill is `rgb(255, 214, 10)` and its text is black.
- **Invalid.** Fill `Brand color` with `#12`, press Enter. The colours do not change.
- **Reset.** Choose **Reset design**. The colours return to the defaults.
- **Files.** After `npm run build`, call `generateProject` for `webRuntime: 'nsh'` and for `'vite'` into empty directories. The first has `DESIGN.md`, `apps/web/tokens.ts`, `apps/web/fonts/` and seeds `#111111` / `#d97746`; the second has no `DESIGN.md`.
- **Proof.** Read colours with `agent-browser eval` and `getComputedStyle`: find the leaf element by its text, then walk up to the first element with a background. Capture with the procedure's commands and run `check`.

## Gotchas

- `agent-browser find label "Accent" fill ...` did not return, and it blocked the session. Use a reference from `snapshot -i` and `fill @ref`.
- The inputs have no `aria-label` attribute in the page. Do not select them with `[aria-label=...]`.
- After `start` / `stop` of a recording, the page fills only the top-left 1280 × 576 of the screenshot until the next navigation; the rest is black. The visible part is correct. Take the important screenshots before a recording or after a reload to another route.
- The `Run` button is on the canvas, outside the first view. **Isolate preview** puts it in the middle.
- The gallery scrolls inside the page. Scroll with `mouse move` and `mouse wheel`, not `scroll`.

## Not covered

- Keyboard-only focus ring, hover and pressed looks: no recipe yet.
- Native targets (`nsh run` without `--target web`): not run.
