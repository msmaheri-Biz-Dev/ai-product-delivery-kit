# Workflow: bug-to-fix
`reproduce → [spec-baseline if the affected capability has no spec] → change-proposal (MODIFIED requirement + failing scenario, or ADDED if the rule was never specified; clarify step if expected behavior is unclear) → [Human Gate: QUALITY — expected behavior confirmed; FATAL if production data is affected] → implementation-planning → coding (regression test first) ↔ code-review → testing → release (decision, deploy per project rules, archive)`

## Rule
A bug is a mismatch between expected and actual behavior. The expected behavior must be written as a requirement scenario *before* the fix, so the spec, the regression test and the fix agree.
