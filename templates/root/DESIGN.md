# DESIGN.md · Tony App

> If this file and the code disagree, the code wins until the person decides. Note the conflict under Open questions.

## Product

A starter workspace made by Create Tony App. The web app opens on a Design Studio: a canvas of component previews, design tokens and a gallery. People use it on a laptop to set the brand of a new product, then build their own screens with the same components. Main job: change the brand in one place and see every component follow.

## Audience and voice

Developers and designers who start a product. Short, plain, warm sentences. English. No jargon in the interface, no exclamation marks.

## Mood

Words: warm, confident, quiet. Never like: a generic SaaS dashboard with a blue primary, a dense admin panel, anything neon.

## Brand

- Two seed colours set the brand. `seed` makes the primary action and the focus ring. `accent` makes the soft tinted surfaces. Change them in the Studio or in the design defaults; every component follows.
- Default seeds: `seed` #111111 (ink) and `accent` #d97746 (terracotta, the colour this project already had).
- Neutrals do not come from the seeds: ground #ffffff, warm ground #f5f0f0, dark band #0a0a0a, text #000000 / #4e515d / #6b7080, lines #e9eaef and #c4c4c4.
- Fonts: DM Sans 400, 500, 600 for everything. Playfair Display Italic 500 for one phrase in a large headline, never for body text. Both ship in `apps/web/fonts/` under the SIL Open Font License.
- Shape: every action is a pill. Cards and media have radius 32, panels 20, small tiles and fields 14.
- Design system source: `apps/web/tokens.ts` (roles, type, radius, shadows), `apps/web/design-defaults.json` (the seeds) and the component catalog in `apps/web/catalog/`.

## References

- wedy.com (measured canvas in `taste/wedy/`) — take: black pills on white, DM Sans 600 with tight tracking, one italic serif phrase in each headline, radius 32 on cards and media, colour only in pictures and soft gradients, a near-black band for contrast; avoid: its name, words, photographs and private serif face, and its event subject.

## Constraints

- Laptop first (1280 px), usable at 390 px. Web and native through one set of components.
- WCAG AA: the text on a seed colour is black or white, whichever has more contrast. Tap targets 44 px or more in the product. The Studio's own tool controls are 36 px, because they are dense and used with a pointer.
- Light theme is the default. A dark band is a section, not a theme.
- Motion: colour and fill changes in 180 ms; larger moves in 420 ms with cubic-bezier(0.16, 1, 0.3, 1). Reduced motion removes both.
- One icon set.

## Foundations

Colour roles. Each one is a token; components use no loose hex values.

| Role | Value | From |
|---|---|---|
| `primary` | seed | seed |
| `primary-hover` | seed mixed 13% toward the text colour on it | seed |
| `primary-pressed` | seed mixed 22% toward the text colour on it | seed |
| `on-primary` | #ffffff or #000000 by contrast | seed |
| `focus` | seed | seed |
| `accent` | accent | accent |
| `accent-soft` | accent mixed 88% toward white | accent |
| `accent-soft-strong` | accent mixed 68% toward white | accent |
| `on-accent-soft` | accent mixed 55% toward black | accent |
| `surface` | #ffffff | fixed |
| `fill-1` / `fill-2` | #f5f0f0 / #ede8e8 | fixed |
| `ground-dark` / `on-dark` / `on-dark-muted` | #0a0a0a / #ffffff / #b1b8c8 | fixed |
| `text` / `text-muted` / `text-quiet` | #000000 / #4e515d / #6b7080 | fixed |
| `border` / `divider` | #c4c4c4 / #e9eaef | fixed |

Type, as size/line height, weight and tracking: display 64/0.95, 600, -0.03em · title 34/1.04, 600, -0.035em · heading 24/1.25, 500, -0.03em · label 20/1.5, 500, -0.02em · lead 18/1.4, 400, -0.03em · body 16/1.4, 400, -0.03em · action 16/1, 600, -0.03em · caption 13/1.4, 400, 0.

Spacing: 4, 8, 12, 16, 24, 32, 40, 56. Radius: 14, 20, 32, full. Shadows: `shadow` 0 11px 28px rgba(0,0,0,.094) and `shadow-strong` 0 16px 40px rgba(0,0,0,.15), on floating pieces only.

Interaction rules:

- Primary action: hover is `primary-hover`, pressed is `primary-pressed` and a scale of 0.97, disabled is 40% opacity.
- Outline pieces (1px `border` on `surface`): hover fills with `fill-1`; the border does not change.
- Borderless pieces (links, menu items): hover fills with `fill-1`; selected uses `accent-soft` with an `accent-soft-strong` line.
- Soft pieces (tags, chips): `accent-soft` with `on-accent-soft` text; hover is `accent-soft-strong`.
- Focus: a 2px `focus` ring with a 2px offset, from the keyboard only.
- Selected never changes the font weight.

## Decisions log

- 2026-12-07 — The reference for the default look is wedy.com, measured into `taste/wedy/` — asked for by the owner.
- 2026-12-07 — Two seeds drive the brand; neutrals stay fixed — a new brand needs one change, and text contrast does not depend on it.
- 2026-12-07 — Default seeds are ink #111111 and terracotta #d97746 — chosen by the owner.
- 2026-12-07 — Playfair Display Italic stands in for the reference's private serif — approved by the owner.
- 2026-12-07 — These foundations apply to the Native Shell runtime only — chosen by the owner. The Vite runtime keeps its Chakra theme.
- 2026-12-07 — One action in a view is `primary`; the others are outline pills — a row of black pills has no order.
- 2026-12-07 — The brand is one app-wide value (`Brand()` in `tokens.ts`), not a nested context — a change of seed must reach every component at once.

## Open questions

- Dark theme is not designed.
- The Vite runtime does not use these foundations yet.
- Semantic colours (success, warning, danger) are not designed; status pieces use `accent`.
