# product-metrics — method reference for `requirements`

> Former standalone skill (v0.6.0 status: Agent-Executable v0.6.0 (deep audit: delivery completion)). Kept verbatim except for boilerplate now stated once in `requirements/SKILL.md`. Load this file only when `requirements` routes to this step. Skill names in routing lines below refer to the v0.7.0 skill that now contains that step (see SKILL-MAP.md).

## 1. Purpose
Define a measurement system that distinguishes product outcomes, leading indicators, guardrails, and operational health.

## 2. When to Use
When success criteria need measurable instrumentation.

## 3. When NOT to Use
Do not select vanity metrics solely because they are easy to collect.

## 4. Required Inputs
Goals, user journeys, business outcomes, risks, current baselines if available.

## 9. Step-by-Step Execution Protocol
1. Translate each product goal into an observable outcome and define numerator/denominator/unit.
2. Select one or few primary outcome metrics; add leading indicators that predict them.
3. Define guardrails for quality, safety, privacy, cost, reliability, or user harm.
4. Specify segmentation needed to avoid misleading aggregate results.
5. Define event/data requirements, source of truth, calculation logic, owner, cadence, and baseline.
6. Set target or decision threshold with rationale; mark targets as provisional if baseline is absent.
7. Define interpretation rules: what action follows improvement, degradation, or ambiguous movement.
8. Check gaming and Goodhart risks; add counter-metrics where necessary.

## 10. Decision Rules
No target without definition and data source. A metric that can improve while users are harmed requires a guardrail.

## 12. Output Contract
METRICS.md with metric tree, definitions, instrumentation needs, targets, guardrails, cadence, decision rules.

## 13. Quality Checklist
Metrics tied to goals; formulas explicit; guardrails present; segmentation and data source defined.

## 14. Quality / Fatal Gates
QUALITY; FATAL if measurement requires prohibited personal data collection.

## 17. Next-Skill Routing
testing; rag-evaluation where AI/RAG.

## 19. Agent Execution Addendum — Delivery Completion (v0.6.0)

### Primary / Reviewer Personas
- **Primary:** Product Manager
- **Reviewer:** Software Engineer or AI Engineer (instrumentation feasibility, data source); Security Reviewer when a metric needs personal data.

### Metric Definition Loop
1. Build the tree: goal → 1–2 **outcome** metrics → 2–4 **leading** indicators → **guardrails** (quality, safety, privacy, cost, reliability) → **operational** health.
2. Define each metric with the card below. A metric without numerator, denominator and source is not defined — stop and fix.
3. **Detectability check:** with the expected volume, can the metric move detectably within the decision window? If not (a small product may have a handful of users), switch to event counts or qualitative signals and say so explicitly.
4. **Goodhart check:** for each outcome/leading metric, write how it could improve while users are worse off; if plausible, add a counter-metric guardrail.
5. Write decision rules before collecting data: what is done if the metric rises, falls or stays flat.

### Metric Card (mandatory per metric)
```markdown
### M-<n>: <name>  (outcome | leading | guardrail | operational)
- Definition: numerator / denominator, unit, window
- Source of truth and event/data needed:
- Segments:
- Baseline: <value | unknown — provisional target>
- Target / threshold and rationale:
- Owner and review cadence:
- Decision rule: if ↑ … / if ↓ … / if flat …
- Gaming risk and counter-metric:
- Privacy: personal data used? (y/n; minimisation / lawful basis)
```

### Mandatory Output Schema
```markdown
# Metrics: <product / feature>

## 5. Review cadence and owners
```

### Exit Criteria
READY when every metric has a complete card, every outcome metric has a guardrail, the detectability note is explicit, and instrumentation needs are listed as implementable items. Measurement that requires prohibited personal data → FATAL, stop.

### Anti-patterns
- Vanity counts (page views) used as outcomes.
- Targets invented without a baseline and not marked provisional.
- Aggregates only, hiding a harmed segment.
- Statistical targets on populations too small to ever show a change.

### Worked Example
Goal: fewer missed booking deadlines. Outcome M-1: missed deadlines per planned trip (numerator: deadlines passed without "booked" status; denominator: trips with ≥1 deadline; window: trip lifetime; source: trips + deadlines tables). Volume: about 6 trips a year → not statistically detectable → report per trip plus a quarterly owner interview. Leading M-2: % of trips with ≥1 deadline entered. Guardrail M-3: reminders dismissed without action (spam risk). Decision rule: if M-2 < 50% after 2 trips, revisit the entry UX before adding more reminder types.
