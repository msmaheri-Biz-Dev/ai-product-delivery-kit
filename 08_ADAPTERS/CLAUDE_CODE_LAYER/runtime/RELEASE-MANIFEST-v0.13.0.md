# Release Manifest — v0.13.0

## Lineage
- Current release: `v0.13.0`
- Direct parent: `v0.12.13` (commit `e41e904`)
- Creator: m.s.maheri (https://www.linkedin.com/in/sadegh-maheri)

## Scope
- **Rollback plan per change (contract §5a):** `proposal.md` → `## Rollback plan` (Trigger, Code, Data, Check after rollback). `aipdk validate` requires it to enter `approved` for risk medium/high (a plan in `design.md` also counts; a warning for low; not for `Size: light`). On entering `implementing`, `aipdk advance` writes `Restore point: <sha> on <branch>` to STATUS (or `none — not a git repository`), noting uncommitted files. New `aipdk rollback <id>` prints the plan, the restore point and the git commands; it runs nothing. `deliver` and `release` route a failure after merge or deploy through it as an owner gate.
- **Evidence gate (COMMON-PROTOCOL §6, contract §3):** a `Source: FACT` must cite something checkable; `aipdk validate` warns when it names nothing, or a file or line that does not exist (resolved against the app folder and up to two folders above). New `aipdk evidence [--apply]` lists them and demotes them to INFERRED, and moves Known register rows with missing evidence back to Unknown. Idea taken from projectskills.app ("unsupported claims are demoted").
- **Knowledge register:** `KNOWLEDGE-REGISTER.md` with Known (`K-NNN`, evidence required, FACT or DECISION) and Unknown (`U-NNN`, why it matters, how to get evidence). New `aipdk known [add]` (refused without checkable evidence) and `aipdk unknown [add | resolve]`. A Known row without evidence is a validate error.
- **Lessons learned:** `LESSONS.md` with `## Do not repeat`, `## Improvements`, `## Feature ideas`, `## Kit improvements`; entries `L-NNN [mistake|improvement|feature|kit]` need evidence. `deliver` records lessons after each archived change. Every `Review every` (default 5) archived changes with lessons still proposed, `aipdk validate` warns that a review is due; `knowledge` review mode proposes a destination per lesson (agent rule, new change, Kit proposal) and applies only what the owner approves. New `aipdk lessons [add | set | reviewed | --kit]`.
- **Docs map:** `DOCS-MAP.md` names where architecture, data design, integrations, ADRs, the decision log, specs, project rules, lessons and the register live; `project-bootstrap` fills it, design skills write at its paths.
- `aipdk init` creates the three files and adds missing ones to an older root without overwriting. Every skill reads `## Do not repeat` and the relevant Unknown rows before planning or coding (COMMON-PROTOCOL §2).
- **Creator credit:** plugin.json (`author`, `homepage`), marketplace.json, README, GUIDE, INSTALL, `aipdk help`, `aipdk version`, the generated `delivery/README.md`.
- **Guide:** section 4 (daily use) rewritten as a table of what each request does and what the owner sees, a full walkthrough, and the terms workflow and handoff; new sections 5-1 (rollback) and 5-2 (project memory).

## Tests
aipdk CLI: 38 (6 new). Usage ledger, notify and limits, hooks, install, plugin and uninstall, installer: unchanged.
