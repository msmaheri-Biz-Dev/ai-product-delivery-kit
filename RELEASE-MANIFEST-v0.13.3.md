# Release Manifest — v0.13.3

## Lineage
- Current release: `v0.13.3`
- Direct parent: `v0.13.2` (commit `d2aabe9`)
- Creator: m.s.maheri (https://www.linkedin.com/in/sadegh-maheri)

## Scope
- **Test budget** (`testing` step 6, `coding` step 6): the tests of the changed behavior while working; the full suite once, when the change is finished and before the release question; a flaky test repeated at most three times and investigated once, then recorded, unless it covers this change's behavior or guards data, money, security or permissions; a slow suite is reported with its minutes. The budget limits repetition, never coverage.
- **Handoff** carries the last full test run (commit, result, minutes), so a new session does not repeat it on the same code.
- Source: a field session (Seminar Accounting, 2026-12-13) spent 15.5 of about 23 minutes of tool time on 11 browser-test runs, and earlier repeated one unstable file 5 to 12 times in a row.

## Tests
No code change; all suites unchanged. Not yet measured in the field: whether agents follow the budget.
