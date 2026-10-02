# Release Manifest — v0.10.0

## Lineage
- Current release: `v0.10.0`
- Direct parent: `v0.9.2` (commit `c2ab960`)

## Scope
Multi-app workspaces: the owner talks to one agent, which spreads the work over the apps and runs it in parallel. Asked for by the owner of a four-app suite who was dispatching requests to one agent per app by hand. 26 skills (one new).

- **New skill `coordinate`** (INITIATE): split a request per member, order by dependency (shared code first), show the plan, run one background worker per change (one per worktree, at most `maxParallel`), bring every question and gate back in one owner queue, relay answers to the worker that asked, ship one member at a time and only on the owner's order for that member, report after every round.
- **Worker brief** `04_TEMPLATES/WORKER-BRIEF.md`: where the worker works, what it may edit, that it never asks the owner, and the report block it ends every turn with.
- **Workspace file** `04_TEMPLATES/aipdk-workspace.json`: members, worktrees, delivery roots, owned paths, main branch, parallel limit.
- **`aipdk board`**: every member's branch, uncommitted files, commits behind main, active changes, and changes blocked by an unfinished dependency. **`Depends on:`** in `STATUS.md` (`aipdk new … --depends member/id`).
- **Contract §14** multi-app workspaces; `deliver` points to `coordinate` and follows the worker rules when run from a brief.
- Open finding O1 (STATUS log order) recorded in the lessons file; not fixed here.

## Tests
aipdk CLI: 21 tests (1 new: board, cross-member blocks, missing worktree). Installer: 3 tests.

## Truthfulness boundary
`coordinate` is new and not yet field-tested. Parallel workers rely on the runtime's background sub-agents; in Claude Code a worker lives only as long as the coordinator session, and a new worker resumes a change from its files.
