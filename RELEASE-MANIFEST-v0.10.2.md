# Release Manifest — v0.10.2

## Lineage
- Current release: `v0.10.2`
- Direct parent: `v0.10.1` (commit `880c854`)

## Scope
One finding from the second `coordinate` round (Ma suite, 2026-10-03). 26 skills, none added.

- **Parallel by default (F5):** independent members start together in the same turn, up to `maxParallel`. An order is proposed only for a named dependency; a "pilot first" order is a second option with its cost stated and "all together" first; when the slot limit holds an item back, the coordinator says so. Ordering independent members without stating the cost is a QUALITY anti-pattern. Contract §14 states the default.
- `maxParallel`: default stays 3; set it to the number of members when the owner wants everything in parallel.

## Tests
aipdk CLI: 22 tests. Installer: 3 tests.

## Truthfulness boundary
Text-only change to `coordinate` and the contract; not yet exercised.
