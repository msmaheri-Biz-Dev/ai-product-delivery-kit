# Release Manifest — v0.11.2

## Lineage
- Current release: `v0.11.2`
- Direct parent: `v0.11.1` (commit `f259f5a`)

## Scope
- **Limit reopened reminder:** when a 5-hour or weekly window that was hit opens again, `limits --notify` sends one Telegram message telling the owner to write «ادامه بده» in the stopped session. The hit message itself now says when the limit reopens and that a reminder will follow.
- **`aipdk watch`:** one tick for a scheduled task outside Claude Code (`limits --notify` plus `notify pull`); quiet when there is nothing to say. The Persian guide gives the Task Scheduler command.
- The Kit never sends "continue" to a session by itself: resuming a session that may still be open elsewhere can start a copy with the same coordinator token. Contract §16 updated.

## Tests
aipdk CLI: 30. Notify and limits: 8 (2 new). Hooks and install: 6. Installer: 3.
