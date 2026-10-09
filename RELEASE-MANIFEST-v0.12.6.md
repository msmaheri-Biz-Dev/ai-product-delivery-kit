# Release Manifest — v0.12.6

## Lineage
- Current release: `v0.12.6`
- Direct parent: `v0.12.5` (commit `cdcbfdd`)

## Scope
- **Telegram `/progress` and `aipdk progress`:** the last 8 steps of the newest coordinator session of the workspace folder (tool descriptions and short texts, local time) and the last 4 steps of each worker active in the last 10 minutes; whether a `/go` round is running. Read from the local Claude Code transcripts; no model call, no tokens. Step texts are the agents' own descriptions (often English).
- **`/status` clearer:** stages in Persian, «تغییر بازی ندارد» instead of «بدون کار فعال» (it meant no open change, not that nobody works), whether a `/go` round runs, the workers active in the last 10 minutes, and which change waits on the owner.
- Menu version 4 (adds `/progress`).

## Tests
aipdk CLI: 30. Usage ledger: 8. Notify and limits: 13 (1 new). Hooks, install, plugin and uninstall: 9. Installer: 3.
