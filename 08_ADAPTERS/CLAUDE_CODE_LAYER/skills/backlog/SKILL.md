---
name: backlog
description: "AIPDK DEFINE skill. Slice approved requirements into thin, testable stories and order them transparently — mandatory work first, then by value, urgency, risk and learning — into a release cut that delivers at least one complete outcome. Use when: After `requirements` for a product or large feature."
---

## Claude Layer Runtime
AIPDK v0.7.0. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs`.

# Skill: backlog

**Family:** DEFINE  
**Status:** Agent-Executable v0.7.0 (consolidated from audited skills)  
**Source of truth:** `02_SKILLS/DEFINE/backlog/SKILL.md`

## 1. Purpose
Slice approved requirements into thin, testable stories and order them transparently — mandatory work first, then by value, urgency, risk and learning — into a release cut that delivers at least one complete outcome.

## 2. When to Use
- After `requirements` for a product or large feature.
- When backlog order or release scope must be decided or revisited.

## 3. When NOT to Use
- A single change that already fits one change folder — go straight to `change-proposal`.
- Requirements are not yet approved.

## 4. Required Inputs
Approved requirements (ids and acceptance); capacity assumption; dependencies; value/urgency/risk evidence; mandatory items (security, legal, data integrity, FATAL-gate work).

## 5. Missing-Input Protocol
Before execution, classify missing information as:
- **BLOCKING:** execution would be unsafe, invalid, or would cross a Fatal Gate. Stop and ask the human owner.
- **MATERIAL:** it can change scope, architecture, evaluation, or output quality. Ask if it cannot be resolved from authoritative project evidence.
- **NON-BLOCKING:** proceed with an explicitly labeled assumption and record it in the output.

Never silently convert missing information into fact.

## 6. Preconditions
- Load the active project `CONTEXT.md`, applicable `DECISIONS.md`, and current `HANDOFF.md`.
- Create/update task tracking before executing the skill.
- Requirements are approved; check for unresolved Fatal Gates.

## 7. Roles / Persona
- **Primary:** Business Analyst (slicing) and Product Manager (ordering and release cut)
- **Reviewer:** QA Engineer (acceptance criteria are testable); Software Engineer (slices are buildable independently); Solution Architect (dependencies and technical risk); UX Designer for UI-heavy flows; Security Reviewer when security or compliance items are in the set.

## 8. Tools / Capabilities
Use only tools required to obtain authoritative evidence. Scores built on guesses are labelled with low confidence, never presented as precise.

## 9. Step-by-Step Execution Protocol
1. **Walking skeleton:** map requirements onto the user workflow; the first story is the thinnest end-to-end path. (details: `references/user-story-generation.md`)
2. **Slice** by workflow step → business rule → data variant → role → happy/error path → interface; never by technical layer.
3. **Acceptance** as GIVEN/WHEN/THEN, written so each becomes a delta scenario; score each story on the readiness rubric (READY ≥ 9/12, no zero).
4. **Pre-sort, unscored:** mandatory and prerequisite items first in dependency order. (details: `references/backlog-prioritization.md`)
5. **Score** discretionary stories with a method matched to the evidence (RICE, WSJF, or value–risk matrix); every input carries a confidence.
6. **Sensitivity check;** unstable high-impact items get a cheap learning task ranked before them.
7. **Release cut** by capacity and outcome coherence; record every override with its reason.

## 10. Decision Rules
- Mandatory security, legal and data work is never out-ranked by a value score.
- Never split by technical layer; never split only to hit a size target.
- A release cut must deliver at least one complete outcome.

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
Story table and story blocks (schema in `references/user-story-generation.md`) plus the prioritization record (schema in `references/backlog-prioritization.md`): mandatory items, scored items with confidence and stability, learning tasks, release cut, overrides.

Every output must also include, when applicable:
- status/version;
- inputs/evidence used;
- assumptions and unresolved questions;
- decisions/gate status;
- risks;
- recommended next skill.

## 13. Quality Checklist
Before completion, verify:
- [ ] Every MUST requirement is covered by ≥1 story.
- [ ] Every story scores READY; no dependency cycle.
- [ ] Mandatory items are first and unscored.
- [ ] Sensitivity check ran; overrides are recorded.
- [ ] Next action is unambiguous.

## 14. Quality / Fatal Gates
QUALITY: owner acceptance of the backlog and release cut. FATAL: any ordering that would defer a FATAL constraint.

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
Upstream: `requirements`. References: `references/user-story-generation.md`, `references/backlog-prioritization.md`.

## 17. Next-Skill Routing
Each READY story in the release cut → `change-proposal` (one change per story); stories needing UI design → `ux-design` first.

Do not invoke optional complexity automatically. Route to the smallest next skill that resolves the demonstrated need.

## 18. Minimal Execution Example
Requirement "share a trip read-only with an expiring link": ST-1 create + open link (skeleton), ST-2 expiry, ST-3 revoke (owner only), ST-4 signed-out RTL page. Pre-sort puts a delete-path security fix and the ORM migration prerequisite first. ST-1..ST-2 form the release cut "share a trip safely"; ST-4 deferred with trigger "first external share".

## 19. Agent Execution Addendum — v0.7.0
Consolidates `user-story-generation` and `backlog-prioritization` (both v0.6.0 audit). Readiness rubric, split order, method selection table, sensitivity rule and schemas are preserved in `references/`.

### Exit Criteria
READY when MUST coverage is complete, every story is READY, mandatory items lead, the sensitivity check ran and the release cut maps to a complete outcome.

### Anti-patterns
Layer slicing; criteria that restate the story; precise scores from guesses; silent overrides.
