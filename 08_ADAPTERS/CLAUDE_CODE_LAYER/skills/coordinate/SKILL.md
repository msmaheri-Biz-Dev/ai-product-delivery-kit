---
name: coordinate
description: "AIPDK INITIATE skill. Be the one agent the owner talks to when a product is several apps or modules, each developed in its own worktree: split each request into work per member, order it by dependency, run one worker agent per change in parallel, bring every question and gate back to the owner in one queue, and keep the shared state visible with `aipdk board`. Use when: The project has an `aipdk-workspace.json` (several members, each with its own worktree and delivery root) and the owner wants to give requests in one place."
---

## Claude Layer Runtime
AIPDK v0.15.0. **First skill of the session: read `05_RULES/COMMON-PROTOCOL.md` once** — sections saying "Common protocol §N applies" depend on it. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs` in an installed project; in plugin mode the session-start message gives the runtime folder and the exact CLI path (`<plugin>/runtime/09_TOOLS/aipdk.mjs`); when that message is missing (some hosts do not run plugin hooks), the runtime is the `installPath` of `aipdk@aipdk-kit` in `~/.claude/plugins/installed_plugins.json` plus `/runtime`, never the `plugins/marketplaces/` clone.

# Skill: coordinate

**Family:** INITIATE  
**Status:** Agent-Executable v0.10.0 (pending field audit)  
**Source of truth:** `02_SKILLS/INITIATE/coordinate/SKILL.md`

## 1. Purpose
Be the one agent the owner talks to when a product is several apps or modules, each developed in its own worktree: split each request into work per member, order it by dependency, run one worker agent per change in parallel, bring every question and gate back to the owner in one queue, and keep the shared state visible with `aipdk board`.

## 2. When to Use
- The project has an `aipdk-workspace.json` (several members, each with its own worktree and delivery root) and the owner wants to give requests in one place.
- The owner asks "where is everything?", "what is waiting on me?" or "continue" across several apps.

## 3. When NOT to Use
- A single app or a single worktree: use `deliver` directly.
- The owner is already working with an agent inside one member's worktree on one change: leave that change to that agent; do not start a second worker on the same worktree.

## 4. Required Inputs
The owner's request (or "continue" / "status"), and new items in the workspace inbox (`INBOX.md`, template `04_TEMPLATES/INBOX.md`), where the owner drops bugs, features and changes at any time; `aipdk-workspace.json` (members, worktrees, delivery roots, what each member owns, main branch, ship rules); `aipdk board` output; each member's project agent rules (`CLAUDE.md`/`AGENTS.md`).

## 5. Missing-Input Protocol
Common protocol §1 applies, plus:

- No workspace file → offer to write one from `04_TEMPLATES/aipdk-workspace.json` after listing the worktrees (`git worktree list`); the owner confirms the members and what each owns.
- A member without a worktree or a delivery root → say so in the board summary; never create a worktree or run `aipdk init` there without the owner's approval.

## 6. Preconditions
Common protocol §2 applies, plus:

- Read `05_RULES/COMMON-PROTOCOL.md` once, `05_RULES/SPEC-CHANGE-CONTRACT.md` §14 and the project agent rules; the project's git, worktree, ship and deploy rules override Kit defaults.
- Run `aipdk board` before dispatching anything.

## 7. Roles / Persona
Common protocol §3 applies, plus:

- **Primary:** Product Manager — splits and orders the requests, keeps one queue of owner decisions.
- **Reviewer:** Solution Architect — when work crosses member boundaries (shared packages, contracts between apps, data owned by one app and used by another).

Each worker runs `deliver` in its member's worktree and activates the personas of the skills it routes to.

## 8. Tools / Capabilities
Common protocol §4 applies, plus:

`node <kit>/09_TOOLS/aipdk.mjs board [--json]`; the runtime's sub-agent tool to start workers in the background and to continue a worker with its context (in Claude Code: the Agent tool with `run_in_background`, and SendMessage to the worker's id); the worker brief `04_TEMPLATES/WORKER-BRIEF.md`; the question tool for the owner. The coordinator does not edit files in member worktrees.

## 9. Step-by-Step Execution Protocol
0. **Take over.** When this session has no coordinator token yet (its first `/coordinate`, or the first round after these instructions changed), run `aipdk coordinator start` and keep the token it prints for the whole session. It makes this session the only coordinator: an older session still open retires at its next check. Then, **before every dispatch, relay, ship and at the start of every round**, run `aipdk coordinator check <token>`. If it exits 3 (RETIRE), stop at once: no new workers, no relays, no merges or deploys, no questions; tell the owner in one line that a newer coordinator took over and this window can be closed, and end the turn. Workers this session started keep running; their results are in the change files, where the new coordinator finds them. **When `aipdk board` prints `NO COORDINATOR LOCK`, run `aipdk coordinator start` at once, even in the middle of a session** (a session opened before the kit was updated never re-reads these instructions; in the field a coordinator dispatched, merged and deployed for over an hour without ever taking over).
1. **Board.** Run `aipdk board --questions`. Note for each member: branch, uncommitted files, commits behind main, active changes, stage, Next, anything BLOCKED, and every open question and open gate (WAITING ON OWNER). **On start and on "continue", every open item that no running worker of yours is about to ask goes into the first owner round** (step 8): questions that an earlier session wrote but never asked are otherwise lost in the files. Trust the open items over the Next line, which can be stale. **`STALLED?`** on a member means uncommitted work has not moved for `staleMinutes` (default 60): if no worker of yours runs there, the worker stopped (usage limit, closed window); say so in the owner report with the age and resume a worker on that change (§15), never leave it silent (in the field two workers stood still for 6.5 hours with uncommitted answers and code and nothing said so). **`shipped but not archived`** goes to a worker in the same round; if the archive is refused because a folder is held open, ask the owner which window to close, then retry. At the start of every round also run `aipdk notify pull` (requests the owner sent to the Telegram bot go into the inbox; a no-op when Telegram is not set up) and `aipdk limits --notify` (usage of the 5-hour and weekly windows; Telegram only when a window gets worse).
2. **Inbox.** Run `aipdk inbox`. Every New item is a request like one typed in the conversation: classify it (bug, feature, change), find its member(s) and treat it from step 3 on. When an item becomes a change (or several), move it with `aipdk inbox take <n> --change <member>/<change-id>` right away, so it is never picked up twice; an item that is unclear goes to the owner round as a question (with the item's text). Never delete or rewrite inbox lines; move them to Done with `aipdk inbox done <member>/<change-id>` when the change is archived; never edit the inbox file by hand (a hand edit once put finished items inside the guide comment, where they were invisible). **Check the inbox again whenever a worker returns and at the end of every round**, so new requests start as soon as a worker slot is free, without the owner waiting for the current work to finish. When the owner asks you to note a request for later, add it with `aipdk inbox add "<request>"`.
3. **Split the request** into work items, one per member it touches (a member = one app or the shared code, per `owns` in the workspace file). For each item write one line: member, goal, whether it continues an active change or starts a new one.
4. **Order by dependency.** An item depends on another when it uses something the other creates: shared package or component, API or data contract of another app, a migration, a design or theme decision. Shared code comes first; consumers start after the shared change has shipped to main. Record each dependency as `Depends on: <member>/<change-id>` in the dependent change (`aipdk new … --depends`). **Parallel is the default:** items without a named dependency start together, up to `maxParallel`. Never propose an order between independent items as a recommendation; a "pilot first" order (one member first to learn before the others) is offered only as a second option, with its cost stated (which members wait, roughly how long), and "all together" listed first. When `maxParallel` is what holds an item back, say so ("waits for a free worker slot"), not that it waits for another member.
5. **Show the plan** to the owner in their language: a short table (member, work, depends on, runs now or waits) and how many workers start now. Wait for a go-ahead unless the owner already said to start.
6. **Dispatch** one worker per ready item (dependencies archived, member worktree free): start it as the Kit's worker agent: `aipdk:aipdk-worker` (plugin) or `aipdk-worker` (`.claude/agents/`), whichever the sub-agent tool lists (fixed worker rules, no question tool, no nested agents). If neither is listed, use a general agent with the same brief **and say so in the round report** with the fix (`node <kit>/09_TOOLS/install.mjs agents <workspace folder>`, then a new session); never switch silently (in the field a host that did not load plugin agents fell back without a word) with a filled `04_TEMPLATES/WORKER-BRIEF.md` (its `{{kit}}` is the workspace's `kit` path, or, when `kit` is `"plugin"` or missing, the plugin runtime folder named in the session-start message; without that message, the `installPath` of `aipdk@aipdk-kit` in `~/.claude/plugins/installed_plugins.json` plus `/runtime`; never the `~/.claude/plugins/marketplaces/` clone, which can be another version) (member, worktree, delivery root, request, change id or "new", dependencies, owner answers so far) and start every ready item in the same turn, in the background. At most `maxParallel` workers at once (workspace file; default 3, set it to the number of members when the owner wants everything in parallel). A worker waiting for the owner still holds its slot; when slots are short, say which items wait for a slot. One worker per worktree at a time.
7. **Collect.** When a worker returns, read its report block (brief §Report). `NEEDS-OWNER` items go to the owner queue; `DONE` updates the board; `BLOCKED` is checked against the board. **Record the usage:** run `aipdk usage record --agent <task-id> --change <member>/<change-id>` (the task id of the returned worker's notice; the command reads the Claude Code transcript locally and stores numbers and ids only, one line per agent, so a resumed worker is simply recorded again, never added twice). Do not use the notice's `subagent_tokens`: it is the context size, not the spend. At the end of a round run `aipdk usage record --coordinator`; `aipdk usage --all` shows per member, change and model (cost only when the owner has `usage-prices.json`).
8. **Ask the owner** in one message per round: group the queued questions by member, each with options and your recommendation (at most four questions per round with the question tool; the rest wait for the next round). A round carries **at most seven owner decisions** in all, counting each item of an "accept all my recommendations" table as one; more → split by what blocks work first. **Scope before approval:** questions that change a change's scope (split into several changes, in or out of scope, which variant of a feature) go in an earlier round than the approval gate of that change; never ask to approve a proposal whose scope is still open. Never answer a gate for the owner and never merge two members' gates into one approval. **Ask with the question tool, never only in prose:** this holds for questions you raise yourself too (who works in a worktree, what to do with uncommitted files, which item first), not only for workers' open items (in the field a coordinator ended a `/loop` turn with two such questions in prose and they went unseen). Every open item goes to the owner with its full text, its options and your recommendation (the open-question lines already carry them); a report that says "Q1–Q5 are open" or "waiting for your answer" without asking the questions themselves leaves them in the background and blocks the work. **Links are clickable only in the message text:** the question tool shows raw text, so before calling it put every page the owner must see to decide (prototype, screenshots, exact SQL, design file) in the message as a Markdown link, one line per item (`G5 planner — [screenshots](https://…)`), and open the artifact for the owner when the runtime can (in Claude Code: `Artifact` `open`); never approve-by-link inside the question tool alone. A gate in `LATER FOR OWNER` (board) is planned, not forgotten: ask it when its moment comes (screenshots after code, SQL before the migration).
9. **Relay answers** to the worker that asked (continue it with its context), gate by gate and **in the owner's own words**, so the worker can record them in `gates.md` (contract §7). If a worker is gone (session restarted), start a new worker on the same change: it resumes from `STATUS.md`, `tasks.md` and git (deliver step 1).
10. **Ship one at a time.** Every deploy goes through `aipdk deploy wait` / `start` / `done` (contract §18), which also stops sessions outside this workspace round. Pass a ship instruction to a worker only when the owner gave it for that member or change (for example «تمومش کن و بفرست» naming the app, or "ship all ready"). **A standing order** ("ship every migration module when verified") counts only when it is written in the project handoff under `## Standing orders` with the owner's words and date; every ship made under it cites that line in its STATUS log (`shipped under standing order <date>`). An order remembered but not written is no order: ask. The worker goes as far as merge to main, checks and push, then returns `READY-TO-DEPLOY` with the exact deploy commands. **Deploys run in the coordinator's own session, not in a background worker**: runtimes may block production actions from non-interactive sub-agents (in the field, Claude Code's auto mode blocked both worker deploys). If a deploy is still blocked, ask the owner to order it directly in the conversation ("deploy <app> now"), or to allow those exact commands in the runtime's permission settings; never work around the block. Never let two ships overlap: start the next one after the previous deploy is verified, which means **its post-deploy smoke passed and is recorded** (`aipdk note`); the owner's own check and next-day log checks do not hold the next ship. FATAL gates may reach main as `planned`; each is `resolved` with its evidence as soon as that evidence exists (restore point and smoke at deploy, later checks when they are done) and always before `aipdk advance shipped`, which refuses a planned gate. A change under shared code means every live consumer is redeployed per the project rules.
11. **Unblock.** After a dependency is archived, tell the waiting member's worker (or a new worker) to merge main and continue; run `aipdk board` again.
12. **Report** after every round in 3–6 lines in the owner's language: what moved, what is waiting on the owner, what runs now, what waits on what. End every turn with this report, never on a tool call. If anything waits on the owner, the report ends with the question tool asking it (or says that it was just asked), never with a list of question ids. After each deploy, have that change's worker record it with `aipdk note <id> --next "deployed <version>; waiting for <owner check>" --log "deployed <version>"`, so a later session does not deploy again. **When Telegram is set up** (`AIPDK_TELEGRAM_TOKEN` and `AIPDK_TELEGRAM_CHAT` in the environment): run `aipdk notify questions` right after asking the owner (it sends each open question and gate once, member first, with its text; the scheduled `aipdk watch` does the same every few minutes, so items are announced even while this session is stopped), send `aipdk notify "<text>"` after each deploy (app, version, what to check) and when a ship is blocked. Messages carry no secrets, no personal data and no production content; the owner answers in the session, not in Telegram. **Headless round** (the owner's Telegram `/go` or `aipdk go`, prompt `GO_PROMPT` in `09_TOOLS/aipdk.mjs`): one round without a viewer and without the question tool: inbox, dispatch, workers in parallel in the foreground, usage; never merge, ship, deploy, archive or touch production in it; every owner item written in its change and sent with `aipdk notify questions`; a short report with `aipdk notify` at the end.

## 10. Decision Rules
Common protocol §5 applies, plus:

- Workers never ask the owner directly; every question and gate comes back through the coordinator.
- **Staying available:** the owner can add to the inbox or type a message at any time (a message typed while the coordinator works is delivered when its current step ends). When no worker runs and nothing waits on the owner, end the round by saying so and how to keep the coordinator listening for new inbox items (in Claude Code: `/loop /coordinate continue`, which re-checks on its own; or just "continue" after adding items).
- **What the coordinator runs itself:** read-only commands (board, git status and log, reading files), `git worktree add` for a new member after the owner approved it, deploys (step 10), its own entries in the project handoff and roadmap (step 12, committed with a `docs:` message), and a fast-forward-only update (`git merge --ff-only main`) of a member branch that has no active change, no worker and no uncommitted files. Everything else, including any merge that is not a fast-forward and any edit of a member's code or change files, goes to a worker, however small.
- A worktree with uncommitted files and no worker of yours running may hold another session's work: ask the owner before dispatching there.
- A member behind main is merged by its worker at the start of the work (project rule), not by the coordinator.
- Ship order follows dependencies: a shared change ships before its consumers; consumers in different apps may ship one after another in any order.
- A fresh worker per change keeps context small (common protocol §13); continue the same worker only within one change.
- If two items would edit the same file outside their members' `owns`, stop and ask the owner who owns it.

## 11. Evidence & Assumption Rules
Common protocol §6 applies, plus:

- The board and the owner reports come from `aipdk board`, the workers' report blocks and git; never from memory. A worker's claim of tests or deploys stands only with the evidence lines it returns.

## 12. Output Contract
Common protocol §7 applies, plus:

The plan table (step 5); dependencies recorded in the changes' `STATUS.md`; the owner question rounds; a board summary after each round; at session end, a coordinator entry in the project handoff (members, active changes, what waits on what, workers still running).

## 13. Quality Checklist
Common protocol §8 applies, plus:

- [ ] Every work item belongs to exactly one member and one change.
- [ ] Every dependency is recorded and respected in dispatch and ship order.
- [ ] No two workers ran in one worktree, no two tested against one port (`testing` step 5), and no two ships overlapped.
- [ ] Every owner decision was asked, answered and relayed to the right worker.

## 14. Quality / Fatal Gates
Common protocol §9 applies, plus:

- **FATAL:** dispatching a consumer before its dependency shipped, two concurrent ships, or a ship the owner did not order for that member.
- **QUALITY:** the plan table (step 5) when it starts more than one worker or adds a dependency.
- **FATAL:** acting (dispatch, relay, merge, deploy) after `aipdk coordinator check` said RETIRE, or without having taken over with `aipdk coordinator start` (in the field, two coordinator sessions open at once both shipped to main within minutes).
- **QUALITY:** owner questions or gates that are named in a report but not asked (anti-pattern seen in the field: a resumed session listed "Q1–Q5 and G1/G2 are open" for two apps; the owner never saw the questions).
- **FATAL:** a ship or deploy under a standing order that is not written in the handoff (anti-pattern seen in the field: a deploy log cited "the owner's standing order for migration modules" that existed nowhere).
- **QUALITY:** a gate whose decision needs a page (prototype, screenshots, SQL) asked without that page as a clickable link in the message text (in the field the owner could not open the screenshot link inside the question tool).
- **QUALITY:** an order between items with no named dependency (anti-pattern: making independent members wait for a "first" one without telling the owner the cost).

All gates of each member's changes stay with that change; the coordinator only carries them to the owner.

## 15. Failure & Escalation Rules
Common protocol §10 applies, plus:

- A worker fails or stops without a report → read the change's `STATUS.md` and git state, tell the owner where it stopped, and start a new worker only after saying so.
- A merge conflict or failed check during a ship → the worker aborts per project rules; the coordinator pauses all ships and asks the owner.

## 16. Dependencies
Common protocol §11 applies, plus:

`deliver` (run by every worker), `05_RULES/SPEC-CHANGE-CONTRACT.md` §14, `04_TEMPLATES/WORKER-BRIEF.md`, `04_TEMPLATES/aipdk-workspace.json`, `09_TOOLS/aipdk.mjs board`.

## 17. Next-Skill Routing
Common protocol §11 applies, plus:

Each work item → a worker running `deliver` in its member's worktree. Cross-member design questions → `architecture-design` (shared contract) or `ux-design` system mode (shared design system) as the first, shared change.

## 18. Minimal Execution Example
**Input:** owner: "Add a 'share with partner' button to Trip and Movie; it should use a shared component."
**Execution:** board: shared clean, trip clean, movie 3 behind main. Split: shared → `share-button` (new component in the UI package); trip → `use-share-button` (depends on `shared/share-button`); movie → same. Plan table shown; owner says go. One worker starts (shared); trip and movie wait. Shared worker returns `NEEDS-OWNER`: approve the component prototype (QUALITY). Owner approves; relayed; worker finishes and reports ready to ship. Owner: «تمومش کن و بفرست shared». Shared ships alone; board shows `share-button` archived; two workers start in parallel for trip and movie, each merging main first.
**Result:** owner report: "Shared button is live. Trip and Movie are now being changed in parallel; nothing is waiting on you."
