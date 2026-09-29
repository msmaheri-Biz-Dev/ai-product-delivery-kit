# requirement-analysis — method reference for `requirements`

> Former standalone skill (v0.6.0 status: Agent-Executable v0.4.2). Kept verbatim except for boilerplate now stated once in `requirements/SKILL.md`. Load this file only when `requirements` routes to this step. Skill names in routing lines below refer to the v0.7.0 skill that now contains that step (see SKILL-MAP.md).

## 1. Purpose
Transform validated needs into clear, testable, traceable functional and non-functional requirements.

## 2. When to Use
When scope is sufficiently framed and behavior/constraints must be specified.

## 3. When NOT to Use
Do not invent requirements from convention when stakeholder/product evidence is absent.

## 4. Required Inputs
Problem frame/PRD/discovery; policies; domain rules; interfaces; NFR expectations.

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

## 12. Output Contract
REQUIREMENTS.md or structured requirement set with IDs, type, source, priority, acceptance, dependencies, risks.

## 13. Quality Checklist
Traceable, unambiguous, testable, conflict-checked, NFRs included, edge cases represented.

## 14. Quality / Fatal Gates
FATAL for unresolved privacy/security/legal requirements. QUALITY for reversible scope/priority choices.

## 17. Next-Skill Routing
prd-generation; user-story-generation; architecture-design.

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

## Traceability Matrix
| ID | Requirement | Type | Priority | Source | Acceptance | Dependencies | Status |

## Readiness
```

### Exit Criteria
READY only when every MUST is traceable and testable, conflicts affecting scope are resolved, critical error/permission/data lifecycle cases exist, and Fatal requirements are resolved or blocked.

### Worked Example
Input: “Only managers can approve refunds.”
Normalize to: `REQ-AUTH-04 — When a refund is in Pending Approval, the system MUST permit approval only to a user with the Manager approval permission; all other users MUST receive an authorization failure and the attempt MUST be auditable.`
