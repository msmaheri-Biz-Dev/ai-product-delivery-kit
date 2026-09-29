---
name: prd-generation
description: "AIPDK PRODUCT skill. Create a decision-ready product requirements document that connects problem, outcomes, scope, requirements, risks, and delivery boundaries. Use when: For non-trivial product/feature work requiring shared product definition."
---

## Claude Layer Runtime
AIPDK v0.6.0. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs`.

# Skill: prd-generation

**Family:** PRODUCT  
**Status:** Agent-Executable v0.4.1  
**Source of truth:** `02_SKILLS/PRODUCT/prd-generation/SKILL.md`

## 1. Purpose
Create a decision-ready product requirements document that connects problem, outcomes, scope, requirements, risks, and delivery boundaries.

## 2. When to Use
For non-trivial product/feature work requiring shared product definition.

## 3. When NOT to Use
Do not use a PRD as a substitute for architecture, detailed test design, or implementation plan.

## 4. Required Inputs
Problem frame, discovery, requirements, product strategy, constraints, decisions.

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
PRD.md following template, with traceability to evidence and requirements.

Every output must also include, when applicable:
- status/version;
- inputs/evidence used;
- assumptions and unresolved questions;
- decisions/gate status;
- risks;
- recommended next skill.

## 13. Quality Checklist
Decision-ready; no hidden scope; measurable success; non-goals explicit; unresolved items visible; no contradiction with approved decisions.

Before completion, verify:
- [ ] Required inputs were used or missing inputs were explicitly handled.
- [ ] Output is traceable to evidence and approved decisions.
- [ ] No unresolved contradiction is hidden.
- [ ] Fatal/Quality Gate classification is respected.
- [ ] Next action is unambiguous.

## 14. Quality / Fatal Gates
QUALITY for PRD/scope approval; FATAL for unresolved legal/privacy/safety constraints.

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
architecture-design; user-story-generation; product-metrics.

Do not invoke optional complexity automatically. Route to the smallest next skill that resolves the demonstrated need.

## 18. Minimal Execution Example
**Input:** a valid project request plus its authoritative upstream artifacts.  
**Execution:** follow Sections 5–15 in order; do not skip gates.  
**Result:** produce the declared artifact, quality-check it, record decisions, then route using Section 17.
## 19. Agent Execution Addendum — Foundational Skill

### Primary / Reviewer Personas
- **Primary:** Product Manager
- **Required reviewer for complex rule/data flows:** Business Analyst
- **Consulted:** Architect/Security only for constraints, not to turn the PRD into design.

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
## 0. Metadata & Status
## 1. Executive Summary
## 2. Problem & Evidence
## 3. Target Actors
## 4. Goals & Success Metrics
## 5. Non-Goals
## 6. Scope / Capabilities
## 7. Critical Journeys
## 8. Requirements
| ID | Requirement | Type | Priority | Source | Acceptance |
## 9. Data / Privacy / Security / Compliance
## 10. Integrations & Operational Constraints
## 11. MVP / Release Boundary
## 12. Dependencies
## 13. Assumptions & Unknowns
## 14. Risks
## 15. Decisions Needed
## 16. Traceability Matrix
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
