# backlog-prioritization — method reference for `backlog`

> Former standalone skill (v0.6.0 status: Agent-Executable v0.6.0 (deep audit: delivery completion)). Kept verbatim except for boilerplate now stated once in `backlog/SKILL.md`. Load this file only when `backlog` routes to this step. Skill names in routing lines below refer to the v0.7.0 skill that now contains that step (see SKILL-MAP.md).

## 1. Purpose
Order work transparently using value, urgency, risk, learning, dependency, and effort rather than stakeholder pressure alone.

## 2. When to Use
When backlog order or release scope must be decided.

## 3. When NOT to Use
Do not present a numeric score as objective truth; scoring supports, not replaces, judgment.

## 4. Required Inputs
Backlog, outcomes, dependencies, estimates/ranges, risks, deadlines, evidence.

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

## 12. Output Contract
PRIORITIZATION.md/table with method, assumptions, scores, confidence, dependencies, release cut, overrides.

## 13. Quality Checklist
Method transparent; uncertainty visible; dependencies honored; overrides explained; release delivers coherent outcome.

## 14. Quality / Fatal Gates
QUALITY unless prioritization would defer a FATAL constraint.

## 17. Next-Skill Routing
implementation-planning; product-metrics.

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

## 2. Scored items
| Rank | Item | Inputs (with confidence) | Score | Stable? | Depends on |
|---|---|---|---|---|---|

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
