---
name: coding
description: "AIPDK BUILD skill. Implement approved behavior with minimal, maintainable changes that preserve contracts and project standards. Use when: When requirements, relevant gates, and implementation intent are sufficiently clear."
---

## Claude Layer Runtime
AIPDK v0.7.0. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs`.

# Skill: coding

**Family:** BUILD  
**Status:** Agent-Executable v0.4.2  
**Source of truth:** `02_SKILLS/BUILD/coding/SKILL.md`

## 1. Purpose
Implement approved behavior with minimal, maintainable changes that preserve contracts and project standards.

## 2. When to Use
When requirements, relevant gates, and implementation intent are sufficiently clear.

## 3. When NOT to Use
Do not code through unresolved Fatal Gates or silently redesign approved architecture.

## 4. Required Inputs
Work item, acceptance criteria, architecture/ADRs, codebase context, standards, tests.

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
1. Read local project instructions and relevant code before editing. Identify affected contracts, tests, and data paths.
2. Restate implementation intent and verify no unresolved Fatal Gate blocks the change.
3. Make the smallest coherent change; reuse existing abstractions before introducing new ones.
4. Handle validation, authorization, errors, concurrency, secrets, and logging according to project rules.
5. Add/update automated tests alongside behavior; include regression case for bugs.
6. Run relevant formatter/linter/typecheck/tests and capture evidence.
7. Review diff for accidental scope, dead code, sensitive data, debug artifacts, and backward compatibility.
8. Update docs/ADRs only when behavior or decisions changed; do not create documentation churn.

## 10. Decision Rules
Do not weaken tests, security controls, or validation merely to make implementation pass. Escalate requirement/architecture conflict.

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
Code change + tests + concise implementation evidence/notes.

Every output must also include, when applicable:
- status/version;
- inputs/evidence used;
- assumptions and unresolved questions;
- decisions/gate status;
- risks;
- recommended next skill.

## 13. Quality Checklist
Acceptance criteria satisfied; tests pass; no unexplained scope; standards followed; security/data implications checked.

Before completion, verify:
- [ ] Required inputs were used or missing inputs were explicitly handled.
- [ ] Output is traceable to evidence and approved decisions.
- [ ] No unresolved contradiction is hidden.
- [ ] Fatal/Quality Gate classification is respected.
- [ ] Next action is unambiguous.

## 14. Quality / Fatal Gates
Never cross unresolved FATAL. QUALITY deviations require recorded decision if they alter approved architecture.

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
code-review; testing.

Do not invoke optional complexity automatically. Route to the smallest next skill that resolves the demonstrated need.

## 18. Minimal Execution Example
**Input:** a valid project request plus its authoritative upstream artifacts.  
**Execution:** follow Sections 5–15 in order; do not skip gates.  
**Result:** produce the declared artifact, quality-check it, record decisions, then route using Section 17.
## 19. Agent Execution Addendum — Delivery Core

### Primary / Reviewer Personas
- **Primary:** Software Engineer
- **Reviewer:** Software Engineer (independent of the author, via `code-review`); Security Reviewer for security-sensitive changes.

### Change Protocol
1. Establish baseline: inspect relevant code, tests, contracts and current behavior.
2. State exact intended change and non-goals.
3. Identify blast radius: callers, schemas, persistence, auth, jobs/events, configs, tests.
4. Implement smallest coherent change.
5. Add/update tests before declaring completion.
6. Run project-prescribed formatter/linter/typecheck/tests; never invent results.
7. Inspect final diff for accidental files, secrets, debug code, disabled controls, compatibility breaks.
8. Produce implementation evidence.

### Change Safety Rules
- Never modify generated/vendor files unless the project explicitly requires it.
- Never weaken a failing test to match incorrect behavior.
- Never log credentials/tokens/private content for debugging.
- Schema/API breaking changes require approved migration/version decision.
- Security checks belong at trusted boundaries, not only in UI/client code.

### Completion Record
```markdown
## Implementation Evidence
- Work item / requirement IDs:
- Files changed:
- Behavior changed:
- Tests added/updated:
- Commands actually run:
- Results:
- Not run / reason:
- Compatibility/migration impact:
- Security/data impact:
- Remaining risk:
```

### Exit Criteria
DONE only when acceptance behavior is implemented, relevant automated checks actually pass (or failures are explicitly reported), diff is scoped, and no unresolved blocker is hidden.

### Worked Example
For a bug allowing unauthorized status updates: first reproduce with a failing authorization test, enforce authorization at server/domain boundary, run regression tests, then report the exact commands/results. Do not fix only by hiding the UI button.

## 20. Change-Unit Addendum (v0.6.0)
Inside a change folder: read `context.md` and the deltas before editing; work task by task in `tasks.md` order; tick a task only when its code *and* tests exist and the relevant check passes; if a task reveals ambiguity or a wrong requirement, stop, add an `[open]` item to `clarifications.md`, move `STATUS.md` back to `proposed` with a log line, and route to `change-proposal` — never silently implement a different behavior than the delta states. Append commands actually run to `tasks.md` → `## Evidence`.
