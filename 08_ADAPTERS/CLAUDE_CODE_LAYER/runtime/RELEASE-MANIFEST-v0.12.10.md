# Release Manifest — v0.12.10

## Lineage
- Current release: `v0.12.10`
- Direct parent: `v0.12.9` (commit `dd182e2`)

## Scope
- **Voice requests shaped into tasks:** after Whisper, the transcript goes to a text model on the same Workers AI account and token (`@cf/openai/gpt-oss-120b`, JSON output) that returns kind (bug, feature, change or none), app (one of the workspace members, or none), a short cleaned-up title and the details. The inbox gets `[kind] app: title «(از پیام صوتی)»`, then the details and `متن ویس: <transcript>` as description lines, so nothing the owner said is lost. Members may carry an optional `about` line in `aipdk-workspace.json` that tells the model what each app is. A kind chosen with `/new` before the voice wins. Unknown kinds or apps are dropped, never invented. When the model call fails or returns no title, the bare transcript is filed as in v0.12.9; `AIPDK_SHAPE=off` turns shaping off.
- **Fix:** `aipdk inbox add` on a CRLF `INBOX.md` wrote `\r\r\n` after `## New` and a bare `\n` after the item; multi-line items keep the file's line endings.

## Tests
aipdk CLI: 30. Usage ledger: 8. Notify and limits: 16 (1 new). Hooks, install, plugin and uninstall: 11 (1 new). Installer: 3.
