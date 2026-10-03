# Release Manifest — v0.10.4

## Lineage
- Current release: `v0.10.4`
- Direct parent: `v0.10.3` (commit `cdfdae1`)

## Scope
An inbox for the owner's requests in a multi-app workspace. Asked for by the owner, who had to wait for the coordinator to finish a round before giving the next request.

- **`INBOX.md`** next to `aipdk-workspace.json` (template `04_TEMPLATES/INBOX.md`): the owner adds `- [bug|feature|change] <app>: <request>` under New at any time; indented lines are details.
- **`aipdk inbox`** lists New items; **`aipdk inbox take <n> --change <member>/<id>`** moves one to Taken with the change it became (details move with it; the file is re-read right before writing). **`aipdk board`** shows new inbox items at the end.
- **`coordinate`:** new step 2 (inbox) — every New item is handled like a typed request; checked at start, whenever a worker returns and at the end of every round, so new work starts as soon as a worker slot is free; items move to Done when their change is archived, never deleted. When idle, the coordinator says how to keep it listening (`/loop /coordinate continue` in Claude Code). Contract §14 and the workspace template (`"inbox"`) updated.

## Tests
aipdk CLI: 24 tests (1 new). Installer: 3 tests.

## Truthfulness boundary
New and not yet exercised. Still open from the field (Ma suite, 2026-10-03): a lock against two coordinator sessions at once; gates recorded before a ship; no redeploy when an app's code has not changed since its last deploy.
