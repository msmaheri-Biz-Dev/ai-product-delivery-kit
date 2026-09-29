---
name: documentation
description: "AIPDK DELIVERY skill. Create and maintain documentation that is authoritative, scoped, traceable, and synchronized with actual decisions/behavior. Use when: When an artifact is required or material behavior/decision changes."
---

## Claude Layer Runtime
AIPDK v0.6.0. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs`.

# Skill: documentation

**Family:** DELIVERY  
**Status:** Agent-Executable v0.6.0 (deep audit: delivery completion)  
**Source of truth:** `02_SKILLS/DELIVERY/documentation/SKILL.md`

## 1. Purpose
Create and maintain documentation that is authoritative, scoped, traceable, and synchronized with actual decisions/behavior.

## 2. When to Use
When an artifact is required or material behavior/decision changes.

## 3. When NOT to Use
Do not create duplicate documents with competing authority.

## 4. Required Inputs
Source artifacts, code/behavior, decisions, intended audience, document template.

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
1. Identify audience, purpose, owner, and source of truth before writing.
2. Separate normative content (must/shall) from explanatory/background content.
3. Link claims to decisions/evidence where traceability matters.
4. Reuse canonical definitions; avoid copying volatile details into multiple documents.
5. Mark status/version/date and unresolved sections.
6. Run consistency check against related PRD/ADR/code/workflow.
7. Archive/deprecate superseded artifacts explicitly rather than leaving ambiguous duplicates.

## 10. Decision Rules
Prefer one authoritative artifact plus references over synchronized copies.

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
Requested document plus links/status metadata.

Every output must also include, when applicable:
- status/version;
- inputs/evidence used;
- assumptions and unresolved questions;
- decisions/gate status;
- risks;
- recommended next skill.

## 13. Quality Checklist
Accurate to current state; no conflicting authority; audience-fit; unresolved items visible.

Before completion, verify:
- [ ] Required inputs were used or missing inputs were explicitly handled.
- [ ] Output is traceable to evidence and approved decisions.
- [ ] No unresolved contradiction is hidden.
- [ ] Fatal/Quality Gate classification is respected.
- [ ] Next action is unambiguous.

## 14. Quality / Fatal Gates
QUALITY unless documentation exposes sensitive data or masks unresolved FATAL status.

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
Owning workflow.

Do not invoke optional complexity automatically. Route to the smallest next skill that resolves the demonstrated need.

## 18. Minimal Execution Example
**Input:** a valid project request plus its authoritative upstream artifacts.  
**Execution:** follow Sections 5–15 in order; do not skip gates.  
**Result:** produce the declared artifact, quality-check it, record decisions, then route using Section 17.
## 19. Agent Execution Addendum — Delivery Completion (v0.6.0)

### Primary / Reviewer Personas
- **Primary:** the persona owning the subject (Business Analyst for behavior, Solution Architect for architecture, Software Engineer for runbooks/READMEs)
- **Reviewer:** one reader from the target audience (or the owner acting as them).

### Source-of-Truth Map (decide where a fact lives before writing it)
| Fact type | Single home | Everything else… |
|---|---|---|
| Shipped behavior | `delivery/specs/**` | links to it |
| Intent / requirements | PRD, change proposal | links |
| Decisions and rationale | ADRs / decision log | links |
| How to run, deploy, operate | README / runbook / agent rules | links |
| Current state and next steps | HANDOFF | links |
| API contract | API spec (or code-generated schema) | links |

### Documentation Loop
1. Name audience, purpose and the decision or task the document enables.
2. For every fact you are about to write, look up its home in the map; if it already lives elsewhere, **link** instead of copying.
3. Separate normative text (SHALL/MUST) from explanation; normative behavior belongs in specs.
4. Verify every command, path and code reference by running or opening it; mark anything unverified.
5. Add status/date/owner header; mark superseded docs with a pointer to their replacement (do not leave two live versions).
6. Drift check on existing docs you touched: any statement contradicted by code/specs is fixed or flagged.

### Mandatory Output Schema
Header on every Kit-produced document:
```markdown
> Status: draft | current | superseded by <link> · Owner: <who> · Updated: <date> · Audience: <who>
```
plus a completion note: `Links instead of copies: <n>; verified commands/paths: <n>; unverified: <list>`.

### Exit Criteria
Done when the reader can perform the task or make the decision without asking, every command/path was verified or marked, no fact duplicates its home, and superseded documents point forward.

### Anti-patterns
- Copying behavior descriptions into README so they drift from specs.
- "Documentation churn": rewriting stable docs for style during a behavior change.
- Documenting intended behavior as if it were shipped.

### Worked Example
After shipping trip sharing: behavior is already in `delivery/specs/trips` (archived delta). README gets one line under Features linking to the spec — not a copy. The runbook gains "Revoking a share link" with the exact admin command, which was executed on staging before being written (verified). Completion note: links 2, verified commands 1, unverified 0.
