---
name: change-proposal
description: "AIPDK SPECIFY skill. Turn a requested change into one on-disk work unit, `delivery/changes/<id>/`, that states why the change exists, exactly which behavior changes (as spec deltas), which risks it touches, and what state it is in — and clarify it with the owner until nothing an implementer would have to guess remains. Use when: Any feature, bug fix, behavior change, or behavior-preserving refactor in a codebase that uses a delivery root."
---

## Claude Layer Runtime
AIPDK v0.7.0. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs`.

# Skill: change-proposal

**Family:** SPECIFY  
**Status:** Agent-Executable v0.7.0 (new; pending field audit; includes former `clarify`)  
**Source of truth:** `02_SKILLS/SPECIFY/change-proposal/SKILL.md`

## 1. Purpose
Turn a requested change into one on-disk work unit, `delivery/changes/<id>/`, that states why the change exists, exactly which behavior changes (as spec deltas), which risks it touches, and what state it is in — and clarify it with the owner until nothing an implementer would have to guess remains. Every implementation in the Kit happens inside such a unit.

## 2. When to Use
- Any feature, bug fix, behavior change, or behavior-preserving refactor in a codebase that uses a delivery root.
- Mid-implementation, when a task reveals an ambiguity: move the change back to `proposed` and run the clarify step (9b) only.
- As the per-slice step of `idea-to-product` / `feature-to-production`: each thin slice from `backlog` or `implementation-planning` becomes one change.

## 3. When NOT to Use
- Typo/formatting-only edits, dependency bumps with no behavior impact, and docs-only edits: record them in the commit message instead (owner may override).
- Exploratory spikes that will be thrown away: time-box them, then propose.

## 4. Required Inputs
The request (issue, roadmap item, owner message), CONTEXT/DECISIONS/HANDOFF, base specs of touched capabilities (or the decision to run `spec-baseline`), and the owning delivery root.

## 5. Missing-Input Protocol
Before execution, classify missing information as:
- **BLOCKING:** execution would be unsafe, invalid, or would cross a Fatal Gate. Stop and ask the human owner.
- **MATERIAL:** it can change scope, architecture, evaluation, or output quality. Ask if it cannot be resolved from authoritative project evidence.
- **NON-BLOCKING:** proceed with an explicitly labeled assumption and record it in the output.

Never silently convert missing information into fact. Ambiguities are resolved in the clarify step (9b) with the owner — never by guessing.

## 6. Preconditions
- Load the active project `CONTEXT.md`, applicable `DECISIONS.md`, and current `HANDOFF.md`.
- Create/update task tracking before executing the skill.
- `aipdk list` shows no active change with overlapping scope; if one exists, extend it or ask the owner.
- Every capability the change modifies has a base spec, **or** the change only ADDs a new capability, **or** the proposal declares `Spec impact: none`. Otherwise run `spec-baseline` first for that capability only.

## 7. Roles / Persona
Primary: Product Manager (why/scope) and Business Analyst (clarify step). Reviewer: Business Analyst (requirement wording), Solution Architect (impact, risk class), QA Engineer (is each scenario testable?); Security Reviewer when auth, personal data, secrets, retention or production data are touched.

## 8. Tools / Capabilities
`node <kit>/09_TOOLS/aipdk.mjs new|validate|list`; repository read/search. Git branch creation follows project rules (e.g. project-prefixed branches).

## 9. Step-by-Step Execution Protocol
1. **Name it.** Choose a verb-first kebab id (`add-…`, `fix-…`, `migrate-…`, `remove-…`). Scaffold: `aipdk new <id> --workflow <workflow> --capability <cap>[,<cap>]`.
2. **Why.** Write the problem with evidence (issue link, bug reproduction, roadmap item). No evidence → label ASSUMPTION.
3. **What changes / non-goals.** One bullet per behavior change; mark **BREAKING**. Non-goals list what a reader might assume but is excluded.
4. **Impact scan.** From code search, fill Impact: capabilities, modules, data/migrations, APIs/contracts (including consumers in other apps/packages), security/privacy, rollback. Unknown impact is written as UNKNOWN, not omitted.
5. **Deltas.** For each capability, write `specs/<cap>/spec.md` in contract §4 syntax: ADDED for new rules (next free ID), MODIFIED as full replacement blocks, REMOVED with reason, RENAMED for title-only changes. Behavior-preserving work: `Spec impact: none — <reason>` and no delta.
6. **Risk class & gates.** low / medium / high with one-line reason. Write `gates.md`: always the QUALITY approval gate; add a FATAL gate for each of: production data write/migration, auth or permission boundary, personal/sensitive data exposure, licensing/copyright, irreversible or externally visible action. High risk → create `design.md` (options, decision, migration, rollback).
7. **Collect ambiguities** you noticed into `clarifications.md` as `[open]` items.
8. **Validate:** `aipdk validate <id>` must pass. Update `STATUS.md` (Risk, Owner, Branch, `Next`).

**9b. Clarify step** (details: `references/clarify.md`) — run unless there is no open item and risk is low (state that explicitly):
1. Scan every delta against the taxonomy: actors and permissions; data (limits, defaults, retention); states and transitions (twice, concurrent, out of order); errors and failures; boundaries (empty, max, time zones/calendars, locale/RTL); compatibility; scope edges.
2. Self-resolve from code, specs, DECISIONS and CONTEXT first; cite the source and fix the delta.
3. Classify what remains BLOCKING / MATERIAL / NON-BLOCKING; ask at most 5 questions per round, BLOCKING first, each with 2–4 options and a recommended default, in the owner's language.
4. Record in `clarifications.md` (contract §6); apply every answer to requirement text and scenarios immediately; add gates an answer reveals.
5. Repeat until no BLOCKING item is open; STATUS → `clarified`; `Next:` owner approval.

## 10. Decision Rules
- One change = one coherent, independently shippable behavior shift. If the what-changes list has unrelated bullets, split into multiple changes.
- A change that alters a shared contract (package, API used by another app) must list the consumer and add a QUALITY gate for its owner.
- Never MODIFY a requirement to match new code "because the code does it now"; state the behavior change explicitly in the proposal.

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
A change folder conforming to `05_RULES/SPEC-CHANGE-CONTRACT.md`: `STATUS.md` (stage `proposed`), `proposal.md`, deltas (or `Spec impact: none`), `clarifications.md`, `gates.md`, optional `design.md`; `aipdk validate <id>` passing; a 3–5 line summary for the owner.

Every output must also include, when applicable:
- status/version;
- inputs/evidence used;
- assumptions and unresolved questions;
- decisions/gate status;
- risks;
- recommended next skill.

## 13. Quality Checklist
Before completion, verify:
- [ ] Why has evidence or is labelled ASSUMPTION.
- [ ] Every what-changes bullet maps to a delta requirement (or Spec impact: none is justified).
- [ ] Every MODIFIED/REMOVED id exists in the base spec.
- [ ] FATAL categories were checked one by one.
- [ ] No overlapping active change.
- [ ] `aipdk validate <id>` passes.
- [ ] Next action is unambiguous.

## 14. Quality / Fatal Gates
QUALITY: owner approval of proposal + deltas before `approved`. FATAL: as enumerated in step 6; they must be resolved or accepted before `approved`.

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
Upstream: `spec-baseline` (when a modified capability has no spec); optionally `requirements` / `backlog` for the slice. Reference: `references/clarify.md` (former `clarify` skill: taxonomy, question rules, worked example). Contract: `05_RULES/SPEC-CHANGE-CONTRACT.md`. Tool: `09_TOOLS/aipdk.mjs`.

## 17. Next-Skill Routing
Owner approval → `ux-design` if a user-facing flow changes → `implementation-planning` → `coding` ↔ `code-review` → `testing` → (`security-review` if a FATAL security gate exists) → `release` (decision, deploy, archive).

Do not invoke optional complexity automatically. Route to the smallest next skill that resolves the demonstrated need.

## 18. Minimal Execution Example
**Input:** "Deleting `/api/trips/1/Foo` must not delete trip 1." Base spec `trips` exists with REQ-TRIP-004.
**Execution:** `aipdk new fix-trip-delete-path --workflow bug-to-fix --capability trips`; Why cites the reproduction; delta MODIFIES REQ-TRIP-004 adding "only the exact path `/api/trips/:id`" and a scenario for the extra segment → 404; risk medium (deletes production data); gates: G1 QUALITY approval, G2 FATAL "a wrong path deletes a production trip — resolved when regression test proves 404"; no open clarifications; validate passes.
**Result:** change at `proposed`, `Next: owner approval (no open clarifications)`.
