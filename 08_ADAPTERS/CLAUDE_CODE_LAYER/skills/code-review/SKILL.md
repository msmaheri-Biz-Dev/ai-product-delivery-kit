---
name: code-review
description: "AIPDK ENGINEERING skill. Evaluate a change for correctness, security, maintainability, compatibility, test adequacy, and unintended behavior. Use when: For code changes before merge/release."
---

## Claude Layer Runtime
AIPDK v0.6.0. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs`.

# Skill: code-review

**Family:** ENGINEERING  
**Status:** Agent-Executable v0.4.2  
**Source of truth:** `02_SKILLS/ENGINEERING/code-review/SKILL.md`

## 1. Purpose
Evaluate a change for correctness, security, maintainability, compatibility, test adequacy, and unintended behavior.

## 2. When to Use
For code changes before merge/release.

## 3. When NOT to Use
Do not focus on stylistic preference when automated standards already decide it.

## 4. Required Inputs
Diff/PR, requirements, architecture/ADRs, test results, relevant code context.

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
1. Understand intended behavior and changed surface before commenting.
2. Review correctness: state, edge cases, error paths, concurrency, transactions, numerical/time/date issues.
3. Review security/privacy: authn/authz, injection, secrets, sensitive logs, tenant isolation, unsafe deserialization/input.
4. Review compatibility: API/schema/contracts, migrations, consumers, rollout/rollback.
5. Review tests for meaningful assertions, negative cases, regression coverage, and false confidence.
6. Review maintainability: duplication, unnecessary abstraction, coupling, naming, ownership boundaries.
7. Classify findings by severity: BLOCKER, MAJOR, MINOR, NIT. Explain impact and evidence.
8. Re-review resolved blockers and verify fixes rather than trusting description.

## 10. Decision Rules
Block only for correctness, security, data, contract, maintainability risk above agreed threshold—not personal taste.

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
Review findings with severity, location, rationale, and required/suggested action.

Every output must also include, when applicable:
- status/version;
- inputs/evidence used;
- assumptions and unresolved questions;
- decisions/gate status;
- risks;
- recommended next skill.

## 13. Quality Checklist
Findings actionable and evidence-based; no unverified claims; blockers tied to risk; critical paths reviewed.

Before completion, verify:
- [ ] Required inputs were used or missing inputs were explicitly handled.
- [ ] Output is traceable to evidence and approved decisions.
- [ ] No unresolved contradiction is hidden.
- [ ] Fatal/Quality Gate classification is respected.
- [ ] Next action is unambiguous.

## 14. Quality / Fatal Gates
FATAL for exploitable security/privacy/data-loss issues; QUALITY for maintainability/design trade-offs.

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
coding for fixes; testing.

Do not invoke optional complexity automatically. Route to the smallest next skill that resolves the demonstrated need.

## 18. Minimal Execution Example
**Input:** a valid project request plus its authoritative upstream artifacts.  
**Execution:** follow Sections 5–15 in order; do not skip gates.  
**Result:** produce the declared artifact, quality-check it, record decisions, then route using Section 17.
## 19. Agent Execution Addendum — Delivery Core

### Primary / Reviewer Personas
- **Primary:** Software Engineer acting as independent reviewer
- **Specialist:** Security Reviewer when trust/auth/data boundaries change.

### Review Order
Review in this order to avoid style noise masking risk:
1. Intended behavior / requirement match.
2. Security, privacy and data integrity.
3. Correctness and edge/failure paths.
4. API/schema/backward compatibility and migration.
5. Test adequacy.
6. Maintainability/complexity.
7. Style only when not automated.

### Severity Rubric
- **BLOCKER:** likely security/privacy breach, data loss/corruption, broken critical behavior, unsafe migration, or release-blocking contract break.
- **MAJOR:** material correctness/reliability/maintainability issue needing fix before merge under normal policy.
- **MINOR:** bounded issue safe to defer with rationale.
- **NIT:** non-blocking readability/style suggestion.

### Finding Contract
Every BLOCKER/MAJOR finding must include:
`Location → observed code → failure/risk scenario → impact → required property/fix direction`.
Do not assert a bug without tracing a plausible execution path.

### Mandatory Review Output
```markdown
# Code Review
## Intent Understood
## Findings
| Severity | Location | Finding | Evidence/Scenario | Required Action |
## Test Gaps
## Compatibility / Migration
## Security / Privacy
## Questions
## Verdict: APPROVE / CHANGES REQUIRED / BLOCK
```

### Exit Criteria
APPROVE only if no unresolved BLOCKER/MAJOR remains under project policy and test evidence is adequate for changed risk surface.

### Worked Example
Weak: “This auth code looks unsafe.”
Valid: `BLOCKER — updateStatus(): caller-supplied accountId is used without ownership/role check; a user can update another tenant's record by changing the ID. Enforce object/tenant authorization server-side and add a cross-tenant negative test.`
