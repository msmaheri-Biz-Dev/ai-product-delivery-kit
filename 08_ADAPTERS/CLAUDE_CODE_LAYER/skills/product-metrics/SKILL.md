---
name: product-metrics
description: "AIPDK PRODUCT skill. Define a measurement system that distinguishes product outcomes, leading indicators, guardrails, and operational health. Use when: When success criteria need measurable instrumentation."
---

## Claude Layer Runtime
AIPDK v0.6.0. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs`.

# Skill: product-metrics

**Family:** PRODUCT  
**Status:** Agent-Executable v0.6.0 (deep audit: delivery completion)  
**Source of truth:** `02_SKILLS/PRODUCT/product-metrics/SKILL.md`

## 1. Purpose
Define a measurement system that distinguishes product outcomes, leading indicators, guardrails, and operational health.

## 2. When to Use
When success criteria need measurable instrumentation.

## 3. When NOT to Use
Do not select vanity metrics solely because they are easy to collect.

## 4. Required Inputs
Goals, user journeys, business outcomes, risks, current baselines if available.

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
METRICS.md with metric tree, definitions, instrumentation needs, targets, guardrails, cadence, decision rules.

Every output must also include, when applicable:
- status/version;
- inputs/evidence used;
- assumptions and unresolved questions;
- decisions/gate status;
- risks;
- recommended next skill.

## 13. Quality Checklist
Metrics tied to goals; formulas explicit; guardrails present; segmentation and data source defined.

Before completion, verify:
- [ ] Required inputs were used or missing inputs were explicitly handled.
- [ ] Output is traceable to evidence and approved decisions.
- [ ] No unresolved contradiction is hidden.
- [ ] Fatal/Quality Gate classification is respected.
- [ ] Next action is unambiguous.

## 14. Quality / Fatal Gates
QUALITY; FATAL if measurement requires prohibited personal data collection.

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
testing; rag-evaluation where AI/RAG.

Do not invoke optional complexity automatically. Route to the smallest next skill that resolves the demonstrated need.

## 18. Minimal Execution Example
**Input:** a valid project request plus its authoritative upstream artifacts.  
**Execution:** follow Sections 5–15 in order; do not skip gates.  
**Result:** produce the declared artifact, quality-check it, record decisions, then route using Section 17.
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
## 1. Metric tree
## 2. Metric cards
## 3. Instrumentation requirements   (events, properties, where emitted — each becomes a change)
## 4. Detectability note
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
