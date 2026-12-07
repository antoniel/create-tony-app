# Feature map

Every recipe starts from the [procedure](../README.md): the Studio runs at `http://127.0.0.1:8796/`, its health check passes, and the browser session is new (empty storage).

Conventions:

- Take element references from `agent-browser --session <name> snapshot -i` immediately before each action. References change after a page change.
- Confirm a text input with `press Enter`.

Features:

- [Brand seeds](brand-seeds.md) — Studio inspector, component gallery, generated files.
