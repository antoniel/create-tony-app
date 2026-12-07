# Verification procedure · Create Tony App

How to prove a change through the interfaces that people use. Follow `.agents/skills/verify-app/SKILL.md` for the method. Feature recipes are in [features](features/README.md).

## Interfaces

| Interface | Entry point |
| --- | --- |
| Native Shell Studio (browser) | `templates/nsh`, started with `nsh run --target web` |
| Generator (library and CLI) | `generateProject` in `dist/command/create.js`, after `npm run build` |

## Launch

- Tools: Node 24, npm, [Native Shell](https://nsh.dev/docs/installation/) on PATH (`nsh --version`), `agent-browser` 0.38.1 or later, FFmpeg and ffprobe.
- Studio: in `templates/nsh`, run `nsh run --target web --port 8796` in the background. Keep its process or task identifier. It does not install packages and starts no other service.
- Readiness: the output prints `open in a browser: http://127.0.0.1:8796/`.
- Generator: run `npm run build`. It writes `dist/` only.

## Health

- `curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:8796/` prints `200`.
- `git rev-parse --short HEAD` and `git status --short` identify the checkout under test.
- In `templates/nsh`: `nsh check` exits 0 and `nsh test` reports no failures.

## State and isolation

- The Studio saves each edit to browser storage at once. A new browser session starts with empty storage, so it shows `design-defaults.json`.
- There is no sign-in, no account and no shared service.
- The dev server reloads the page when a file in `templates/nsh` changes. Do not edit files during a capture.

## Evidence

Set `SKILL_DIR=.agents/skills/verify-app`, `APP_URL=http://127.0.0.1:8796/` and `VERIFY_DIR` to a new directory outside the repository.

```sh
python3 "$SKILL_DIR/scripts/evidence.py" init "$VERIFY_DIR" "$APP_URL"
python3 "$SKILL_DIR/scripts/evidence.py" screenshot "$VERIFY_DIR" 01-name.png
python3 "$SKILL_DIR/scripts/evidence.py" start "$VERIFY_DIR" 02-name.mp4
python3 "$SKILL_DIR/scripts/evidence.py" stop "$VERIFY_DIR"
python3 "$SKILL_DIR/scripts/evidence.py" check "$VERIFY_DIR"
python3 "$SKILL_DIR/scripts/evidence.py" close "$VERIFY_DIR"
```

`init` returns the session name. Use it as `agent-browser --session <name> ...` for every action.

## Cleanup

- Close the capture session with `close`. If it does not answer, run `agent-browser --session <name> close`.
- Stop the dev server that you started, by its identifier. Do not stop processes by name.
- Keep `VERIFY_DIR`.

## Tested

- 2026-12-07: `brand-*` in [brand seeds](features/brand-seeds.md), full run. Gaps are listed in that file.
