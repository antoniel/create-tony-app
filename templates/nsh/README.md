## Design Studio · Native Shell

Install [Native Shell](https://nsh.dev/docs/installation/) v0.5.1 or later and put `nsh` on your PATH. Run `bun dev` from the generated workspace and open the URL printed in the terminal. Edit a component in `apps/web/catalog/` and save its TSX file to see the update. Within the generator repository, `yarn dev --runtime nsh` runs the same app directly from `templates/nsh/`.

The Studio opens at `/`. Its canvas contains 67 component previews, design tokens, a detail template and the component gallery. Scroll to pan, pinch or Ctrl + scroll to zoom, and use **Fit all** to see the board. Drag a card title to move it. Layers supports search, grouping and visibility. Select a component to inspect its appearance or isolate a live preview. **Gallery** opens the catalog and each component has its own detail link.

The inspector edits the two seed colors (brand and accent), font, text size and per-component appearance. Undo and redo cover token edits, visibility and layout. NSH saves changes on the device. **Export design** downloads a JSON backup in the browser and copies JSON on native targets. **Import design** opens a backup, including JSON exported by the previous web Studio. To ship a design as the default for new users, replace `apps/web/design-defaults.json` with the export.

Run `bun run --filter @app/web dev:native` for the native target, `bun run --filter @app/web test` for headless Studio tests, and `bun run build` to package the static site in `apps/web/dist/Tony Studio`. A small plain JavaScript web host handles file downloads and reads drafts from the earlier browser storage format. NSH renders the UI on every target. Alchemy deploys any selected API and D1 resources.

### Design system

`DESIGN.md` at the workspace root is the design brief: the mood, the colour roles, the type scale and the interaction rules. `apps/web/tokens.ts` is its code. Two seed colours set the brand: `seed` makes the primary action and the focus ring, `accent` makes the soft tinted surfaces. `createPalette(seed, accent)` derives the hover, pressed, text and soft colours from them, and picks black or white text by contrast. Neutrals, radii (14, 20, 32, full), shadows and the type scale are fixed.

To change the brand, edit **Brand color** and **Accent** in the Studio inspector, or edit `seed` and `accent` in `apps/web/design-defaults.json`. Every component follows. In your own screens, read colours from `Brand()` and call `setBrand(seed, accent)` to change them while the app runs. Use `pill()`, `field()`, `panel()` and `popup()` from `catalog/controls.tsx` for the shared shapes; do not write loose hex values.

The fonts are DM Sans and Playfair Display Italic, in `apps/web/fonts/` under the SIL Open Font License. The look started from a measured reference; the generator repository keeps that canvas in `taste/wedy/`.

### Behaviors

`apps/web/behaviors/` is a small layer for declaring component behavior, modelled on how [UI SDK](https://ui-sdk.dev/) declares it, and written for NSH so the same code runs on web and native. A primitive names its state, its methods and its parts; each part declares its role, what assistive technologies hear, its keys and what a press does. `createParts` turns the declaration into NSH components.

```ts
export const rating = definePrimitive({
  name: 'rating',
  state: (options: RatingOptions) => ({ value: options.defaultValue ?? 0 }),
  api: (context) => ({ rate: (value: number) => context.set({ value }) }),
  slots: (slot) => ({
    root: slot({ role: 'radiogroup' }),
    star: slot({
      role: 'radio',
      accessibility: ({ state, part }) => ({ checked: Number(part.key) === state.value }),
      flags: ({ state, part }) => ({ filled: Number(part.key) <= state.value }),
      press: ({ api, part }) => api.rate(Number(part.key)),
    }),
  }),
})

export const { Root: Rating, Star: RatingStar } = createParts(rating)
```

The building blocks are `createChange` (controlled values, a reason for each change, and a way for the app to cancel it), `createRovingFocus` (one Tab stop; arrows, Home and End move inside), `createTypeahead` (letters move to the matching part) and `createPopup` (open state, the part that takes the focus, and the focus given back on close). Keys work while a part has the focus, through `keymap`.

`behaviors/components/` holds the primitives built with them: rating, choice (radio, radio card, segmented control, steps), tabs, checkbox, switch, toggle, accordion, menu, select and popover. Fifteen catalog cards use them. The other cards keep the components of `nsh/base`, which wrap native controls such as text inputs, dialogs and sheets. `behaviors/behaviors.test.tsx` covers each primitive with the keyboard; run it with `bun run --filter @app/web test`.
