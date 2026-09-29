---
name: requirements
description: "AIPDK DEFINE skill. Turn an approved problem frame or request into verifiable requirements — and, for a product or large feature, an implementation-ready PRD with success metrics — without inventing product decisions. Use when: After `discovery` is READY, to define what must be built."
---

## Claude Layer Runtime
AIPDK v0.7.0. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs`.

# Skill: requirements

**Family:** DEFINE  
**Status:** Agent-Executable v0.7.0 (consolidated from audited skills)  
**Source of truth:** `02_SKILLS/DEFINE/requirements/SKILL.md`

## 1. Purpose
Turn an approved problem frame or request into verifiable requirements — and, for a product or large feature, an implementation-ready PRD with success metrics — without inventing product decisions.

## 2. When to Use
- After `discovery` is READY, to define what must be built.
- When an existing request has requirements that are vague, conflicting or unverifiable.
- When success must be made measurable (metrics and guardrails).

## 3. When NOT to Use
- A single behavior change in an existing product: write the requirement directly as a delta in `change-proposal`.
- The problem itself is still unclear — go back to `discovery`.

## 4. Required Inputs
Problem frame or request; users and scenarios; constraints; existing decisions and specs; known metrics and baselines.

## 5. Missing-Input Protocol
Before execution, classify missing information as:
- **BLOCKING:** execution would be unsafe, invalid, or would cross a Fatal Gate. Stop and ask the human owner.
- **MATERIAL:** it can change scope, architecture, evaluation, or output quality. Ask if it cannot be resolved from authoritative project evidence.
- **NON-BLOCKING:** proceed with an explicitly labeled assumption and record it in the output.

Never silently convert missing information into fact.

## 6. Preconditions
- Load the active project `CONTEXT.md`, applicable `DECISIONS.md`, and current `HANDOFF.md`.
- Create/update task tracking before executing the skill.
- Read the upstream problem frame and existing `delivery/specs/` for touched capabilities.
- Check for unresolved Fatal Gates relevant to the work.

## 7. Roles / Persona
- **Primary:** Business Analyst (requirements) with Product Manager (PRD scope and metrics)
- **Reviewer:** Solution Architect for technical constraints; Security Reviewer when sensitive data or control requirements exist; Software Engineer or AI Engineer for metric instrumentation feasibility.

## 8. Tools / Capabilities
Use only tools required to obtain authoritative evidence. Never claim a baseline or metric value that was not measured.

## 9. Step-by-Step Execution Protocol
Choose the depth first:

| Mode | When | Output |
|---|---|---|
| **list** | a feature with an approved frame, no product-level decisions | requirement list with acceptance |
| **prd** | new product or large feature needing scope, release plan and metrics | full PRD |

1. **Extract and normalize** candidate requirements: stable ids, actor + condition + behavior + observable result, SHALL/MUST; remove unquantified vague words. (details: `references/requirement-analysis.md`)
2. **Classify** each (functional, business rule, data, integration, UX, operational, security/privacy, compliance, NFR) and trace it to a source or decision.
3. **Detect** duplicates, conflicts, gaps, hidden dependencies; model edge cases, state transitions, permissions and failure behavior.
4. **Acceptance:** every MUST requirement gets a WHEN/THEN scenario or verification method; priorities MUST/SHOULD/COULD, undecided priorities flagged — not guessed.
5. **PRD mode only:** assemble the PRD (`04_TEMPLATES/PRD.md`) with goals, non-goals, scenarios, NFRs, release slices, risks and gates; readiness rubric in `references/prd-generation.md`.
6. **Metrics (PRD mode, or when success must be measured):** metric tree, one card per metric, detectability and Goodhart checks, decision rules. (details: `references/product-metrics.md`)

## 10. Decision Rules
- A requirement that cannot be verified is not complete.
- Conflicts are resolved by a decision, not by wording.
- No metric target without a definition and data source; an outcome metric without a guardrail is incomplete.
- Do not turn the PRD into a design; architecture belongs to `architecture-design`.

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
List mode: requirement table (id, requirement, class, priority, source, acceptance). PRD mode: `PRD.md` per `04_TEMPLATES/PRD.md`, plus `METRICS.md` (schema in `references/product-metrics.md`). Requirement ids are reused unchanged as `REQ-<CODE>-<NNN>` in change deltas.

Every output must also include, when applicable:
- status/version;
- inputs/evidence used;
- assumptions and unresolved questions;
- decisions/gate status;
- risks;
- recommended next skill.

## 13. Quality Checklist
Before completion, verify:
- [ ] Every requirement is normative, traced and verifiable.
- [ ] No unresolved conflict is hidden.
- [ ] Every MUST has acceptance.
- [ ] (PRD) goals, non-goals, release slices and gates are explicit; every metric has a card.
- [ ] Next action is unambiguous.

## 14. Quality / Fatal Gates
QUALITY: owner approval of requirements/PRD scope. FATAL: requirements or metrics that need prohibited personal data or cross a legal/safety boundary.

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
Upstream: `discovery`. References: `references/requirement-analysis.md`, `references/prd-generation.md`, `references/product-metrics.md`. Templates: `PRD.md`.

## 17. Next-Skill Routing
`ux-design` when there is a user interface; `architecture-design` for new systems; `backlog` to slice and order the work; `change-proposal` for a single change in an existing product.

Do not invoke optional complexity automatically. Route to the smallest next skill that resolves the demonstrated need.

## 18. Minimal Execution Example
Frame: "couples miss booking deadlines". List mode: REQ-TRIP-010 "The system SHALL let a member add a deadline (date, label) to a trip" with scenarios for valid date, past date (rejected), non-member (403). REQ-TRIP-011 "The system SHALL show deadlines within 7 days on the trip page". Metric M-1 missed deadlines per trip (provisional target; volume too low for statistics, reported per trip). Next: `ux-design`.

## 19. Agent Execution Addendum — v0.7.0
Consolidates `requirement-analysis` (v0.4.2 audit), `prd-generation` (v0.4.1 audit) and `product-metrics` (v0.6.0 audit). Their normalization rules, completeness contract, PRD schema and readiness rubric, metric cards and exit criteria are preserved in `references/`.

### Exit Criteria
READY when every MUST requirement is normative, traced and has acceptance; conflicts are decided; (PRD) the readiness rubric passes and every metric has a complete card with a guardrail.

### Anti-patterns
Vague words left unquantified; answering product questions on the owner's behalf; PRD turned into a design; targets invented without baseline.
