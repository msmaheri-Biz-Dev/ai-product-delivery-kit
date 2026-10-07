# Release Manifest — v0.10.10

## Lineage
- Current release: `v0.10.10`
- Direct parent: `v0.10.9` (commit `c22858c`)

## Scope
- **`aipdk inbox done <n|member/change-id> [--note …]`** moves Taken items to the real Done heading (details move with them; an item that became several changes is matched by any of them). `coordinate` and contract §14: the coordinator moves inbox items only with `inbox take` and `inbox done`, never by hand. Found in the Ma inbox, where five finished items had been moved by hand into the guide comment (its text contained the Done heading) and were invisible to the tools (F18).

## Tests
aipdk CLI: 30 tests (1 new). Installer: 3 tests.
