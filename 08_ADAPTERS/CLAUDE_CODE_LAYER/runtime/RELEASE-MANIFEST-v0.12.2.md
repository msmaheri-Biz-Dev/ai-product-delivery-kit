# Release Manifest — v0.12.2

## Lineage
- Current release: `v0.12.2`
- Direct parent: `v0.12.1` (commit `cd9972a`)

## Scope
The token-usage ledger, built in the Ma project as a local patch on the copied Kit (capability `token-usage`, REQ-TOKU-001..008), moved into the Kit so it works with the plugin and in every project.

- **`aipdk usage`** (`09_TOOLS/usage.mjs`): `usage record --agent <id> [--change m/id]` records a returned worker from the Claude Code transcripts; `usage record --coordinator`; `usage backfill [--apply]`; reports per change, member and model (`--change`, `--member`, `--all`, `--json`). Numbers and ids only, guarded line by line; one request counted once; a resumed agent is one line. TOTAL = input + output + cache-write; cache-read apart. Cost only with the owner's `usage-prices.json` (template `04_TEMPLATES/usage-prices.json`).
- **`aipdk board`** shows a tokens line per member and for the coordinator.
- **Worker brief:** fixed line `- Change: {{member}}/{{change}}`. **`coordinate` step 7:** record the usage of every returned worker; the coordinator's own at the end of a round. Contract §17.
- Projects that applied the local patch (`scripts/apply-kit-patches.mjs`) no longer need it with this version.

## Tests
aipdk CLI: 30 (one intermittent failure seen once in a parallel run; five later runs clean). Usage ledger: 8 (from the Ma patch). Notify and limits: 8. Hooks, install, plugin and uninstall: 8. Installer: 3.
