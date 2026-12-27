# Spec & Change Contract — v0.8.1

This contract defines the on-disk work unit shared by `spec-baseline`, `change-proposal` (with its clarify step), `release` (archive step), the `deliver` entrypoint, and the `aipdk` CLI (`09_TOOLS/aipdk.mjs`). Skills and the CLI MUST agree with this file; when they disagree, this file wins and the other artifact is a defect.

## 1. Why this exists
PRDs and ADRs record intent and decisions. They do not record what the system does *now*, and they do not give one feature a place on disk. This contract adds both:
- **Specs** — the living, verified description of current behavior, per capability.
- **Changes** — one folder per unit of work, holding its proposal, spec deltas, clarifications, gates, tasks, context pack and state.

## 2. Layout
```text
<delivery-root>/                 # default: <project>/delivery/
├── LESSONS.md                   # lessons learned, mistakes not to repeat, ideas (§5b)
├── KNOWLEDGE-REGISTER.md        # known with evidence / unknown (§5b)
├── DOCS-MAP.md                  # where each kind of project document lives (§5b)
├── specs/
│   └── <capability>/spec.md     # current behavior (source of truth after archive)
└── changes/
    ├── <change-id>/
    │   ├── STATUS.md            # required: workflow state
    │   ├── proposal.md          # required: why / what / non-goals / impact
    │   ├── specs/<capability>/spec.md   # required unless proposal declares `Spec impact: none`
    │   ├── clarifications.md    # required: questions and resolutions (may be empty list)
    │   ├── gates.md             # required: FATAL/QUALITY gates for this change
    │   ├── tasks.md             # required once STATUS ≥ planned
    │   ├── context.md           # required once STATUS ≥ planned: implementer context pack
    │   └── design.md            # optional: technical design; links ADRs
    └── archive/YYYY-MM-DD-<change-id>/
```
- In a monorepo, each independently owned app MAY have its own delivery root (`apps/x/delivery/`). The nearest delivery root above the edited code owns the change. Never put one app's change in another app's root.
- `<capability>` and `<change-id>` are kebab-case (`[a-z0-9]+(-[a-z0-9]+)*`). A change id starts with a verb: `add-2fa`, `fix-trip-delete`, `migrate-trips-orm`.

## 3. Requirement syntax (specs and deltas)
```markdown
### REQ-TRIP-004: Delete trip

The system SHALL delete a trip only when the requester owns it or is an admin.
Source: FACT — src/routes/trips.js:88; test/trips.test.js "delete requires owner"

#### Scenario: Owner deletes own trip

- WHEN the owner sends DELETE /api/trips/12
- THEN the trip and its votes are removed
- AND the response is 204
```
- Heading: `### REQ-<CAP>-<NNN>: <title>`. `<CAP>` is an upper-case capability code declared once in the spec's header (`Code: TRIP`). IDs are never reused, even after removal.
- The first paragraph MUST contain `SHALL` or `MUST` (normative). `SHOULD` is allowed only with a stated reason.
- At least one `#### Scenario:` with `WHEN` and `THEN` lines.
- A blank line after each heading and around lists is allowed and recommended (markdownlint MD022/MD032); the parser ignores it.
- `Source:` classifies evidence as `FACT` (observed in code/tests/production), `DECISION` (DECISIONS.md/ADR id), `INFERRED` (reasoned, unverified) or `ASSUMPTION`. Specs produced by `spec-baseline` MUST NOT present INFERRED behavior as FACT.
- A `FACT` cites something checkable after the dash: a path (`src/routes/trips.js:88`), a file name the app has (`trips.js:88`, `CalendarView.tsx`), a test in quotes (`test "delete requires owner"`), a commit, a decision or record id, a URL. A path is resolved against the app folder (the parent of the delivery root) and up to two folders above; one not found as written is looked up in the app's files by its ending (dependencies and build output are skipped). When several files share the name, the paths the spec names (e.g. under `## Scope`) decide; if it is still unclear, `aipdk validate` warns "ambiguous" and the FACT is never demoted. `aipdk validate` warns when the file or line does not exist, and `aipdk evidence --apply` rewrites such a FACT as `Source: INFERRED — … (demoted <date>: …)` (COMMON-PROTOCOL §6, evidence gate).

## 4. Delta syntax (inside a change)
A delta file mirrors `specs/<capability>/spec.md` and contains only these sections, in this order, each optional:
```markdown
## ADDED Requirements
### REQ-TRIP-009: ...        # full block; ID must not exist in the base spec
## MODIFIED Requirements
### REQ-TRIP-004: ...        # full replacement block; ID must exist in the base spec
## REMOVED Requirements
### REQ-TRIP-002: Old title
Reason: ...                  # ID must exist; reason required
## RENAMED Requirements
- REQ-TRIP-005: New title    # ID must exist; body unchanged
```
A delta for a capability with no base spec may contain only `ADDED` and MUST include a header block (`# <Capability>`, `Code:`, `## Purpose`) so archive can create the spec.

## 5. STATUS.md
```markdown
# STATUS: <change-id>
- Workflow: change-to-production | feature-to-production | bug-to-fix | idea-to-product | idea-to-product-fast
- Stage: proposed | clarified | approved | planned | implementing | verifying | shipped | archived | abandoned
- Risk: low | medium | high
- Size: standard | light          # light: see §11
- Owner: <human owner>
- Branch: <git branch or n/a>
- Restore point: <commit a rollback returns to; written by aipdk advance on entering implementing>
- Next: <exact next action and skill>

## Log
- YYYY-MM-DD <stage> — <what happened> (<skill>)
```
Stage transitions are forward-only except `→ abandoned`, or a documented backward move when an upstream artifact is found invalid (log the reason). Change the stage only with `aipdk advance <id> <stage>`: it checks the conditions of the stage being **entered** and refuses otherwise, so a warning at the current stage cannot slip through as an error at the next one. Required conditions:

| Enter stage | Requires |
|---|---|
| clarified | no `BLOCKING` or `MATERIAL` clarification is `open` |
| approved | human approval of proposal + deltas recorded (QUALITY gate); no gate in `gates.md` is `open` (each is `planned`, `resolved` or `accepted`); risk medium or high: a rollback plan (§5a) |
| planned | `tasks.md` exists and, unless `Size: light`, `context.md`; every task cites ≥1 requirement ID or `(non-functional)` |
| verifying | all tasks checked |
| shipped | verification evidence recorded in `tasks.md` → `## Evidence`, with one line for the code review (a warning from `verifying` on when missing; not for `Size: light`); no gate is `open` or `planned`; release/deploy done or `n/a` |
| archived | deltas merged into `specs/` by `aipdk archive` |

## 5a. Rollback plan and restore point
Every change says how it is undone, before the owner approves it.
- **Plan:** `proposal.md` → `## Rollback plan` with `Trigger` (what makes us roll back), `Code` (revert from the restore point, or redeploy the previous version), `Data` (`no data change`, how a migration is reversed, or `forward-fix only — <why>` with a backup), `Check after rollback`. A longer plan may live in `design.md` → `## Rollback plan`. Required to enter `approved` for risk medium and high (`aipdk validate` error); a warning for low; not required for `Size: light`.
- **Restore point:** on entering `implementing`, `aipdk advance` writes `- Restore point: <sha> on <branch> (<date>, before implementing)` to STATUS (or `none — not a git repository`), noting uncommitted files that the point does not include. `aipdk validate` warns from `verifying` on when it is missing.
- **Using it:** `aipdk rollback <id>` prints the plan, the restore point and the git commands to see and revert what the change added. It runs nothing. The owner approves a rollback; rolling back production data is FATAL (§7); deploy mechanics follow the project's agent rules; after it, run the plan's check and record a lesson (`LESSONS.md`).

## 5b. Project knowledge files
`aipdk init` creates, next to `specs/` and `changes/`, three files it never overwrites (re-running `init` adds the missing ones to an older root):
- `LESSONS.md` — lessons learned: `## Do not repeat`, `## Improvements`, `## Feature ideas`, `## Kit improvements`. Entries `### L-<NNN> <date> [mistake|improvement|feature|kit] <title>` with Observation, Evidence (required), Contributing factor, Proposed change, How we will know, `Status: proposed|approved|applied|validated|rejected|retired` and `Destination`. Written with `aipdk lessons add`. When `Review every` archived changes have passed since `Last review` and lessons are still `proposed`, `aipdk validate` warns (and `aipdk archive --apply` ends with a line for the owner's report) that a review is due (`knowledge` review mode).
- `KNOWLEDGE-REGISTER.md` — `## Known` (`K-<NNN>`, statement, evidence, FACT or DECISION) and `## Unknown` (`U-<NNN>`, question, why it matters, how to get evidence). A Known row without evidence is an `aipdk validate` error; a cited file that does not exist is a warning.
- `DOCS-MAP.md` — where architecture, data design, integrations, ADRs, the decision log, specs, project rules, lessons and the register live in this project.

## 6. clarifications.md
```markdown
- [open|resolved] Q1 (BLOCKING|MATERIAL|NON-BLOCKING): <question>
  - Answer: <answer> — <who>, <date>          # or
  - Assumption: <explicit assumption>         # only for NON-BLOCKING
```

## 7. gates.md
```markdown
- [open|planned|resolved|accepted] G1 FATAL: <specific risk> — <mitigation / evidence / who accepted, date>
- [open|planned|resolved|accepted] G2 QUALITY: <trade-off> — <decision>
```
- `open`: no agreed handling yet. `planned`: the owner agreed how it will be resolved (e.g. "regression test proves 404 before deploy"); it must become `resolved` before `shipped`. `resolved`: evidence exists. `accepted`: risk knowingly taken.
- **The owner's words.** A gate that is the owner's decision (his approval, or any `accepted`) is closed only with what he said after he saw what he approves: `— owner <date> «his words», shown: <summary | screenshots | SQL>`, or the decision id (`D-<n>`). `aipdk advance` refuses `approved` and later stages without it. An order to start, to make a change or to continue is not an approval, and words he did not say are never written: no answer yet means the gate is `open` (or `planned` when it is decided later). The tool checks that words are there, not that they answer the gate; the next report to the owner therefore names the gates closed and the words used.
- **The owner's own acts.** A gate that waits for something the owner does himself (an export or backup on his phones, a check on a device) gets its own question before the release question, and is closed with his answer to that question. «Publish it» is not that answer, even when the message reminded him. A closed gate whose text says the condition was not confirmed, or a FATAL export/backup gate that carries only his release order, is a validation error: it stays `planned`, and `planned` blocks `shipped`. Ask before deploying, not after.
- A closed gate whose text says it is still owed, and a line in `gates.md` that cannot be read as a gate, are validation errors. A note after the state or the severity (`[resolved 2026-12-09: …]`, `FATAL (F1):`) is allowed; `- [open] G6 update …` is a note of G6.
- `planned` and `resolved` on a FATAL gate need the owner's explicit approval of the handling, recorded in one line; they do **not** need a named risk acceptance.
- `accepted` on a FATAL gate (going ahead without full mitigation) requires the named-risk confirmation defined in `00_CORE/ORCHESTRATOR.md` and a line in the project's decision log (§12).

### Gate severity

| Situation | Severity |
|---|---|
| Irreversible or externally visible action; auth or permission boundary; personal/sensitive data exposure; licensing | FATAL |
| Schema change or migration on production data; write to production data that is the only copy | FATAL |
| Write to production data that is **regenerable** (cache, derived, re-computable) **and** no schema change **and** characterization tests pin the current behavior | QUALITY |
| Reversible design or scope trade-off | QUALITY |

When unsure, choose FATAL and let the owner downgrade it; a downgrade is recorded in the decision log with its reason.

## 8. tasks.md
```markdown
## 1. <group>
- [ ] 1.1 <task> (REQ-TRIP-009)
- [x] 1.2 <task> (REQ-TRIP-004, REQ-TRIP-009)

## Evidence
- Commands actually run and results; not-run items with reason.
```

## 9. Conformance
`node 09_TOOLS/aipdk.mjs validate` is the mechanical check of this contract. Passing it proves structure and traceability only; it does not prove that the behavior is correct.

## 10. Token budgets
Change artifacts that are read at every step carry size budgets defined in `05_RULES/COMMON-PROTOCOL.md` §13 (`context.md` ≤ 1,500 tokens, `proposal.md` ≤ 1,200, `STATUS.md` log ≤ 12 lines, spec ≤ 25 requirements per capability). `aipdk validate` warns when one is exceeded and fails under `--strict`. A project may override them in `<delivery-root>/aipdk.json` as `{"budgets": {"contextTokens": 2000, "proposalTokens": 1500, "statusLogLines": 20, "specRequirements": 30}}`; record the override as a QUALITY decision.

## 11. Light changes
A change may declare `Size: light` (`aipdk new <id> --light`) when all hold: risk low; no FATAL gate after the §7 severity table; one module or file set; no API, schema or permission change. A light change keeps `STATUS.md`, `proposal.md` (a few lines), `clarifications.md`, `gates.md` and `tasks.md`; `context.md` and `design.md` are not required, and its release is *light* (`release` step 1). Typo, formatting, dependency-bump and docs-only work still needs no change at all unless the owner asks for one.

## 12. Decision log
Every QUALITY decision is one line; every FATAL acceptance names the risk and the person. Both go to the project's **light decision log**, mapped by `project-bootstrap` (an existing decisions file, or `<delivery-root>/DECISIONS.md`). ADRs are only for architectural decisions (`decision-management` weight table); never create an ADR just to record a gate approval.

## 13. Traceability and commits
- **Scenario to test:** tests name the requirement they prove (`REQ-<CODE>-<NNN>: …` in the test name or a comment). `aipdk trace` lists requirements with no such test; each is tested or listed in `<delivery-root>/test-exemptions.md` with a reason and who agreed. At `verifying`, the change's own requirements must be covered or exempted.
- **Commit to change (optional, owner's choice):** every commit that changes code carries `change: <change-id>` (an active or archived change) or `no-change: typo|format|deps|docs`. `aipdk check-commit` checks it; `09_TOOLS/hooks/commit-msg` runs it as a git hook, and the same command can run in CI.
- **Drift:** `spec-baseline` recheck mode compares a spec with the code changed since its `Baseline:` commit.

## 14. Multi-app workspaces

When a product is several members (apps or modules), each with its own worktree and delivery root:

- `aipdk-workspace.json` (template `04_TEMPLATES/aipdk-workspace.json`) sits above the worktrees and lists each member: name, optional `about` (one line on what it is, used to file voice requests), worktree, delivery root, the paths it owns, plus the main branch and the number of workers that may run at once. Paths are relative to the file.
- A change that needs another member's change first says so in `STATUS.md`: `- Depends on: <member>/<change-id>` (`aipdk new … --depends`). It is unblocked when that change is archived in its member's root.
- `kit` in the workspace file is the Kit folder workers use for the CLI, or `"plugin"` when the Kit is installed as the Claude Code plugin (the session-start message gives its runtime path; without it, `installPath` in `~/.claude/plugins/installed_plugins.json`).
- **Plugin not loaded:** when `/aipdk:coordinate` (or any `/aipdk:` skill) is reported unknown, the session stops and tells the owner (install the plugin with `--scope user`, then a new session); it never runs the workflow from memory or from CLAUDE.md. The workspace `CLAUDE.md` carries this rule, because the skill itself is what is missing. Install the plugin with scope user: a project-scope install was not loaded by one host (VS Code) for the same folder.
- `aipdk board` shows every member's branch, uncommitted files, commits behind main, active changes, blocked dependencies and what waits on the owner; `--questions` prints each open question and gate in full, plus `LATER FOR OWNER`: planned gates the owner still approves or checks later (screenshots after code, SQL before a migration). It prints `NO COORDINATOR LOCK` when no session has taken over, `STALLED?` for a member whose uncommitted files and last commit are older than `staleMinutes` (workspace file, default 60), and `shipped but not archived`. An open item is asked, with its text, options and recommendation; naming its id is not asking it. `aipdk note` updates Next (for example after a deploy) without changing the stage.
- Members without a named dependency run in parallel by default, up to `maxParallel`.
- **One coordinator:** `aipdk coordinator start` makes a session the coordinator (newest wins, token in `.aipdk-coordinator.json` next to the workspace file); `aipdk coordinator check <token>` before every dispatch, relay and ship tells an older session to retire. A session that sees `NO COORDINATOR LOCK` on the board takes over at once.
- **Inbox:** `INBOX.md` next to the workspace file (template `04_TEMPLATES/INBOX.md`) is where the owner drops requests at any time. The coordinator checks it at start, whenever a worker returns and at the end of every round; it moves each item to Taken with the change it became (`aipdk inbox take`) and to Done when that change is archived (`aipdk inbox done`), never deleting lines or editing the file by hand.
- `coordinate` is the one agent the owner talks to; it runs one worker per change (brief `04_TEMPLATES/WORKER-BRIEF.md`), one worker per worktree, ships one member at a time and only on the owner's order for that member (a standing order counts only when written in the handoff under `## Standing orders`, with its date). The next ship starts when the previous deploy's smoke passed and is recorded. Workers go up to merge and push; the coordinator runs deploys in its own session, because runtimes may block production actions from background sub-agents. Every gate stays with its member's change.

## 15. Rules enforced by hooks
(The Stop rule applies to the delivery roots the session changed itself, read from its transcript.)
Some rules are too important to rely on an agent remembering them. In Claude Code the Kit provides hooks (`09_TOOLS/hooks/aipdk-hook.mjs`, settings in `04_TEMPLATES/claude-hooks.json`), enabled by the owner with `install.mjs claude <project> --hooks`:
- a Bash command on a production D1 database (`--remote`) always asks the owner;
- `--no-verify`, an empty `core.hooksPath` and force-push are refused;
- `INBOX.md` is edited only through `aipdk inbox add|take|done`;
- in a project with a delivery root, a known production deploy command (`wrangler deploy`, `vercel --prod|promote|rollback`, `<npm|pnpm|yarn> run deploy`) is refused unless `aipdk deploy start` was run from that same worktree (§18); other deploy scripts, a deploy triggered by `git push` and tools the hook does not watch (PowerShell, MCP) are not seen;
- code that changes while its delivery root has no open change gets a warning to the agent, once per session and commit, and is never blocked (documents, `delivery/`, `docs/` and settings do not count; edits made by scripts are seen at the next command through `git status`). The same warning comes when the change the branch names, or else every open change, is not at `implementing` yet;
- a turn cannot end while a delivery root with uncommitted changes fails `aipdk validate` (errors only; blocks once per turn).
Where hooks are not enabled, the same rules hold as written rules.

## 16. Telegram and usage limits
- `aipdk notify "<text>"`, `notify whoami`, `notify pull` (`09_TOOLS/notify.mjs`): the bot token and the owner's chat id come only from the environment (`AIPDK_TELEGRAM_TOKEN`, `AIPDK_TELEGRAM_CHAT`), set by the owner; agents never read, print or store the token. Only messages from the owner's chat are accepted; plain text becomes an inbox request, `/status`, `/limits`, `/questions` and `/help` get a reply, `/new` asks the kind (bug, feature, change) and then the text and files it in the inbox as `[kind] text`, a voice is transcribed (Whisper on Workers AI, `AIPDK_CF_ACCOUNT_ID` / `AIPDK_CF_AI_TOKEN`) and shaped by a text model into `[kind] app: title` with the details and the transcript as description lines (the bare transcript when that fails), `/progress` shows the last steps of the newest coordinator session and its active workers from the local transcripts (no model call), `/go` starts one headless coordinator round on the owner's computer (`aipdk go`: `claude -p` in auto mode, one at a time; inbox and workers only, never merge, ship, deploy or production; questions and a report back to Telegram), and the bot shows them in its command menu (`notify menu`; `watch` sets it once). `notify questions` sends every open question and gate the owner has not been told about (member, change, id, text), once each; a closed item that opens again is sent again. Without the variables every command is a no-op.
- `aipdk limits [--notify]`: usage of the current 5-hour block and weekly period from local transcripts, real limit hits (the API's rate-limit errors, not quotes of them) with their reset time, and an **estimated** percentage: the budget of each window is the median usage of earlier blocks that ended in a hit. `--notify` alerts only when a window gets worse than last sent.
- `aipdk watch` is one tick for a scheduled task outside Claude Code: `limits --notify`, `notify pull` and `notify questions` (with `--listen <seconds>` it keeps long-polling Telegram, so the bot answers at once), so alerts, open questions and gates and the phone inbox keep working while every session is stopped at a limit. When a window that was hit opens again, the owner gets one reminder to tell the stopped session to continue; the Kit never sends "continue" to a session by itself.

## 17. Token usage ledger
`aipdk usage record --agent <id>` (`09_TOOLS/usage.mjs`) writes `changes/<id>/USAGE.jsonl` (moves with the change on archive): one line per agent and model with numbers and ids only; usage not tied to a change goes to `USAGE-UNASSIGNED.jsonl`, the coordinator's own to `USAGE-COORDINATOR.jsonl` (both next to `aipdk-workspace.json`). TOTAL = input + output + cache-write; cache-read is reported apart. The worker brief carries the fixed line `- Change: <member>/<id>`. Never store text; the cost estimate needs the owner's `usage-prices.json` (template `04_TEMPLATES/usage-prices.json`). `aipdk board` shows a tokens line per member and for the coordinator.

## 18. One deploy at a time per site, in turn
Holds for every deploy, with or without a workspace or a coordinator: two sessions with their own worktrees still share one site.
- **The queue replaces the owner as messenger.** `aipdk deploy wait <production host> --change <id>` queues the change and ends when it is its turn, first come first served; the session runs it in the background and is woken by its exit. The turn covers merging what is live, choosing the version number, testing and deploying. A turn that does not reach `deploy start` within 45 minutes passes on (nothing was deployed; asking again renews it); a waiting session without a sign for 5 minutes is passed over; a started deploy never passes on by itself, and after an hour the next session asks the owner. A closed session does not wait: keep it open, or let a new one queue the change.
- `aipdk deploy start <production host> --token <turn>` (or without a queue: `--change <id>`) takes the site's lock and refuses (exit 3) when another session holds it, when tracked files are uncommitted, or when the live commit is not an ancestor of the candidate. The first time, the live commit is given with `--live <commit>`, or `--first` when nothing was ever deployed.
- `aipdk deploy done <host> <token>` after the smoke checks records what is live; `deploy abort` keeps the record when nothing new went live. `deploy status` shows both.
- **Every shipped commit goes to main at once.** `done` prints `MERGE NOW` and `status` prints `NOT ON <main>` until it is there.
- `--rollback "<words>"` (an older version on purpose) and `--take-over "<words>"` (the other session is stopped) carry the owner's words; an agent never uses them on its own judgement. A rollback on the hosting side is recorded the same way.
- The target is always the production host name. The state lives in the git folder shared by all worktrees of a clone (`aipdk-deploy/`), so another clone, another computer or a deploy made without the command is not seen: compare the record with what the site reports.
