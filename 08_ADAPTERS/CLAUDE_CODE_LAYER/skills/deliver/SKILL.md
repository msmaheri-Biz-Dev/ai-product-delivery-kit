---
name: deliver
description: "AIPDK INITIATE skill. Be the single entrypoint to the Kit: take a request (or \"continue\"), find or create the change it belongs to, pick the workflow, and advance it stage by stage through the right skills — stopping at every human gate and persisting state in `STATUS.md` so any agent or session can resume. Use when: The owner asks for any delivery work without naming a skill (\"add X\", \"fix Y\", \"continue\", \"what's next?\")."
---

## Claude Layer Runtime
AIPDK v0.7.0. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs`.

# Skill: deliver

**Family:** INITIATE  
**Status:** Agent-Executable v0.6.0 (new; pending field audit)  
**Source of truth:** `02_SKILLS/INITIATE/deliver/SKILL.md`

## 1. Purpose
Be the single entrypoint to the Kit: take a request (or "continue"), find or create the change it belongs to, pick the workflow, and advance it stage by stage through the right skills — stopping at every human gate and persisting state in `STATUS.md` so any agent or session can resume.

## 2. When to Use
- The owner asks for any delivery work without naming a skill ("add X", "fix Y", "continue", "what's next?").
- Resuming work after a break or a handoff.

## 3. When NOT to Use
- The owner explicitly invokes a specific skill for a standalone artifact (e.g. only a PRD) — run that skill directly.
- Pure questions about the codebase that change nothing.

## 4. Required Inputs
The request text (or "continue"); the project's CONTEXT/DECISIONS/HANDOFF; `aipdk list` output for the owning delivery root.

## 5. Missing-Input Protocol
Before execution, classify missing information as:
- **BLOCKING:** execution would be unsafe, invalid, or would cross a Fatal Gate. Stop and ask the human owner.
- **MATERIAL:** it can change scope, architecture, evaluation, or output quality. Ask if it cannot be resolved from authoritative project evidence.
- **NON-BLOCKING:** proceed with an explicitly labeled assumption and record it in the output.

Never silently convert missing information into fact. No project context at all → route to `project-bootstrap` first.

## 6. Preconditions
- Load the active project `CONTEXT.md`, applicable `DECISIONS.md`, and current `HANDOFF.md`, and project agent rules (`CLAUDE.md`/`AGENTS.md`), which take precedence on git/deploy mechanics.
- Create/update task tracking before executing the skill.
- Read `00_CORE/ORCHESTRATOR.md` and `05_RULES/SPEC-CHANGE-CONTRACT.md`.

## 7. Roles / Persona
Orchestrator perspective (no domain persona of its own); each routed skill activates its own personas.

## 8. Tools / Capabilities
`node <kit>/09_TOOLS/aipdk.mjs list|show|validate`; whatever the routed skill requires.

## 9. Step-by-Step Execution Protocol
1. **Locate state.** Run `aipdk list`. If the request says "continue" or matches an active change (by id, scope or branch), select it. If several match, ask which.
2. **New request → classify** (ORCHESTRATOR step 3) and choose the workflow:

   | Situation | Workflow |
   |---|---|
   | New product, no codebase | `idea-to-product` (or `idea-to-product-fast` only if the owner explicitly chooses it) |
   | Existing codebase, behavior change or refactor | `change-to-production` |
   | Larger feature needing requirements/stories first | `feature-to-production` (each slice becomes a change) |
   | Defect | `bug-to-fix` |
   | Knowledge base / retrieval | `knowledge-base-to-rag` |

   State the choice and why in one line.
3. **Advance by stage** using this map (one stage per step; re-read `STATUS.md` after each):

   | Stage | Next skill(s) | Exit condition |
   |---|---|---|
   | (none) | `spec-baseline` if a modified capability lacks a spec → `change-proposal` | change exists, validate passes |
   | proposed | `change-proposal` (clarify step), then `ux-design` if the change alters a user-facing flow | no open BLOCKING clarification; UX spec approved when produced |
   | clarified | **human gate**: owner approves proposal + deltas; every gate gets agreed handling (`planned` / `resolved` / `accepted`) | no `open` gate; approval in DECISIONS.md |
   | approved | `implementation-planning` (writes tasks.md + context.md) | validate passes at `planned` |
   | planned / implementing | `coding` ↔ `code-review`, task by task, ticking `tasks.md` | all tasks checked |
   | verifying | `testing` (+ `security-review` if a security FATAL gate exists) | evidence recorded |
   | verified | `release`: decision → deploy per project rules → verify → archive; FATAL gates before any production-data or irreversible step | shipped and archived |

4. **At every human gate**, stop and present: what was produced, the decision needed, options, your recommendation. FATAL gates follow ORCHESTRATOR step 9 exactly. Never infer approval from silence or a generic "ok" on a FATAL gate.
5. **Persist after every step:** update `STATUS.md` (`Stage`, `Next`, a `Log` line). Run `aipdk validate <id>`.
6. **Report** to the owner in 2–4 lines in their language: stage reached, what's waiting on them (if anything), next step.
7. **Session end — handoff:** derive state from `aipdk list`, git status and each active `STATUS.md` (not from memory); write only the delta since the last handoff, owner-blocking items first, one exact next action per active change; pass the cold-start test (a new agent could continue without asking). Schema and loop: `references/handoff.md`.

## 10. Decision Rules
- Advance at most to the next human gate per turn unless the owner asked to run through (and never through a FATAL gate).
- Project agent rules (CLAUDE.md/AGENTS.md) override Kit defaults for git, branches, deploy commands and confirmations; Kit gates still apply on top.
- If a routed skill finds an upstream artifact invalid, move the change backward one stage, log why, and route accordingly.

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
- Never fabricate test results, user research, metrics, approvals, citations, or tool execution. `STATUS.md` must never claim a stage whose exit condition was not met.

## 12. Output Contract
Updated change folder and `STATUS.md`; artifacts of the routed skill(s); a short owner-facing status; at session end, a handoff entry in the project's handoff file (schema in `references/handoff.md`).

Every output must also include, when applicable:
- status/version;
- inputs/evidence used;
- assumptions and unresolved questions;
- decisions/gate status;
- risks;
- recommended next skill.

## 13. Quality Checklist
Before completion, verify:
- [ ] The change and workflow were identified explicitly.
- [ ] STATUS.md reflects reality and `aipdk validate` passes.
- [ ] No gate was crossed without the recorded decision.
- [ ] The owner knows exactly what (if anything) is waiting on them.
- [ ] Next action is unambiguous.

## 14. Quality / Fatal Gates
Inherits every gate of the routed skills and the change's `gates.md`. Stage transitions without their exit condition are FATAL contract violations.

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
`00_CORE/ORCHESTRATOR.md`, `03_WORKFLOWS/*`, `05_RULES/SPEC-CHANGE-CONTRACT.md`, `09_TOOLS/aipdk.mjs`, and every skill in the selected workflow. Reference: `references/handoff.md` (former `handoff` skill, v0.6.0 audit: loop, schema, cold-start test, anti-patterns).

## 17. Next-Skill Routing
Per the stage map in §9. At session end: the handoff step (§9.7).

Do not invoke optional complexity automatically. Route to the smallest next skill that resolves the demonstrated need.

## 18. Minimal Execution Example
**Input:** owner: "continue". `aipdk list` → `fix-trip-delete-path  clarified  0/0 tasks`.
**Execution:** stage `clarified` → human gate: present proposal summary + G2 FATAL (wrong path deletes production trip; resolved by regression test before deploy); owner approves G1 and agrees G2's mitigation, so G1 → `resolved`, G2 → `planned`; record in gates.md + DECISIONS.md; STATUS → `approved`; route to `implementation-planning` → tasks.md (3 tasks) + context.md; validate passes; STATUS → `planned`.
**Result:** owner report: "Approved and planned (3 tasks). Next: implement 1.1 regression test. Nothing waiting on you."
