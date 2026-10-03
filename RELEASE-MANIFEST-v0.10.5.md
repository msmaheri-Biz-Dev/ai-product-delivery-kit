# Release Manifest — v0.10.5

## Lineage
- Current release: `v0.10.5`
- Direct parent: `v0.10.4` (commit `bfc5a4d`)

## Scope
- **Inbox details without indentation:** any non-empty line under an inbox item (indented or not) is that item's detail and moves with it to Taken. Found on the first real use: the owner wrote a request's second line without indentation and the detail was dropped.

## Tests
aipdk CLI: 25 tests (1 new). Installer: 3 tests.

## Still open from the field (Ma suite, 2026-10-03)
A lock against two coordinator sessions at once; gates recorded before a ship; no redeploy when an app's code has not changed since its last deploy; docs-only shared commits shipped without a separate owner question.
