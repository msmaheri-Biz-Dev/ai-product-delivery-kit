---
name: clarify
description: "AIPDK SPEC skill. Find the ambiguities in a proposed change that would force an implementer to guess, ask the owner the smallest set of high-value questions, and record answers so the proposal and spec deltas become unambiguous before approval. Use when: After `change-proposal` drafts a proposal and deltas (stage `proposed`), before approval."
---

## Claude Layer Runtime
AIPDK v0.6.0. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs`.

# Skill: clarify

**Family:** SPEC  
**Status:** Agent-Executable v0.6.0 (new; pending field audit)  
**Source of truth:** `02_SKILLS/SPEC/clarify/SKILL.md`

## 1. Purpose
Find the ambiguities in a proposed change that would force an implementer to guess, ask the owner the smallest set of high-value questions, and record answers so the proposal and spec deltas become unambiguous before approval.

## 2. When to Use
- After `change-proposal` drafts a proposal and deltas (stage `proposed`), before approval.
- When an implementer hits a question mid-change: move the change back to `proposed`, log the reason, and run this skill.

## 3. When NOT to Use
- Not a substitute for product discovery on an unframed idea (use `problem-framing`).
- Do not ask questions the codebase, specs, DECISIONS or CONTEXT already answer — look first.

## 4. Required Inputs
The change folder (`proposal.md`, `specs/` deltas, `gates.md`), base specs of affected capabilities, CONTEXT/DECISIONS, and access to the human owner.

## 5. Missing-Input Protocol
Before execution, classify missing information as:
- **BLOCKING:** execution would be unsafe, invalid, or would cross a Fatal Gate. Stop and ask the human owner.
- **MATERIAL:** it can change scope, architecture, evaluation, or output quality. Ask if it cannot be resolved from authoritative project evidence.
- **NON-BLOCKING:** proceed with an explicitly labeled assumption and record it in the output.

Never silently convert missing information into fact. This skill applies the same three classes to every ambiguity it finds.

## 6. Preconditions
- Load the active project `CONTEXT.md`, applicable `DECISIONS.md`, and current `HANDOFF.md`.
- Create/update task tracking before executing the skill.
- `STATUS.md` stage is `proposed`.
- `aipdk validate <id>` has no structural errors (fix structure before semantics).

## 7. Roles / Persona
Primary: Business Analyst. Reviewer: QA Engineer (is each scenario testable?). Add Security Reviewer when a question touches auth, data exposure or retention.

## 8. Tools / Capabilities
Repository read/search; `aipdk` CLI; the conversation with the owner (the only valid source of answers for BLOCKING/MATERIAL items).

## 9. Step-by-Step Execution Protocol
1. **Scan the proposal and every delta** against this taxonomy, noting each gap:
   - actors & permissions (who may do it; who may not);
   - data (fields, formats, limits, defaults, retention, deletion);
   - states & transitions (what happens twice, concurrently, out of order);
   - errors & failures (invalid input, missing dependency, external service down);
   - boundaries (empty, max, time zones/calendars, locale/RTL, units);
   - compatibility (existing data, old clients, other apps sharing a contract);
   - non-functional (performance, cost, observability) only where the proposal implies them;
   - scope edges (things a reader could reasonably assume are included).
2. **Self-resolve first.** For each gap search code, base specs, DECISIONS, CONTEXT. If evidence answers it, fix the delta and cite the source; do not ask.
3. **Classify the rest** BLOCKING / MATERIAL / NON-BLOCKING (definition in §5).
4. **Ask** at most 5 questions per round, BLOCKING first. Each question: one sentence, why it matters (one clause), and 2–4 concrete options with a recommended default. Ask in the owner's language.
5. **Record** each item in `clarifications.md` using contract §6. NON-BLOCKING items get an explicit `Assumption:` instead of a question.
6. **Apply answers**: update the affected requirement text and scenarios in the delta immediately; add a scenario for each answered edge case; add FATAL/QUALITY gates to `gates.md` if an answer reveals one.
7. **Repeat** until no BLOCKING item is open and remaining MATERIAL items are either answered or explicitly deferred by the owner (recorded as a decision).
8. Set `STATUS.md` → `Stage: clarified`, log the round count, `Next:` owner approval.

## 10. Decision Rules
- A question whose every answer leads to the same implementation is not worth asking — drop it.
- Never answer a BLOCKING/MATERIAL question on the owner's behalf, even with a "sensible default"; offer the default as a recommendation instead.
- If answers contradict an approved decision, stop and route to `decision-management`.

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
- Never fabricate test results, user research, metrics, approvals, citations, or tool execution. Record who answered and when.

## 12. Output Contract
Updated `clarifications.md`, updated deltas/scenarios, updated `gates.md` if needed, `STATUS.md` at `clarified`, and a short summary: questions asked/self-resolved/assumed, remaining deferred items.

Every output must also include, when applicable:
- status/version;
- inputs/evidence used;
- assumptions and unresolved questions;
- decisions/gate status;
- risks;
- recommended next skill.

## 13. Quality Checklist
Before completion, verify:
- [ ] Every taxonomy category was scanned for every delta.
- [ ] No BLOCKING item is `open`.
- [ ] Every answer is reflected in requirement text or a scenario.
- [ ] No question was asked that evidence already answered.
- [ ] `aipdk validate <id>` passes.
- [ ] Next action is unambiguous.

## 14. Quality / Fatal Gates
Entering `clarified` with an open BLOCKING item is a FATAL violation of the contract. Deferring a MATERIAL item is a QUALITY decision by the owner.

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
Upstream: `change-proposal`. Contract: `05_RULES/SPEC-CHANGE-CONTRACT.md` §6–7.

## 17. Next-Skill Routing
Owner approval (QUALITY gate) → `implementation-planning` (writes `tasks.md` + `context.md`). If answers change architecture → `architecture-design` / `decision-management` first.

Do not invoke optional complexity automatically. Route to the smallest next skill that resolves the demonstrated need.

## 18. Minimal Execution Example
**Input:** change `add-trip-sharing` with REQ-TRIP-010 "The system SHALL let a member share a trip link."
**Execution:** scan finds 6 gaps; code shows links already expire after 7 days (self-resolved, cited); asks 3 questions: can a viewer vote? (BLOCKING), can the owner revoke a link? (MATERIAL), should the page render for signed-out users in RTL? (NON-BLOCKING → assumption: yes, uses existing theme). Owner answers; two scenarios added; a FATAL gate added for exposing trip data to signed-out users.
**Result:** `clarifications.md` with 4 entries, deltas updated, STATUS `clarified`, next: owner approval of proposal + G2 FATAL resolution.
