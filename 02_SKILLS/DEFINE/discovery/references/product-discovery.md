# product-discovery — method reference for `discovery`

> Former standalone skill (v0.6.0 status: Agent-Executable v0.4.1). Kept verbatim except for boilerplate now stated once in `discovery/SKILL.md`. Load this file only when `discovery` routes to this step. Skill names in routing lines below refer to the v0.7.0 skill that now contains that step (see SKILL-MAP.md).

## 1. Purpose
Reduce product uncertainty by converting evidence, stakeholder input, user needs, constraints, and unknowns into a traceable discovery record.

## 2. When to Use
Use for a new product/feature, a material pivot, or when the problem/need is not yet sufficiently evidenced.

## 3. When NOT to Use
Do not use to justify a preselected solution or when the task is only implementation of an already-approved requirement.

## 4. Required Inputs
Project context; available research, tickets, analytics, interviews, support data, strategy; known stakeholders; stated constraints.

## 9. Step-by-Step Execution Protocol
1. Inventory evidence before asking questions. Tag every input as FACT, OBSERVATION, CLAIM, ASSUMPTION, DECISION, or UNKNOWN.
2. Separate problem statements from proposed solutions. Rewrite solution-shaped requests into underlying user/business outcomes.
3. Map actors: users, buyers, operators, approvers, affected non-users, and system stakeholders. Record their jobs, pains, gains, incentives, and conflicts.
4. Build an evidence table: claim → evidence → source → freshness → confidence → contradiction. Never merge contradictory evidence silently.
5. Identify the highest-impact uncertainties using impact × uncertainty. Ask only questions that can change scope, value, risk, or design.
6. Form testable opportunity hypotheses: For [actor], [problem] causes [impact]; if addressed, [measurable outcome] should improve.
7. Define discovery boundaries: in-scope, explicitly out-of-scope, regulatory/security/data constraints, and dependencies.
8. Produce a discovery synthesis and a ranked unknowns list. Mark what must be validated before problem framing versus what can wait.

## 10. Decision Rules
Evidence beats stakeholder seniority. Missing evidence must remain UNKNOWN. Prefer reversible learning experiments over premature scope commitment.

## 12. Output Contract
DISCOVERY.md with evidence map, actors, needs/outcomes, assumptions, contradictions, unknowns, opportunity hypotheses, and recommended next validation.

## 13. Quality Checklist
No major claim lacks a source/status; problem and solution are separated; critical unknowns are ranked; contradictory evidence is visible; next validation is actionable.

## 14. Quality / Fatal Gates
FATAL if discovery reveals privacy, safety, legal/licensing, or irreversible production-data risk. QUALITY when choosing among reversible discovery methods.

## 17. Next-Skill Routing
problem-framing; requirement-analysis only when the problem is already validated.

## 19. Agent Execution Addendum — Foundational Skill

### Primary / Reviewer Personas
- **Primary:** Product Manager
- **Reviewer when material:** Business Analyst
- **Specialist reviewer:** Security Reviewer (privacy) or Domain Expert only when evidence triggers that need.

### Discovery Loop
Run the following loop until READY or blocked:
1. **Evidence pass:** inventory available evidence without interviewing the human for facts already present.
2. **Uncertainty pass:** rank unknowns as `Impact (1–3) × Uncertainty (1–3)`.
3. **Question batch:** ask at most **5 highest-value MATERIAL/BLOCKING questions** at a time.
4. **Synthesis pass:** update evidence table and hypotheses.
5. **Validation choice:** for each score ≥6, choose `ask / research / measure / experiment / defer`.
6. **Readiness check:** evaluate the exit criteria below.

### Evidence Confidence Rubric
- **HIGH:** direct measurement, authoritative record, repeated primary-user evidence, or binding policy.
- **MEDIUM:** credible stakeholder/domain evidence with partial corroboration.
- **LOW:** single unverified claim, analogy, model inference, or stale evidence.
- **UNKNOWN:** no usable evidence.

Confidence is not probability. Record contradictions separately.

### Mandatory `DISCOVERY.md` Schema
```markdown
# Discovery

## 4. Evidence Register
| ID | Claim | Type | Evidence/Source | Freshness | Confidence | Contradiction |

## 6. Opportunity Hypotheses
| ID | Actor | Problem | Impact | Expected Outcome | Evidence |

## 7. Unknowns & Validation
| ID | Unknown | Impact | Uncertainty | Score | Validation Method | Blocking? |

## 12. Recommended Next Skill
```

### Exit Criteria
**READY for `problem-framing` only when:**
- at least one problem signal has MEDIUM/HIGH evidence;
- target actor and affected outcome are identifiable;
- no BLOCKING unknown prevents safe framing;
- proposed solution has been separated from problem;
- critical constraints/Fatal risks are visible;
- high-impact contradictions have an owner or validation action.

Otherwise return `DISCOVERY NOT READY` and the minimum next validation actions.

### Worked Miniature Example
Input: “Build an AI assistant because support tickets are too slow.”

Correct discovery behavior:
- Do **not** accept “AI assistant” as the problem.
- Claim: “support tickets are too slow” → CLAIM until ticket-time evidence is found.
- Actor: customer + support agent.
- Unknown: which ticket classes cause delay? Impact=3, Uncertainty=3, Score=9.
- Validation: inspect ticket timestamps/categories before solution selection.
- Opportunity hypothesis: “For customers with repetitive account-status questions, long first-response time increases abandonment; reducing time-to-answer should reduce repeat contacts.”
