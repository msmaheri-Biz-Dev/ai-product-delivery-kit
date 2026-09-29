---
name: requirement-analysis
description: "AIPDK PRODUCT skill. Transform validated needs into clear, testable, traceable functional and non-functional requirements. Use when: When scope is sufficiently framed and behavior/constraints must be specified."
---

## Claude Layer Runtime
AIPDK v0.6.0. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs`.

# Skill: requirement-analysis

**Family:** PRODUCT  
**Status:** Agent-Executable v0.4.2  
**Source of truth:** `02_SKILLS/PRODUCT/requirement-analysis/SKILL.md`

## 1. Purpose
Transform validated needs into clear, testable, traceable functional and non-functional requirements.

## 2. When to Use
When scope is sufficiently framed and behavior/constraints must be specified.

## 3. When NOT to Use
Do not invent requirements from convention when stakeholder/product evidence is absent.

## 4. Required Inputs
Problem frame/PRD/discovery; policies; domain rules; interfaces; NFR expectations.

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
1. Extract candidate requirements and assign stable IDs.
2. Classify each as functional, business rule, data, integration, UX/accessibility, operational, security/privacy, compliance, or NFR.
3. Normalize wording: actor/system + condition + required behavior + observable result. Remove vague terms such as fast, intuitive, robust unless quantified.
4. Trace every requirement to a source, outcome, policy, or explicit decision.
5. Detect duplicates, conflicts, gaps, hidden dependencies, circular rules, and mutually exclusive states.
6. Model edge cases, state transitions, permissions, error conditions, data lifecycle, and external-system failure behavior.
7. Define acceptance conditions and verification method for every mandatory requirement.
8. Separate MUST/SHOULD/COULD and flag requirements whose priority is not decided rather than guessing.

## 10. Decision Rules
A requirement is not complete if it cannot be verified. Conflicts require a decision; they are not resolved by wording tricks.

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
REQUIREMENTS.md or structured requirement set with IDs, type, source, priority, acceptance, dependencies, risks.

Every output must also include, when applicable:
- status/version;
- inputs/evidence used;
- assumptions and unresolved questions;
- decisions/gate status;
- risks;
- recommended next skill.

## 13. Quality Checklist
Traceable, unambiguous, testable, conflict-checked, NFRs included, edge cases represented.

Before completion, verify:
- [ ] Required inputs were used or missing inputs were explicitly handled.
- [ ] Output is traceable to evidence and approved decisions.
- [ ] No unresolved contradiction is hidden.
- [ ] Fatal/Quality Gate classification is respected.
- [ ] Next action is unambiguous.

## 14. Quality / Fatal Gates
FATAL for unresolved privacy/security/legal requirements. QUALITY for reversible scope/priority choices.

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
prd-generation; user-story-generation; architecture-design.

Do not invoke optional complexity automatically. Route to the smallest next skill that resolves the demonstrated need.

## 18. Minimal Execution Example
**Input:** a valid project request plus its authoritative upstream artifacts.  
**Execution:** follow Sections 5–15 in order; do not skip gates.  
**Result:** produce the declared artifact, quality-check it, record decisions, then route using Section 17.
## 19. Agent Execution Addendum — Delivery Core

### Primary / Reviewer Personas
- **Primary:** Business Analyst
- **Reviewer:** Product Manager for intent/scope; Solution Architect for technical constraints; Security Reviewer when sensitive data/control requirements exist.

### Analysis Loop
1. Build a source register and extract candidate requirements without rewriting intent.
2. Assign stable IDs and classify each requirement.
3. Normalize each into `condition → actor/system → normative behavior → observable result`.
4. Link each requirement to source/outcome/decision.
5. Run ambiguity, conflict, duplicate, gap, state, permission, data-lifecycle, and failure-path passes.
6. Ask at most 5 decision-changing questions per batch.
7. Define acceptance/verification for every MUST.
8. Run readiness gate.

### Ambiguity Tests
Flag a requirement if it contains undefined terms such as `fast`, `easy`, `appropriate`, `support`, `secure`, `etc.`, or pronouns/conditions with multiple interpretations. Quantify or define them; otherwise mark `INCOMPLETE`.

### Mandatory Output Schema
```markdown
# Requirements
## Source Register
## Functional Requirements
## Business Rules
## Data Requirements
## Integration Requirements
## UX / Accessibility Requirements
## Security / Privacy / Compliance
## Non-Functional Requirements
## Conflicts / Duplicates / Gaps
## State & Failure Rules
## Traceability Matrix
| ID | Requirement | Type | Priority | Source | Acceptance | Dependencies | Status |
## Open Decisions
## Readiness
```

### Exit Criteria
READY only when every MUST is traceable and testable, conflicts affecting scope are resolved, critical error/permission/data lifecycle cases exist, and Fatal requirements are resolved or blocked.

### Worked Example
Input: “Only managers can approve refunds.”
Normalize to: `REQ-AUTH-04 — When a refund is in Pending Approval, the system MUST permit approval only to a user with the Manager approval permission; all other users MUST receive an authorization failure and the attempt MUST be auditable.`
