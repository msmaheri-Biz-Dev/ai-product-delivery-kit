---
name: spec-baseline
description: "AIPDK SPECIFY skill. Capture the *current, observed* behavior of one capability of an existing system as a spec under `delivery/specs/<capability>/spec.md`, so later changes can be expressed as deltas against verified behavior instead of against memory. Use when: A change will touch a capability that has no spec yet (brownfield adoption)."
---

## Claude Layer Runtime
AIPDK v0.7.0. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs`.

# Skill: spec-baseline

**Family:** SPECIFY  
**Status:** Agent-Executable v0.6.0 (new; pending field audit)  
**Source of truth:** `02_SKILLS/SPECIFY/spec-baseline/SKILL.md`

## 1. Purpose
Capture the *current, observed* behavior of one capability of an existing system as a spec under `delivery/specs/<capability>/spec.md`, so later changes can be expressed as deltas against verified behavior instead of against memory.

## 2. When to Use
- A change will touch a capability that has no spec yet (brownfield adoption).
- A refactor/migration must preserve behavior and needs an explicit baseline to check against.
- An existing spec is known to be stale and the owner asks for it to be re-baselined.

## 3. When NOT to Use
- Do not baseline the whole system up front; baseline only capabilities a planned change touches.
- Do not use it to design new behavior (that is `change-proposal`).
- Do not use it when the code is not accessible; a spec written from recollection is not a baseline.

## 4. Required Inputs
Capability name and boundary (entry points, modules, data tables); repository access; existing tests; relevant DECISIONS/ADRs; optionally production observations the owner provides.

## 5. Missing-Input Protocol
Before execution, classify missing information as:
- **BLOCKING:** execution would be unsafe, invalid, or would cross a Fatal Gate. Stop and ask the human owner.
- **MATERIAL:** it can change scope, architecture, evaluation, or output quality. Ask if it cannot be resolved from authoritative project evidence.
- **NON-BLOCKING:** proceed with an explicitly labeled assumption and record it in the output.

Never silently convert missing information into fact. Specific to this skill: an unclear capability boundary is MATERIAL; no code access is BLOCKING.

## 6. Preconditions
- Load the active project `CONTEXT.md`, applicable `DECISIONS.md`, and current `HANDOFF.md`.
- Create/update task tracking before executing the skill.
- Locate the owning delivery root (`05_RULES/SPEC-CHANGE-CONTRACT.md` §2); run `aipdk init` if it does not exist.
- Confirm no spec for this capability exists, or that re-baselining was requested.

## 7. Roles / Persona
Primary: Business Analyst (behavior as observable contract). Supporting: Software Engineer (reading code/tests), QA Engineer (scenario completeness). Persona controls perspective; this Skill controls method.

## 8. Tools / Capabilities
Read-only repository access (search, read), test runner (read-only execution of existing tests is allowed), `aipdk` CLI. Never write to production systems to "observe" behavior.

## 9. Step-by-Step Execution Protocol
1. **Bound the capability.** List entry points (routes, commands, jobs, UI screens), the modules implementing them, and the data they own. Write the boundary into `## Scope`. Anything outside is a neighbouring capability — name it, don't spec it.
2. **Choose a code.** Pick an upper-case `Code:` (e.g. `TRIP`) unique across `delivery/specs/`.
3. **Harvest behavior from tests first.** Each existing test that asserts behavior yields a candidate requirement + scenario. Record `Source: FACT — <test name/file>`.
4. **Harvest from code second.** For each entry point, read: authorization checks, validation, success result, error results (status codes/messages), side effects (writes, emails, jobs), and ordering/limits. Each distinct rule → a requirement. Record `Source: FACT — <file:line>`.
5. **Mark what is not proven.** Behavior you reason about but cannot point to (e.g. "probably idempotent") is `INFERRED` with a reason. Behavior that looks like a bug is recorded as-is with `Note: suspected defect` — a baseline describes what *is*, not what *should be*.
6. **Write requirements** in contract syntax (§3): one rule per requirement, `SHALL/MUST`, at least one `WHEN/THEN` scenario, including one error/denial scenario for every guarded operation.
7. **Coverage check.** Every entry point from step 1 appears in ≥1 requirement; every requirement has ≥1 scenario; list untested FACT requirements under `## Coverage gaps` (they are candidates for characterization tests).
8. **Validate** with `node <kit>/09_TOOLS/aipdk.mjs validate --specs`; fix every error.
9. **Review with owner** (QUALITY gate): present the suspected defects and INFERRED items explicitly; the owner decides which become changes.

## 10. Decision Rules
- A baseline never "fixes" behavior. Desired changes go to `change-proposal`.
- If test and code disagree, the code's observed behavior is the baseline; record the failing/obsolete test under `## Coverage gaps`.
- Split a capability when its spec exceeds ~25 requirements or has two unrelated data owners.

Cross-cutting rules:
- Separate **FACT / EVIDENCE / ASSUMPTION / DECISION / UNKNOWN**.
- Prefer authoritative, current evidence over recollection or convention.
- Do not optimize a local metric by violating an approved constraint or Fatal Gate.
- When alternatives are materially different, make the trade-off explicit rather than hiding it in implementation.

## 11. Evidence & Assumption Rules
- Every consequential claim must be traceable to project evidence, source material, measurement, or an explicit assumption.
- Conflicting evidence remains visible until resolved.
- Inferred/generated metadata or conclusions must be labeled as inferred.
- If freshness matters, record source/version/date. Record the commit hash the baseline was taken from in the spec header (`Baseline: <commit>`).
- Never fabricate test results, user research, metrics, approvals, citations, or tool execution.

## 12. Output Contract
`delivery/specs/<capability>/spec.md` conforming to `05_RULES/SPEC-CHANGE-CONTRACT.md` §3, with `## Scope`, `Baseline:` commit, requirements, and `## Coverage gaps`; plus a short report: entry points covered, FACT/INFERRED counts, suspected defects.

Every output must also include, when applicable:
- status/version;
- inputs/evidence used;
- assumptions and unresolved questions;
- decisions/gate status;
- risks;
- recommended next skill.

## 13. Quality Checklist
Before completion, verify:
- [ ] Every entry point in scope maps to ≥1 requirement.
- [ ] No INFERRED behavior is labelled FACT.
- [ ] Every guarded operation has a denial scenario.
- [ ] `aipdk validate --specs` passes.
- [ ] Suspected defects are listed, not silently corrected.
- [ ] Next action is unambiguous.

## 14. Quality / Fatal Gates
QUALITY: owner review of the baseline before the first change delta is written against it. FATAL: none by default; becomes FATAL if baselining would require reading production personal data — stop and ask.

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
Upstream: `project-bootstrap` (context exists). Contract: `05_RULES/SPEC-CHANGE-CONTRACT.md`. Tool: `09_TOOLS/aipdk.mjs`.

## 17. Next-Skill Routing
`change-proposal` (the change that motivated the baseline); `testing` when coverage gaps must be closed with characterization tests before a behavior-preserving refactor.

Do not invoke optional complexity automatically. Route to the smallest next skill that resolves the demonstrated need.

## 18. Minimal Execution Example
**Input:** "Migrate trip queries to the new ORM without changing behavior." No `delivery/specs/trips/`.
**Execution:** bound = `/api/trips/*` routes + `src/routes/trips.js` + tables `trips`, `votes`; code `TRIP`; harvest 14 requirements from 31 tests and route code; 2 INFERRED (ordering of list results); 1 suspected defect (DELETE on `/api/trips/1/Foo`); `aipdk validate --specs` passes; owner reviews.
**Result:** `delivery/specs/trips/spec.md` at baseline commit `abc123`; route to `change-proposal` for `migrate-trips-orm` with `Spec impact: none`, and to `testing` for the 3 FACT requirements without tests.
