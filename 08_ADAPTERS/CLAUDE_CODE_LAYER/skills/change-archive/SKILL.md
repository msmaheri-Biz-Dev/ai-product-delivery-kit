---
name: change-archive
description: "AIPDK SPEC skill. Close a shipped change: merge its spec deltas into `delivery/specs/` so the specs describe the new current behavior, move the change folder to `changes/archive/`, and leave a continuation-safe record. Use when: When a change's `STATUS.md` is `shipped` (or a spec-only change is approved and has nothing to deploy)."
---

## Claude Layer Runtime
AIPDK v0.6.0. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs`.

# Skill: change-archive

**Family:** SPEC  
**Status:** Agent-Executable v0.6.0 (new; pending field audit)  
**Source of truth:** `02_SKILLS/SPEC/change-archive/SKILL.md`

## 1. Purpose
Close a shipped change: merge its spec deltas into `delivery/specs/` so the specs describe the new current behavior, move the change folder to `changes/archive/`, and leave a continuation-safe record.

## 2. When to Use
When a change's `STATUS.md` is `shipped` (or a spec-only change is approved and has nothing to deploy).

## 3. When NOT to Use
- Before the behavior is actually live/merged — archiving early makes specs lie.
- For abandoned changes: set `Stage: abandoned` with a reason and move the folder with `aipdk archive <id> --abandon` (specs untouched).

## 4. Required Inputs
The change folder; base specs; verification evidence in `tasks.md`; deployment/merge confirmation.

## 5. Missing-Input Protocol
Before execution, classify missing information as:
- **BLOCKING:** execution would be unsafe, invalid, or would cross a Fatal Gate. Stop and ask the human owner.
- **MATERIAL:** it can change scope, architecture, evaluation, or output quality. Ask if it cannot be resolved from authoritative project evidence.
- **NON-BLOCKING:** proceed with an explicitly labeled assumption and record it in the output.

Never silently convert missing information into fact. Missing verification evidence is BLOCKING.

## 6. Preconditions
- Load the active project `CONTEXT.md`, applicable `DECISIONS.md`, and current `HANDOFF.md`.
- Create/update task tracking before executing the skill.
- `STATUS.md` stage is `shipped`; all tasks checked; `## Evidence` non-empty; every gate `resolved` or `accepted`.
- `aipdk validate <id>` passes.

## 7. Roles / Persona
Primary: Software Engineer. Reviewer: Business Analyst (merged spec still reads as one coherent capability).

## 8. Tools / Capabilities
`node <kit>/09_TOOLS/aipdk.mjs archive <id>` (dry run by default, `--apply` to write); repository write access for `delivery/`.

## 9. Step-by-Step Execution Protocol
1. Verify preconditions; if any fails, stop and report which.
2. **Reconcile deltas with what shipped.** Compare each delta requirement with the merged code/tests. If implementation deviated (clarified mid-flight, scope cut), update the delta *first* and log the deviation in `STATUS.md` — never archive a delta that the code does not satisfy.
3. **Dry run:** `aipdk archive <id>`. Read the plan: per capability, which IDs are added / replaced / removed / renamed, and whether a new spec is created.
4. **Apply:** `aipdk archive <id> --apply`. The CLI rewrites specs deterministically and moves the folder to `changes/archive/YYYY-MM-DD-<id>/`, setting `Stage: archived`.
5. **Validate specs:** `aipdk validate --specs`.
6. **Coherence pass:** read each touched spec top to bottom; fix wording drift (e.g. now-duplicate requirements) via a follow-up change if behavior is affected, or directly if purely editorial (log it).
7. **Record:** one line in project `HANDOFF.md` (what shipped, change id, archive path); decisions made during the change are already in `DECISIONS.md` — check.

## 10. Decision Rules
- Specs describe shipped behavior only. Partially shipped changes are split: archive the shipped part as its own change, keep the rest active.
- The CLI's merge is authoritative for structure; manual edits to `specs/` outside archive are allowed only for editorial fixes, logged in HANDOFF.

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
Updated `delivery/specs/**`, archived change folder, `STATUS.md` at `archived`, HANDOFF line, and a short report of the merge plan that was applied.

Every output must also include, when applicable:
- status/version;
- inputs/evidence used;
- assumptions and unresolved questions;
- decisions/gate status;
- risks;
- recommended next skill.

## 13. Quality Checklist
Before completion, verify:
- [ ] Deltas match shipped behavior.
- [ ] Dry-run plan reviewed before `--apply`.
- [ ] `aipdk validate --specs` passes after merge.
- [ ] HANDOFF updated.
- [ ] Next action is unambiguous.

## 14. Quality / Fatal Gates
Archiving with an open FATAL gate or without verification evidence is prohibited (FATAL). Editorial spec clean-up is a QUALITY decision.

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
Upstream: `deployment` or `release-management` (or merge confirmation for non-deployed artifacts). Contract: `05_RULES/SPEC-CHANGE-CONTRACT.md` §4–5. Tool: `09_TOOLS/aipdk.mjs`.

## 17. Next-Skill Routing
`handoff` at session end; `lessons-learned` when the change surfaced a reusable pattern; next active change from `aipdk list`.

Do not invoke optional complexity automatically. Route to the smallest next skill that resolves the demonstrated need.

## 18. Minimal Execution Example
**Input:** `fix-trip-delete-path` at `shipped`; evidence: `pnpm check` 212 passed, prod check 404 on `/api/trips/1/Foo`.
**Execution:** reconcile (matches); dry run → `trips: MODIFIED REQ-TRIP-004`; apply; `validate --specs` passes; HANDOFF line added.
**Result:** `delivery/specs/trips/spec.md` updated; folder at `changes/archive/2026-09-30-fix-trip-delete-path/`.
