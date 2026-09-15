---
name: project-bootstrap
description: AIPDK v0.5.0 DELIVERY skill. Use for project-bootstrap; obey canonical gates, outputs, and routing.
---

## Claude Layer Runtime
Resolve kit-relative references such as `00_CORE/` and `05_RULES/` against `.claude/aipdk/`. For every RAG skill, read `.claude/aipdk/05_RULES/RAG-CROSS-SKILL-CONTRACT.md` before execution.

# Skill: project-bootstrap

**Family:** DELIVERY  
**Status:** Executable v0.4  
**Source of truth:** `02_SKILLS/DELIVERY/project-bootstrap/SKILL.md`

## 1. Purpose
Initialize a project so subsequent skills operate from one explicit context, decision log, ownership model, and workflow.

## 2. When to Use
At the start of a project or when adopting the Kit into an existing project.

## 3. When NOT to Use
Do not fabricate missing project facts just to complete the template.

## 4. Required Inputs
Project idea/charter, owner, goals, known constraints, repositories/docs, current stage.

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
1. Create project folder from PROJECTS/_template and assign stable project name/identifier.
2. Populate CONTEXT.md: problem/goal, users, scope status, constraints, systems, data sensitivity, current stage, source links.
3. Initialize DECISIONS.md and HANDOFF.md; preserve existing decisions from README/docs if adopting an existing project.
4. Inventory authoritative sources and tools; mark inaccessible or unverified sources.
5. Select workflow manually when required (especially idea-to-product-fast); otherwise route by explicit current goal.
6. Create initial task tracking for workflow steps and identify first human/Fatal Gate.
7. Record unknowns that block safe execution and ask only necessary questions.

## 10. Decision Rules
Context is authoritative only for explicitly recorded facts/decisions; stale or conflicting sources must be surfaced.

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
Initialized project context, decisions, handoff, workflow selection, task plan.

Every output must also include, when applicable:
- status/version;
- inputs/evidence used;
- assumptions and unresolved questions;
- decisions/gate status;
- risks;
- recommended next skill.

## 13. Quality Checklist
Owner/current stage clear; sources identified; constraints/data sensitivity captured; no fabricated facts.

Before completion, verify:
- [ ] Required inputs were used or missing inputs were explicitly handled.
- [ ] Output is traceable to evidence and approved decisions.
- [ ] No unresolved contradiction is hidden.
- [ ] Fatal/Quality Gate classification is respected.
- [ ] Next action is unambiguous.

## 14. Quality / Fatal Gates
FATAL when fast-track eligibility or data/legal/safety boundary requires explicit confirmation; QUALITY for normal workflow choice.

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
product-discovery/problem-framing/rag-architecture according to selected workflow.

Do not invoke optional complexity automatically. Route to the smallest next skill that resolves the demonstrated need.

## 18. Minimal Execution Example
**Input:** a valid project request plus its authoritative upstream artifacts.  
**Execution:** follow Sections 5–15 in order; do not skip gates.  
**Result:** produce the declared artifact, quality-check it, record decisions, then route using Section 17.
