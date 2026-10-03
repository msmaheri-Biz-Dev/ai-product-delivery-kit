# Release Manifest — v0.10.6

## Lineage
- Current release: `v0.10.6`
- Direct parent: `v0.10.5` (commit `f675580`)

## Scope
- **One coordinator per workspace (F8):** `aipdk coordinator start` makes the session that runs it the coordinator and prints a token (stored in `.aipdk-coordinator.json` next to the workspace file); the newest session wins. `aipdk coordinator check <token>` exits 3 when another session has taken over. `coordinate` step 0: take over at the start of a session; check before every dispatch, relay and ship and at the start of every round; on RETIRE, stop at once and tell the owner the window can be closed. Acting after RETIRE is FATAL. `aipdk board` shows the current coordinator. Found when two coordinator sessions were open at once and both shipped within minutes.

## Tests
aipdk CLI: 26 tests (1 new). Installer: 3 tests.

## Still open from the field
Gates recorded before a ship; no redeploy when an app's code has not changed since its last deploy; docs-only shared commits shipped without a separate owner question.
