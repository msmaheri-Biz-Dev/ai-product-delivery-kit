# Release Manifest — v0.12.5

## Lineage
- Current release: `v0.12.5`
- Direct parent: `v0.12.4` (commit `d8b087d`)

## Scope
The owner starts work from the phone.

- **Telegram `/go` and `aipdk go`:** start one headless coordinator round on the owner's computer (`claude -p` in auto mode, in the workspace folder, prompt `GO_PROMPT` in `09_TOOLS/aipdk.mjs`). It takes the inbox, dispatches and waits for the workers, records usage; it never merges, ships, deploys, archives or touches production. Owner items are written in their change and sent with `notify questions`; a short report comes back with `notify`. One round at a time (`.aipdk-go.json`), output in `.aipdk-go.log`. An open interactive coordinator retires (newest wins).
- `/go` is in the bot menu (menu version 3, set again by the next `watch`).
- **Scheduled watcher:** run it every minute with `--listen 540`; overlapping starts are skipped, so the bot is never deaf for more than about a minute (every 10 minutes left a gap of up to 10 minutes after a run started off schedule).

## Tests
aipdk CLI: 30. Usage ledger: 8. Notify and limits: 12 (1 new). Hooks, install, plugin and uninstall: 9. Installer: 3.
