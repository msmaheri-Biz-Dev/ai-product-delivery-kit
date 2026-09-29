# documentation — method reference for `knowledge`

> Former standalone skill (v0.6.0 status: Agent-Executable v0.6.0 (deep audit: delivery completion)). Kept verbatim except for boilerplate now stated once in `knowledge/SKILL.md`. Load this file only when `knowledge` routes to this step. Skill names in routing lines below refer to the v0.7.0 skill that now contains that step (see SKILL-MAP.md).

## 1. Purpose
Create and maintain documentation that is authoritative, scoped, traceable, and synchronized with actual decisions/behavior.

## 2. When to Use
When an artifact is required or material behavior/decision changes.

## 3. When NOT to Use
Do not create duplicate documents with competing authority.

## 4. Required Inputs
Source artifacts, code/behavior, decisions, intended audience, document template.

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

## 12. Output Contract
Requested document plus links/status metadata.

## 13. Quality Checklist
Accurate to current state; no conflicting authority; audience-fit; unresolved items visible.

## 14. Quality / Fatal Gates
QUALITY unless documentation exposes sensitive data or masks unresolved FATAL status.

## 17. Next-Skill Routing
Owning workflow.

## 19. Agent Execution Addendum — Delivery Completion (v0.6.0)

### Primary / Reviewer Personas
- **Primary:** the persona owning the subject (Business Analyst for behavior, Solution Architect for architecture, Software Engineer for runbooks/READMEs)
- **Reviewer:** one reader from the target audience (or Owner acting as them).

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
