# Release Manifest — v0.14.0

## Lineage
- Current release: `v0.14.0`
- Direct parent: `v0.13.7` (commit `9933d8e`)
- Creator: m.s.maheri (https://www.linkedin.com/in/sadegh-maheri)

## Scope
One finding of the Seminar Accounting field round of 2026-12-27 (owner's order 2026-12-27).

- **A release took another release off the site.** Two sessions, each in its own worktree, ran `deliver` without a coordinator. 2.1.1 went live from its branch and was not merged; about ten minutes later 2.2.0, built from a master without it, replaced it. "One ship at a time" existed only in `coordinate`, and `release` never compared the candidate with what is live.
- **`aipdk deploy`** (`09_TOOLS/deploy.mjs`, contract §18): a lock per production host, shared by all worktrees of a clone, and a refusal when the live commit is not in the candidate. `done` asks for the merge into main.
- **Hook:** in a project with a delivery root, known deploy commands are refused while no deploy is started.

## Limits
Another clone or computer, deploys triggered by `git push`, other deploy scripts, and the PowerShell and MCP tools are not seen. `MERGE NOW` is a message, not a refusal; the next deploy without the live commit is refused.

## Upgrade
The first deploy of each site needs `--live <commit>` (or `--first`). Not yet field-tested.

## Tests
deploy: 7 (new suite). Other suites unchanged.
