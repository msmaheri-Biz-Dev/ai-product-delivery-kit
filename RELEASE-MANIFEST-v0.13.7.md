# Release Manifest — v0.13.7

## Lineage
- Current release: `v0.13.7`
- Direct parent: `v0.13.6` (commit `3ac7e62`)
- Creator: m.s.maheri (https://www.linkedin.com/in/sadegh-maheri)

## Scope
Two findings of the Seminar Accounting field round of 2026-12-13 to 2026-12-16 (releases 1.9.0 to 1.12.0; owner's order 2026-12-16).

- **Code review left no trace.** Releases 1.9.0, 1.10.0 and 1.11.0 have no review line in their evidence, and nothing said so. `validate` and `advance` now warn from `verifying` on (not for `Size: light`); the tasks template has the step, `code-review` defines the line. It is a warning, not a refusal, and it sees the line, not the quality of the review. Run on the 22 archived Seminar changes: 12 have a recorded review, 10 do not, all 10 archived from 2026-12-09 on (one of them only names a review of one file).
- **Tests ran against another worktree's build** (Seminar L-003, L-006): two changes in parallel shared port 4173 and 12 e2e tests failed falsely. `testing` step 5: own port and own server per worktree; also on the `coordinate` checklist. A written rule; no tool checks it.

## Tests
aipdk CLI: 44 (1 new). Other suites unchanged.
