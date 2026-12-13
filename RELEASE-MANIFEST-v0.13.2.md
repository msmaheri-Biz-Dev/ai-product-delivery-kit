# Release Manifest — v0.13.2

## Lineage
- Current release: `v0.13.2`
- Direct parent: `v0.13.1` (commit `e419007`)
- Creator: m.s.maheri (https://www.linkedin.com/in/sadegh-maheri)

## Scope
Two findings from a field project (Seminar Accounting, 14 archived changes):

- **Fix — options without their value.** `--evidence`, `--as`, `--why`, `--how`, `--type`, `--observation`, `--factor`, `--proposal`, `--check` and `--destination` were read as flags, so `known add`, `unknown resolve` and `lessons add` always failed with "no evidence given", and `unknown add --how` put the text into the question (lesson L-001 of that project). A test now compares the options HELP shows with a value to the ones the parser gives one.
- **New — warning when code changes with no open change.** In the field, 17 files were edited for a request before any change folder existed. The PreToolUse hooks now tell the agent, once per session and commit, to create the change first; nothing is blocked. Edits made by scripts are seen at the next command through `git status`.

## Tests
aipdk CLI: 40 (1 new). Hooks, install, plugin and uninstall: 1 new. Other suites unchanged.
