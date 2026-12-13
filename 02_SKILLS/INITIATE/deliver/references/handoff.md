# handoff — method reference for `deliver`

> Former standalone skill (v0.6.0 status: Agent-Executable v0.6.0 (deep audit: delivery completion)). Kept verbatim except for boilerplate now stated once in `deliver/SKILL.md`. Load this file only when `deliver` routes to this step. Skill names in routing lines below refer to the v0.7.0 skill that now contains that step (see SKILL-MAP.md).

## 1. Purpose
Transfer current project state so another human/agent can continue without reconstructing hidden context.

## 2. When to Use
At session/stage/team transitions.

## 3. When NOT to Use
Do not use handoff as a dump of conversation history.

## 4. Required Inputs
Current context, decisions, artifacts, tasks, blockers, risks, latest evidence.

## 9. Step-by-Step Execution Protocol
1. State objective and current stage/status.
2. List completed work with authoritative artifact paths/versions.
3. List active decisions and constraints, especially unresolved Fatal Gates.
4. List remaining tasks in dependency order with owner/status.
5. Capture blockers, open questions, risks, and what must not be assumed.
6. Provide exact next recommended action and required inputs.
7. Check that references resolve and remove stale/duplicated notes.

## 10. Decision Rules
Handoff summarizes authoritative state; it does not create new decisions.

## 12. Output Contract
HANDOFF.md.

## 13. Quality Checklist
A new agent can identify current state, blockers, decisions, files, and next action without prior chat.

## 14. Quality / Fatal Gates
No gate; unresolved gate status must be prominently preserved.

## 17. Next-Skill Routing
Next workflow skill.

## 19. Agent Execution Addendum — Delivery Completion (v0.6.0)

### Primary / Reviewer Personas
- **Primary:** the persona of the skill that ended the session
- **Reviewer:** none; the handoff must instead pass the cold-start test below.

### Handoff Loop
1. **Derive state, don't recall it:** run `aipdk list` (per delivery root), `git status` / current branch, and read each active change's `STATUS.md`. Uncommitted work is stated explicitly.
2. Write only the **delta since the last handoff**; stable facts stay in their homes and are linked (see the documentation skill's source-of-truth map).
3. Put blocking items first: open FATAL gates, questions waiting for the owner, anything unsafe to assume.
4. Give one exact next action per active change (command or skill + input), matching its `STATUS.md` `Next:`.
5. **Cold-start test:** could a new agent, reading only this handoff plus linked files, perform the next action without asking? If not, add what is missing.
6. Prune: remove resolved items and superseded notes from earlier handoffs rather than letting the file grow indefinitely.

### Mandatory Output Schema
```markdown

## Handoff — <date> <session / agent>
- Waiting on owner: <gate / question — or "nothing">
- Active changes: <id — stage — next action>   (from aipdk list)
- Repository state: <branch, uncommitted?, pushed?, deployed?>
- Done this session: <change ids / artifacts, with paths>
- Last full test run: <commit, result, minutes; or "not run"> — the next session does not repeat it while the code is the same
- Do not assume: <traps, partial work, flaky checks>
```
Written into the project's handoff file (as mapped by `project-bootstrap`), newest entry at the top.

### Exit Criteria
Done when the cold-start test passes, every active change appears with a next action matching its STATUS, owner-blocking items are first, and repository state (commit/push/deploy) is stated factually.

### Anti-patterns
- A narrative diary of the session instead of state.
- "Almost done" without saying what remains or whether it is committed.
- Duplicating the roadmap or specs into the handoff.

### Worked Example
```markdown

## Handoff — 2026-09-30 trip agent
- Waiting on owner: G2 FATAL on migrate-trips-orm — approve applying 0011 to production (restore point to be taken first)
- Active changes: migrate-trips-orm — approved — implementation-planning; add-sharing — proposed — clarify (Q1 BLOCKING open)
- Repository state: branch trip/orm-migration, 3 commits, pushed, not deployed
- Done this session: spec-baseline for trips (delivery/specs/trips/spec.md, 14 reqs)
- Do not assume: list ordering in REQ-TRIP-001 is INFERRED, not tested
```
