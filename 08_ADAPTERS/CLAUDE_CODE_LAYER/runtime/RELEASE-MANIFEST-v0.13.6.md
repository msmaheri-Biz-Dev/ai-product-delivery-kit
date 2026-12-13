# Release Manifest — v0.13.6

## Lineage
- Current release: `v0.13.6`
- Direct parent: `v0.13.5` (commit `848c595`)
- Creator: m.s.maheri (https://www.linkedin.com/in/sadegh-maheri)

## Scope
The field projects' own lessons (30 entries in Planner, Trip, Movie and Seminar Accounting, none reviewed; owner's order 2026-12-13).

- **Lessons nobody counted.** Four lessons written in another format were read as zero, without a warning. They are named by `validate` and `lessons`, counted for the review, and their ids are not used again.
- **The review reaches the owner.** `aipdk archive --apply` ends with a line for the report when a review is due; it is on the `deliver` checklist. The written rule alone did not work in three projects.
- **Stage map** (Planner L-007): `deliver` named a `verified` stage the CLI does not have; a test now checks the names.
- **Gates decided after coding** (Planner L-004): template, `change-proposal` and the error message say `planned`.
- **Release** (Planner L-012): migrate, list, deploy as three commands; no pipe that hides a failure.
- **Testing** (Seminar L-002, L-004): a check that ran on zero files failed; see a new check fail once.
- **Visual review** (Movie L-001): 1280px besides 1440px on desktop.
- Already fixed, to be closed in the projects: `lessons add` options (v0.13.2), approval from a relayed message (v0.13.4).

## Tests
aipdk CLI: 43 (1 new). Other suites unchanged.
