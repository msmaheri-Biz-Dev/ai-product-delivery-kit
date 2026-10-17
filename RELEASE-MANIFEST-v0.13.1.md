# Release Manifest — v0.13.1

## Lineage
- Current release: `v0.13.1`
- Direct parent: `v0.13.0` (commit `bbb6081`)
- Creator: m.s.maheri (https://www.linkedin.com/in/sadegh-maheri)

## Scope
- **Fix — evidence gate missed files cited by name.** The gate resolved a cited path only against the app folder and two folders above. A field project (Prj-trip) cites `admin.js:101-110` and names the full path once under `## Scope`; all 94 of its correct FACTs were reported as missing, and `aipdk evidence --apply` would have demoted them to INFERRED.
- **Resolution now:** a path not found as written is looked up in the app's files by its ending (`admin.js`, `routes/admin.js`), skipping dependencies and build output (`node_modules`, `dist`, `build`, `.wrangler`, …). When several files share the name, the paths the surrounding document names (the spec with its `## Scope`, or the register) decide. A citation still ambiguous is reported (`AMBIGUOUS` in `aipdk evidence`, a warning in `aipdk validate`) and never demoted.
- **More evidence accepted:** a bare file name the app has (`observed in CalendarView.tsx`) and a test named in quotes (`test "the partner sees the tick"`), as COMMON-PROTOCOL §6 already allowed.
- **Robustness:** the file index is cached per run, but every match is checked on disk and the index is rebuilt once on a miss, so a deleted file is never taken as present.
- Field check (Prj-Ma, six delivery roots): 98 evidence warnings before, 1 after — `SummaryView.tsx`, which no longer exists in the planner app.

## Tests
aipdk CLI: 39 (1 new). Other suites unchanged.
