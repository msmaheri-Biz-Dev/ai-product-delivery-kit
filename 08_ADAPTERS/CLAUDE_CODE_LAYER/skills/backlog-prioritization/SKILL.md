---
name: backlog-prioritization
description: "AIPDK PRODUCT skill. Order work transparently using value, urgency, risk, learning, dependency, and effort rather than stakeholder pressure alone. Use when: When backlog order or release scope must be decided."
---

## Claude Layer Runtime
AIPDK v0.6.0. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs`.

# Skill: backlog-prioritization

**Family:** PRODUCT  
**Status:** Agent-Executable v0.6.0 (deep audit: delivery completion)  
**Source of truth:** `02_SKILLS/PRODUCT/backlog-prioritization/SKILL.md`

## 1. Purpose
Order work transparently using value, urgency, risk, learning, dependency, and effort rather than stakeholder pressure alone.

## 2. When to Use
When backlog order or release scope must be decided.

## 3. When NOT to Use
Do not present a numeric score as objective truth; scoring supports, not replaces, judgment.

## 4. Required Inputs
Backlog, outcomes, dependencies, estimates/ranges, risks, deadlines, evidence.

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
1. Remove duplicates and identify mandatory/regulatory/dependency work before scoring discretionary work.
2. Choose a prioritization method appropriate to available evidence (e.g., WSJF/RICE/value-risk matrix) and state its limitations.
3. Normalize inputs and record confidence for value, reach, effort, urgency, and risk.
4. Score candidates; separately mark hard dependencies and fatal constraints that scores cannot override.
5. Run sensitivity check: identify items whose rank changes materially under plausible input ranges.
6. Create proposed release cut based on capacity and coherent outcomes, not just top-N tickets.
7. Record exceptions where human judgment overrides score, including rationale.

## 10. Decision Rules
Mandatory safety/legal/data work cannot be deprioritized by a value score. Low-confidence high-impact items may be prioritized for learning.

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
PRIORITIZATION.md/table with method, assumptions, scores, confidence, dependencies, release cut, overrides.

Every output must also include, when applicable:
- status/version;
- inputs/evidence used;
- assumptions and unresolved questions;
- decisions/gate status;
- risks;
- recommended next skill.

## 13. Quality Checklist
Method transparent; uncertainty visible; dependencies honored; overrides explained; release delivers coherent outcome.

Before completion, verify:
- [ ] Required inputs were used or missing inputs were explicitly handled.
- [ ] Output is traceable to evidence and approved decisions.
- [ ] No unresolved contradiction is hidden.
- [ ] Fatal/Quality Gate classification is respected.
- [ ] Next action is unambiguous.

## 14. Quality / Fatal Gates
QUALITY unless prioritization would defer a FATAL constraint.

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
implementation-planning; product-metrics.

Do not invoke optional complexity automatically. Route to the smallest next skill that resolves the demonstrated need.

## 18. Minimal Execution Example
**Input:** a valid project request plus its authoritative upstream artifacts.  
**Execution:** follow Sections 5–15 in order; do not skip gates.  
**Result:** produce the declared artifact, quality-check it, record decisions, then route using Section 17.
## 19. Agent Execution Addendum — Delivery Completion (v0.6.0)

### Primary / Reviewer Personas
- **Primary:** Product Manager
- **Reviewer:** Solution Architect (dependencies, technical risk); Security Reviewer when security/compliance items are in the candidate set.

### Method Selection
| Evidence available | Method | Why |
|---|---|---|
| Reach and effort estimable; many comparable items | RICE (Reach × Impact × Confidence ÷ Effort) | comparable scores |
| Cost of delay differs strongly between items | WSJF ((value + time criticality + risk reduction) ÷ size) | captures urgency |
| Little quantitative evidence; ≤ 15 items | Value–risk matrix + owner ranking | honest about uncertainty |

State the chosen method and its main limitation in the output.

### Prioritization Loop
1. **Pre-sort, unscored:** mandatory items (legal, security, data integrity, FATAL-gate work) and hard prerequisites go first, in dependency order. Scores never override these.
2. Score discretionary items; every input carries a confidence (H/M/L). Low-confidence inputs use a range, not a point.
3. **Sensitivity check:** recompute with each low-confidence input at both ends of its range; mark items whose rank moves by more than 3 places (or by more than a third of the list, for short lists) as *unstable*.
4. Unstable, high-impact items → propose a cheap learning task (spike, prototype, data pull) ranked before the item itself.
5. Cut a release by capacity and outcome coherence: the cut must deliver at least one complete outcome, not the top-N fragments.
6. Record every human override with rationale; overrides are allowed, silent overrides are not.

### Mandatory Output Schema
```markdown
# Prioritization: <scope / date>
- Method and limitation:
- Capacity assumption:
## 1. Mandatory and prerequisite items (unscored, ordered)
## 2. Scored items
| Rank | Item | Inputs (with confidence) | Score | Stable? | Depends on |
|---|---|---|---|---|---|
## 3. Learning tasks inserted
## 4. Release cut        (items + the outcome it delivers)
## 5. Overrides          (item, from → to rank, reason, who)
## 6. Deferred items and revisit trigger
```

### Exit Criteria
READY when mandatory items are ordered first, every scored input has a confidence, the sensitivity check ran, the release cut maps to ≥1 complete outcome, and all overrides are recorded.

### Anti-patterns
- Precise scores from guesses (a RICE of 347.5 on invented reach).
- Security or data-migration work competing on "value".
- Release = top-N list with no coherent outcome.
- An authority override without a recorded rationale.

### Worked Example
Candidates: ORM migration (prerequisite for 3 items), trip sharing, packing-list templates, delete-path fix (security bug). Pre-sort: delete-path fix (FATAL: a wrong path deletes data) → ORM migration (prerequisite). Scored with a value–risk matrix (few data points): sharing high value / medium confidence, templates medium / low. Sensitivity: templates move between rank 1 and 4 → unstable → insert "ask both users which lists they re-create" (30 min). Release cut: fix + migration + sharing ST-1..ST-2 → outcome "share a trip safely".
