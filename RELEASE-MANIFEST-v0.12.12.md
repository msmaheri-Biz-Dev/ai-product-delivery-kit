# Release Manifest — v0.12.12

## Lineage
- Current release: `v0.12.12`
- Direct parent: `v0.12.11` (commit `dbc1be5`)

## Scope
- **Fix — voice requests get their app:** `notify pull` and `watch` hold the workspace as a file path; v0.12.10 read it as an object, so the shaping model got an empty app list and every voice request was filed without an app. `membersAbout` now reads the members from the file. Field test: the same transcript run directly got `planner` three times out of three; through the watcher it got none.

## Tests
aipdk CLI: 31 (1 new). Usage ledger: 8. Notify and limits: 16. Hooks, install, plugin and uninstall: 11. Installer: 3.
