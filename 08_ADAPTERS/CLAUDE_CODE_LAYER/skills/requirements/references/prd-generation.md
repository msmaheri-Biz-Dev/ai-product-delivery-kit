# prd-generation — method reference for `requirements`

> Former standalone skill (v0.6.0 status: Agent-Executable v0.4.1). Kept verbatim except for boilerplate now stated once in `requirements/SKILL.md`. Load this file only when `requirements` routes to this step. Skill names in routing lines below refer to the v0.7.0 skill that now contains that step (see SKILL-MAP.md).

## 1. Purpose
Create a decision-ready product requirements document that connects problem, outcomes, scope, requirements, risks, and delivery boundaries.

## 2. When to Use
For non-trivial product/feature work requiring shared product definition.

## 3. When NOT to Use
Do not use a PRD as a substitute for architecture, detailed test design, or implementation plan.

## 4. Required Inputs
Problem frame, discovery, requirements, product strategy, constraints, decisions.

## 9. Step-by-Step Execution Protocol
1. Establish document metadata: owner, status, version, decision date, related evidence.
2. Write executive problem/outcome summary and target actors.
3. Define goals with measurable success criteria and explicit non-goals.
4. Describe scope and prioritized capabilities; reference stable requirement IDs instead of duplicating conflicting definitions.
5. Document critical user journeys and failure/exception journeys.
6. Capture data, privacy, security, compliance, accessibility, integration, and operational requirements.
7. List dependencies, assumptions, unresolved questions, risks, and decisions needed.
8. Define release/MVP boundary and what evidence will prove it works.
9. Run consistency pass: goals ↔ scope ↔ requirements ↔ metrics ↔ risks. Remove orphan requirements and unsupported scope.

## 10. Decision Rules
PRD records product intent, not implementation preference unless the implementation choice is itself a product constraint.

## 12. Output Contract
PRD.md following template, with traceability to evidence and requirements.

## 13. Quality Checklist
Decision-ready; no hidden scope; measurable success; non-goals explicit; unresolved items visible; no contradiction with approved decisions.

## 14. Quality / Fatal Gates
QUALITY for PRD/scope approval; FATAL for unresolved legal/privacy/safety constraints.

## 17. Next-Skill Routing
architecture-design; user-story-generation; product-metrics.

## 19. Agent Execution Addendum — Foundational Skill

### Primary / Reviewer Personas
- **Primary:** Product Manager
- **Required reviewer for complex rule/data flows:** Business Analyst
- **Consulted:** Solution Architect and Security Reviewer only for constraints, not to turn the PRD into design.

### PRD Construction Loop
1. Build traceability graph: `Problem → Goal → Capability → Requirement → Metric`.
2. Reject any capability that has no goal/problem link.
3. Reject any mandatory requirement with no acceptance condition or source/decision.
4. Identify unresolved scope decisions before polishing prose.
5. Ask at most **5 decision-changing questions per batch**.
6. Run contradiction/orphan check.
7. Run readiness rubric.

### Mandatory `PRD.md` Schema
```markdown
# Product Requirements Document

## 8. Requirements
| ID | Requirement | Type | Priority | Source | Acceptance |

## 17. Approval / Gate Status
```

### Requirement Completeness Rules
A mandatory requirement must have:
`ID + normative behavior + source + priority + acceptance method`.
If any field is missing, mark it `INCOMPLETE`; never silently fill it.

### PRD Readiness
**READY for architecture only when:**
- problem/goals/non-goals are approved or explicitly provisional;
- MVP boundary is explicit;
- every MUST requirement is testable;
- critical data/security/compliance constraints are classified;
- no unresolved contradiction changes core scope;
- metrics can determine whether the product outcome improved.

Return `PRD NOT READY` with blockers otherwise.

### Worked Miniature Example
Bad capability: “Use a vector database.”
Reason: implementation choice with no product-goal trace.

Valid requirement: `REQ-12 — When a user asks for the source of an interpretation, the system MUST provide a resolvable source locator for each material sourced claim.`
Source: product grounding goal. Acceptance: evaluator verifies locator resolves and supports claim.
