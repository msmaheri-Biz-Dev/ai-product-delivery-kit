---
name: architecture-design
description: "AIPDK ENGINEERING skill. Design system boundaries, responsibilities, interfaces, quality attributes, and key technical decisions from approved product constraints. Use when: Before substantial implementation or material architectural change."
---

## Claude Layer Runtime
AIPDK v0.6.0. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs`.

# Skill: architecture-design

**Family:** ENGINEERING  
**Status:** Agent-Executable v0.4.1  
**Source of truth:** `02_SKILLS/ENGINEERING/architecture-design/SKILL.md`

## 1. Purpose
Design system boundaries, responsibilities, interfaces, quality attributes, and key technical decisions from approved product constraints.

## 2. When to Use
Before substantial implementation or material architectural change.

## 3. When NOT to Use
Do not over-design low-risk details that can remain local implementation choices.

## 4. Required Inputs
PRD/requirements, NFRs, constraints, existing architecture, data/security boundaries, deployment context.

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
1. Identify architecturally significant requirements (ASRs): scale, latency, availability, security, privacy, compliance, data residency, cost, evolvability.
2. Map system context: actors, external systems, trust boundaries, data flows.
3. Decompose into components/services/modules based on responsibility and change boundaries, not arbitrary layers.
4. Define interfaces and contracts, ownership of data, synchronous/asynchronous interactions, failure semantics.
5. Evaluate at least two viable options for significant decisions; compare trade-offs against ASRs.
6. Model failure modes, resilience, observability, deployment/rollback, and migration needs.
7. Record decisions in ADRs before implementation; classify Fatal and Quality gates in each ADR.
8. Run threat/data-boundary review for decisions touching sensitive data or irreversible production changes.

## 10. Decision Rules
Prefer the simplest architecture that satisfies ASRs. Avoid distributed systems, new stores, or queues without a demonstrated requirement.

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
ARCHITECTURE.md/diagrams + ADRs + interface/data-flow summary.

Every output must also include, when applicable:
- status/version;
- inputs/evidence used;
- assumptions and unresolved questions;
- decisions/gate status;
- risks;
- recommended next skill.

## 13. Quality Checklist
ASRs traceable; boundaries explicit; alternatives considered; failure/migration/observability covered; ADR gate classification complete.

Before completion, verify:
- [ ] Required inputs were used or missing inputs were explicitly handled.
- [ ] Output is traceable to evidence and approved decisions.
- [ ] No unresolved contradiction is hidden.
- [ ] Fatal/Quality Gate classification is respected.
- [ ] Next action is unambiguous.

## 14. Quality / Fatal Gates
QUALITY for reversible architecture choices; FATAL for security/privacy/data/legal/irreversible-production decisions.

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
database-design; api-design; implementation-planning; security-review.

Do not invoke optional complexity automatically. Route to the smallest next skill that resolves the demonstrated need.

## 18. Minimal Execution Example
**Input:** a valid project request plus its authoritative upstream artifacts.  
**Execution:** follow Sections 5–15 in order; do not skip gates.  
**Result:** produce the declared artifact, quality-check it, record decisions, then route using Section 17.
## 19. Agent Execution Addendum — Foundational Skill

### Primary / Reviewer Personas
- **Primary:** Solution Architect
- **Required reviewers when triggered:** Security Reviewer for trust/data boundaries; Software Engineer for implementation feasibility; AI Engineer for AI/RAG components.

### ASR Prioritization
For each architecturally significant requirement record:
`ASR ID | Requirement | Impact 1–3 | Difficulty/Risk 1–3 | Evidence | Architecture consequence`.
Items scoring `Impact × Risk ≥6` require explicit treatment in an option comparison or ADR.

### Architecture Option Protocol
For every material architecture decision:
1. Define decision question.
2. Define at least 2 viable options unless only one is legally/technically possible.
3. Compare against ASRs using:
   `fitness / complexity / security / operability / cost / reversibility / migration`.
4. State evidence and uncertainty.
5. Select or defer.
6. Create ADR before implementation.

### Mandatory Architecture Artifact Set
```text
ARCHITECTURE.md
- Context and ASRs
- System context / trust boundaries
- Component responsibilities
- Data ownership and flows
- Interface map
- Failure/resilience model
- Deployment/observability model
- Migration/evolution strategy
- Open risks

ADR-xxx.md for each material decision
Diagrams: at minimum System Context + Component/Container view when applicable
```

### Architecture Exit Criteria
**READY for implementation planning only when:**
- all high-scoring ASRs have an explicit architectural response;
- component/data ownership is unambiguous;
- external interfaces and failure semantics are defined enough to implement;
- material options have ADRs;
- security/privacy/data Fatal Gates are resolved or explicitly blocked;
- migration and rollback are defined for changes to existing production state.

### Worked Miniature Example
Decision: “Single service vs separate retrieval service.”
Do not decide from preference. Compare both against latency, independent scaling, deployment complexity, data boundary, failure isolation, and expected load. If expected load is unknown and both satisfy current ASRs, choose the simpler reversible option and record the trigger for revisiting it.
