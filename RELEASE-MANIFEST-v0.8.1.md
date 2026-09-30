# Release Manifest — v0.8.1

## Lineage
- Current release: `v0.8.1`
- Direct parent: `v0.8.0` (commit `3eefd83`)

## Scope — field-test fixes
Fifteen findings from the first field test on an existing production codebase, each fixed and listed in `07_MEMORY-KNOWLEDGE/FIELD-TEST-01-lessons.md`:
- **Less ceremony:** gate severity table (contract §7), light changes (contract §11, `--light`), light decision log (contract §12).
- **Safer stage changes:** `aipdk advance <id> <stage>` and `validate <id> --for <stage>` check the stage being entered.
- **CLI:** `--no-spec-impact`, `--risk`, `.gitkeep` on init; spec templates without markdownlint warnings.
- **Protocol:** identifier search before the graph (§12 step 0), owner's language (§7), background processes (§14).
- **Release:** owner-agreed signed-in checks, throwaway-record feasibility, exact expected results, line-ending-aware comparisons, point-in-time restore guidance.
- **Promotion:** `deliver`, `change-proposal`, `spec-baseline` field-tested (24/25); `ux-design` still pending.

## Tests
aipdk CLI: 13 tests (3 new ones reproduce the field cases).

## Upgrading
Re-run the installer with `-Force` / `--force`. Existing change folders stay valid; a `STATUS.md` without a `Size` line is treated as `standard`.
