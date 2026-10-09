# Release Manifest — v0.12.4

## Lineage
- Current release: `v0.12.4`
- Direct parent: `v0.12.3` (commit `97ed71b`)

## Scope
The owner learns on the phone when the system waits for them.

- **`aipdk notify questions`**: sends every open question and gate the owner has not been told about yet (member, change, id, class or severity, text), once each; a closed item that opens again is sent again. State in `.aipdk-telegram.json` (keys only).
- **`aipdk watch`** (the scheduled task) runs it on every tick, so items are announced even while every session is stopped at a usage limit.
- **Telegram `/questions`** replies with all open items.
- **Bot menu:** `/questions`, `/status`, `/limits`, `/help` appear under the bot's Menu button (`setMyCommands`); `watch` sets it once, `notify menu` sets it again. Commands chosen from the menu (`/status@bot`) are understood; `/help` and `/start` list the commands.
- `coordinate` step 12 runs `notify questions` right after asking the owner. Answers stay in the session, not in Telegram.

## Tests
aipdk CLI: 30. Usage ledger: 8. Notify and limits: 10 (2 new). Hooks, install, plugin and uninstall: 9. Installer: 3.
