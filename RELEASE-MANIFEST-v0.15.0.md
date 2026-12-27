# Release Manifest — v0.15.0

## Lineage
- Current release: `v0.15.0`
- Direct parent: `v0.14.0` (commit `888dee0`)
- Creator: m.s.maheri (https://www.linkedin.com/in/sadegh-maheri)

## Scope
Owner's finding in the Seminar Accounting field round of 2026-12-27: with four sessions on one site, v0.14.0 could only refuse. The owner had to watch the sessions and tell each one when to go; two of them had also picked the same version number.

- **Release queue:** `aipdk deploy wait` (contract §18). First come first served; the turn covers merge, version number, tests and deploy. An unused turn passes on after 45 minutes, a quiet session is passed over after 5, a started deploy is never taken without the owner.
- **`release`:** the session waits in the background and never uses the owner as messenger; his order covers merging what is live and the version number.
- **Hook fix:** v0.14.0 accepted any session's lock as permission to deploy; now only a deploy started from the same worktree counts.

## Limits
As v0.14.0. Sessions still running an older Kit do not queue. A closed session does not wait. The agent merges and tests; the tool only orders and checks. Tested with simulated sessions, not yet in the field.

## Tests
deploy: 10 (3 new). Other suites unchanged.
