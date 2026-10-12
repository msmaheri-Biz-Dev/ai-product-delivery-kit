# Release Manifest — v0.12.8

## Lineage
- Current release: `v0.12.8`
- Direct parent: `v0.12.7` (commit `a3667d0`)

## Scope
- **Telegram voice and media:** a message from the owner's chat without text (voice, photo, file) is no longer dropped in silence. Its caption is filed as the request; without a caption the bot replies that only text is filed and asks for the request as text (in the field the owner sent a request as a voice message, the watcher consumed it with no reply, and the owner believed it was in the inbox).

## Tests
aipdk CLI: 30. Usage ledger: 8. Notify and limits: 14 (1 new). Hooks, install, plugin and uninstall: 10. Installer: 3.
