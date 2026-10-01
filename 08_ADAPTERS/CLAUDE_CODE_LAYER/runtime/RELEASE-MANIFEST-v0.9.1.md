# Release Manifest — v0.9.1

## Lineage
- Current release: `v0.9.1`
- Direct parent: `v0.9.0` (commit `ab8aa44`)

## Scope
Three findings from the first change run on v0.9.0 (Trip, `migrate-plan-drizzle`, fresh session). No skill added or removed.

- **Traceability actually used:** `aipdk trace --change <id>` limits the check to the capabilities the change touches, so an existing codebase with untagged older tests is not buried in noise. `testing` step 9: add requirement ids to the tests the change adds or touches; a prose coverage map in `tasks.md` does not count. `implementation-planning`: the verification group ends with `trace --change`.
- **Owner language to the last message:** the ship report was written in English after a long English session. `release` step 8 and common protocol now say so explicitly.
- **App folder as root:** `--root Prj-trip` (or `AIPDK_ROOT`) resolves to `Prj-trip/delivery` when that holds the delivery root.

## Tests
aipdk CLI: 19 tests (1 new).

## Truthfulness boundary
Same as v0.9.0: the design brief, direction and system modes, `system-review` and the security and architecture modes are not yet exercised in the field.
