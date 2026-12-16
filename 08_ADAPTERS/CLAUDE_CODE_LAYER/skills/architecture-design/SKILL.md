---
name: architecture-design
description: "AIPDK DESIGN skill. Design system boundaries, responsibilities, interfaces, quality attributes, and key technical decisions from approved product constraints. Use when: **design mode:** before substantial implementation or a material architectural change."
---

## Claude Layer Runtime
AIPDK v0.13.7. **First skill of the session: read `05_RULES/COMMON-PROTOCOL.md` once** — sections saying "Common protocol §N applies" depend on it. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs` in an installed project; in plugin mode the session-start message gives the runtime folder and the exact CLI path (`<plugin>/runtime/09_TOOLS/aipdk.mjs`); when that message is missing (some hosts do not run plugin hooks), the runtime is the `installPath` of `aipdk@aipdk-kit` in `~/.claude/plugins/installed_plugins.json` plus `/runtime`, never the `plugins/marketplaces/` clone.

# Skill: architecture-design

**Family:** DESIGN  
**Status:** Agent-Executable v0.4.1  
**Source of truth:** `02_SKILLS/DESIGN/architecture-design/SKILL.md`

## 1. Purpose
Design system boundaries, responsibilities, interfaces, quality attributes, and key technical decisions from approved product constraints.

## 2. When to Use
- **design mode:** before substantial implementation or a material architectural change.
- **assess mode:** reviewing the architecture of an existing system (`system-review` workflow), or before a major change to it.

## 3. When NOT to Use
Do not over-design low-risk details that can remain local implementation choices.

## 4. Required Inputs
PRD/requirements, NFRs, constraints, existing architecture, data/security boundaries, deployment context.

## 5. Missing-Input Protocol
Common protocol §1 applies.

## 6. Preconditions
Common protocol §2 applies.

## 7. Roles / Persona
Common protocol §3 applies.

## 8. Tools / Capabilities
Common protocol §4 applies.

## 9. Step-by-Step Execution Protocol
For an existing system, map it first with common protocol §12 (`graphify query`/`explain` for components and communities, `graphify path` for dependencies) instead of reading the codebase.

Assess mode runs steps 1, 2, 4, 6 and 9 on the current system and writes the architecture section of `SYSTEM-REVIEW.md` (which quality scenarios are met or at risk, which rules have no automated check, where coupling concentrates).

1. Identify architecturally significant requirements (ASRs): scale, latency, availability, security, privacy, compliance, data residency, cost, evolvability. Write every high-scoring ASR (Impact × Risk ≥ 6) as a **measurable quality scenario**: source, stimulus, environment, artifact, response, response measure (e.g. "at 100 concurrent users, 95% of list requests answer within 300 ms").
2. Map system context: actors, external systems, trust boundaries, data flows.
3. Decompose into components/services/modules based on responsibility and change boundaries, not arbitrary layers.
4. Define interfaces and contracts, ownership of data, synchronous/asynchronous interactions, failure semantics.
5. Evaluate at least two viable options for significant decisions; compare trade-offs against the quality scenarios. Pick structures from `references/patterns.md`; give scale and cost numbers with `references/estimation.md` and answer the ×10 question.
6. Model failure modes, resilience, observability, deployment/rollback, and migration needs.
7. Record decisions in ADRs before implementation; classify Fatal and Quality gates in each ADR.
8. Run threat/data-boundary review for decisions touching sensitive data or irreversible production changes.
9. **Architecture rules as automated checks.** For every rule a decision establishes (data ownership, allowed dependencies between apps or modules, what may call what), add a test, dependency rule or config check that runs in CI, and name it in the ADR's "Automated check" section. A rule that cannot be automated is marked "manual review only" with the reason.

## 10. Decision Rules
Common protocol §5 applies, plus:

Prefer the simplest architecture that satisfies ASRs. Avoid distributed systems, new stores, or queues without a demonstrated requirement.

## 11. Evidence & Assumption Rules
Common protocol §6 applies.

## 12. Output Contract
Common protocol §7 applies, plus:

`ARCHITECTURE.md` (`04_TEMPLATES/ARCHITECTURE.md`; the short form for small apps) with C4 context and container diagrams in Mermaid, quality scenarios, capacity numbers and the rules-to-checks table; ADRs with their "Automated check" section. Written at the path `DOCS-MAP.md` names for it (default under `docs/`); if it lives elsewhere, fix the map. Assess mode: the architecture section of `SYSTEM-REVIEW.md`.

## 13. Quality Checklist
Common protocol §8 applies, plus:

ASRs traceable; boundaries explicit; alternatives considered; failure/migration/observability covered; ADR gate classification complete.

## 14. Quality / Fatal Gates
Common protocol §9 applies, plus:

QUALITY for reversible architecture choices; FATAL for security/privacy/data/legal/irreversible-production decisions.

## 15. Failure & Escalation Rules
Common protocol §10 applies.

## 16. Dependencies
Common protocol §11 applies, plus:

References: `references/patterns.md` (structures, fit, reversal cost), `references/estimation.md` (capacity and cost), `references/worked-example.md` (requirement → scenario → options → ADR → automated check → diagram).

## 17. Next-Skill Routing
Common protocol §11 applies, plus:

database-design; api-design; implementation-planning; security-review.

## 18. Minimal Execution Example
See §19 Worked Example.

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
- migration and rollback are defined for changes to existing production state;
- every high-scoring ASR is a measurable quality scenario;
- every architecture rule has an automated check or is marked manual review only.

### Worked Miniature Example
Decision: “Single service vs separate retrieval service.”
Do not decide from preference. Compare both against latency, independent scaling, deployment complexity, data boundary, failure isolation, and expected load. If expected load is unknown and both satisfy current ASRs, choose the simpler reversible option and record the trigger for revisiting it.
