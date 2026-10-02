# Release Manifest — v0.9.2

## Lineage
- Current release: `v0.9.2`
- Direct parent: `v0.9.1` (commit `ecfcbdc`)

## Scope
Findings from installing v0.9.1 on Trip and from the `migrate-chat-drizzle` session (Trip, v0.9.1). No skill added or removed.

- **Atomic install:** `install.mjs --force` moves the old install aside, moves the new one in, and on any failure puts everything back ("nothing was changed"). A rename blocked for a moment by an editor or indexer (EPERM/EBUSY on Windows) is retried. Before, a locked skill folder left `.claude/aipdk` deleted and two skills missing.
- **Next never goes stale:** `aipdk advance` without `--next` writes the usual next step of the stage entered. Before, four advances in a row left "owner reviews baseline" as Next while the change was implementing.
- **Trace step enforced:** `aipdk validate` warns at `planned` and later when a standard-size change's `tasks.md` has no `aipdk trace --change` step; the change `tasks.md` template now has a verification group with it.
- **Checkpoints and resume:** `deliver` commits a checkpoint after every task group (unless project rules forbid it), always ends a stop point with an owner report, and on "continue" reads `git status` to find work an earlier session left mid-step. `coding`: probe scripts stay outside the test and source tree.

## Tests
aipdk CLI: 20 tests (1 new). Installer: 3 tests (new; failure injected at four points of the swap, plus a retried EPERM).

## Truthfulness boundary
Same as v0.9.0: the design brief, direction and system modes, `system-review` and the security and architecture modes are not yet exercised in the field.
