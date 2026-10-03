# Release Manifest — v0.10.1

## Lineage
- Current release: `v0.10.1`
- Direct parent: `v0.10.0` (commit `829d7b0`)

## Scope
Findings from the first real `coordinate` run (Ma suite, five apps, 2026-10-02) and open finding O1. 26 skills, none added.

- **Deploys in the coordinator's session (F1):** workers ship up to merge, checks and push, then report `READY-TO-DEPLOY` with the exact commands; the coordinator deploys in its own session. Claude Code's auto mode blocked both deploys run by background workers; a deploy run by the coordinator after the owner's direct message went through.
- **Scope before approval (F2):** questions that change a change's scope come in an earlier round than its approval gate; `change-proposal`: G1 only after scope is settled.
- **At most seven decisions per round (F3)**, each item of an "accept all" table counted.
- **What the coordinator runs itself (F4):** read-only commands, owner-approved `git worktree add`, deploys; everything else through a worker.
- **STATUS log order (O1):** `aipdk validate` warns when the log goes back in stage without "moved back"; `deliver` writes the log line after `advance`.

## Tests
aipdk CLI: 22 tests (1 new). Installer: 3 tests.

## Truthfulness boundary
`coordinate` has had one real run; these fixes follow from it and are not yet exercised themselves.
