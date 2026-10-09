# Release Manifest — v0.12.7

## Lineage
- Current release: `v0.12.7`
- Direct parent: `v0.12.6` (commit `0dd7a01`)

## Scope
- **Stop hook:** blocks only for delivery roots the session changed itself (Edit/Write paths and shell commands in its transcript; strict when the transcript cannot be read). A monitoring session, or a coordinator whose worker is half-way through a spec, is no longer stopped by someone else's work in progress (in the field a monitor session was blocked twice by a worker's unfinished spec delta).

## Tests
aipdk CLI: 30. Usage ledger: 8. Notify and limits: 13. Hooks, install, plugin and uninstall: 10 (1 new). Installer: 3.
