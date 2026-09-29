---
name: handoff
description: "AIPDK DELIVERY skill. Transfer current project state so another human/agent can continue without reconstructing hidden context. Use when: At session/stage/team transitions."
---

## Claude Layer Runtime
AIPDK v0.6.0. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs`.

# Skill: handoff

**Family:** DELIVERY  
**Status:** Agent-Executable v0.6.0 (deep audit: delivery completion)  
**Source of truth:** `02_SKILLS/DELIVERY/handoff/SKILL.md`

## 1. Purpose
Transfer current project state so another human/agent can continue without reconstructing hidden context.

## 2. When to Use
At session/stage/team transitions.

## 3. When NOT to Use
Do not use handoff as a dump of conversation history.

## 4. Required Inputs
Current context, decisions, artifacts, tasks, blockers, risks, latest evidence.

## 5. Missing-Input Protocol
Before execution, classify missing information as:
- **BLOCKING:** execution would be unsafe, invalid, or would cross a Fatal Gate. Stop and ask the human owner.
- **MATERIAL:** it can change scope, architecture, evaluation, or output quality. Ask if it cannot be resolved from authoritative project evidence.
- **NON-BLOCKING:** proceed with an explicitly labeled assumption and record it in the output.

Never silently convert missing information into fact.

## 6. Preconditions
- Load the active project `CONTEXT.md`, applicable `DECISIONS.md`, and current `HANDOFF.md`.
- Create/update task tracking before executing the skill.
- Read upstream artifacts referenced by this skill.
- Check for unresolved Fatal Gates relevant to the work.
- Preserve existing approved decisions unless new evidence requires an explicit decision change.

## 7. Roles / Persona
Primary persona is selected from `01_PERSONAS` according to the family and task. Add specialist personas only when they materially change the analysis. Persona controls perspective; this Skill controls method.

## 8. Tools / Capabilities
Use only tools required to obtain authoritative evidence or perform the declared work. Tool availability is environment-specific. Never claim a connector, repository, source, test, or deployment was accessed unless it actually was.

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

Cross-cutting rules:
- Separate **FACT / EVIDENCE / ASSUMPTION / DECISION / UNKNOWN**.
- Prefer authoritative, current evidence over recollection or convention.
- Do not optimize a local metric by violating an approved constraint or Fatal Gate.
- When alternatives are materially different, make the trade-off explicit rather than hiding it in implementation.

## 11. Evidence & Assumption Rules
- Every consequential claim must be traceable to project evidence, source material, measurement, or an explicit assumption.
- Conflicting evidence remains visible until resolved.
- Inferred/generated metadata or conclusions must be labeled as inferred.
- If freshness matters, record source/version/date.
- Never fabricate test results, user research, metrics, approvals, citations, or tool execution.

## 12. Output Contract
HANDOFF.md.

Every output must also include, when applicable:
- status/version;
- inputs/evidence used;
- assumptions and unresolved questions;
- decisions/gate status;
- risks;
- recommended next skill.

## 13. Quality Checklist
A new agent can identify current state, blockers, decisions, files, and next action without prior chat.

Before completion, verify:
- [ ] Required inputs were used or missing inputs were explicitly handled.
- [ ] Output is traceable to evidence and approved decisions.
- [ ] No unresolved contradiction is hidden.
- [ ] Fatal/Quality Gate classification is respected.
- [ ] Next action is unambiguous.

## 14. Quality / Fatal Gates
No gate; unresolved gate status must be prominently preserved.

**FATAL protocol:** stop; state the specific risk; require explicit second confirmation naming the accepted risk; record reason and decision-maker in `DECISIONS.md` before proceeding.  
**QUALITY protocol:** state the trade-off; accept simple approval/revision/rejection; record one decision line.

A gate's severity cannot be downgraded without updating the owning ADR first.

## 15. Failure & Escalation Rules
Stop or escalate when:
- a required authoritative source is unavailable and guessing would materially affect the result;
- evidence contradicts an approved decision;
- the requested action would bypass a Fatal Gate;
- tool output is incomplete/unverifiable for a consequential claim;
- the skill discovers that an upstream artifact is invalid.

When failing, return: **what failed → evidence → impact → safest next action**.

## 16. Dependencies
Dependencies are defined by the owning workflow and `SKILL-MAP.md`. Upstream approved artifacts remain authoritative unless explicitly superseded.

## 17. Next-Skill Routing
Next workflow skill.

Do not invoke optional complexity automatically. Route to the smallest next skill that resolves the demonstrated need.

## 18. Minimal Execution Example
**Input:** a valid project request plus its authoritative upstream artifacts.  
**Execution:** follow Sections 5–15 in order; do not skip gates.  
**Result:** produce the declared artifact, quality-check it, record decisions, then route using Section 17.
## 19. Agent Execution Addendum — Delivery Completion (v0.6.0)

### Primary / Reviewer Personas
- **Primary:** the agent/persona ending the session
- **Reviewer:** a cold reader — the handoff must pass the cold-start test below.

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
