# Release Manifest — v0.10.8

## Lineage
- Current release: `v0.10.8`
- Direct parent: `v0.10.7` (commit `e9c3b58`)

## Scope
Findings from monitoring the Ma suite after v0.10.7 (F16–F17 in `07_MEMORY-KNOWLEDGE/FIELD-TEST-01-lessons.md`).

- **Stopped work is visible (F16):** `aipdk board` prints `STALLED?` with its age when a member has uncommitted files and neither they nor its last commit have changed for `staleMinutes` (workspace file, default 60). `coordinate` step 1 reports it to the owner and resumes a worker on that change (§15). Found when two workers stopped at 06:52 with uncommitted code and owner answers, and nothing said so until 13:25.
- **Shipped but not archived (F17):** `board` flags a change whose stage is `shipped`; `coordinate` sends the archive to a worker in the same round and asks the owner which window to close when the folder is held open. Found when an EBUSY archive retry waited 7 hours.
- `04_TEMPLATES/aipdk-workspace.json`: optional `staleMinutes`.

## Tests
aipdk CLI: 29 tests (1 new). Installer: 3 tests.

## Still open from the field
No redeploy when an app's code has not changed since its last deploy; the plan table (step 5) before starting two workers is not checked by any tool; whether the coordinator takes over on `NO COORDINATOR LOCK` (v0.10.7) is not yet seen in the field.
