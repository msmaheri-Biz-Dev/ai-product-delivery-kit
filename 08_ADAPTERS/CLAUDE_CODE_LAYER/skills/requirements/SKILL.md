---
name: requirements
description: "AIPDK DEFINE skill. Turn an approved problem frame or request into verifiable requirements — and, for a product or large feature, an implementation-ready PRD with success metrics — without inventing product decisions. Use when: After `discovery` is READY, to define what must be built."
---

## Claude Layer Runtime
AIPDK v0.12.11. **First skill of the session: read `05_RULES/COMMON-PROTOCOL.md` once** — sections saying "Common protocol §N applies" depend on it. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs` in an installed project; in plugin mode the session-start message gives the runtime folder and the exact CLI path (`<plugin>/runtime/09_TOOLS/aipdk.mjs`); when that message is missing (some hosts do not run plugin hooks), the runtime is the `installPath` of `aipdk@aipdk-kit` in `~/.claude/plugins/installed_plugins.json` plus `/runtime`, never the `plugins/marketplaces/` clone.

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
Common protocol §1 applies.

## 6. Preconditions
Common protocol §2 applies, plus:

- Read the upstream problem frame and existing `delivery/specs/` for touched capabilities.

## 7. Roles / Persona
Common protocol §3 applies, plus:

- **Primary:** Business Analyst (requirements) with Product Manager (PRD scope and metrics)
- **Reviewer:** Solution Architect for technical constraints; Security Reviewer when sensitive data or control requirements exist; Software Engineer or AI Engineer for metric instrumentation feasibility.

## 8. Tools / Capabilities
Common protocol §4 applies, plus:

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
Common protocol §5 applies, plus:

- A requirement that cannot be verified is not complete.
- Conflicts are resolved by a decision, not by wording.
- No metric target without a definition and data source; an outcome metric without a guardrail is incomplete.
- Do not turn the PRD into a design; architecture belongs to `architecture-design`.

## 11. Evidence & Assumption Rules
Common protocol §6 applies.

## 12. Output Contract
Common protocol §7 applies, plus:

List mode: requirement table (id, requirement, class, priority, source, acceptance). PRD mode: `PRD.md` per `04_TEMPLATES/PRD.md`, plus `METRICS.md` (schema in `references/product-metrics.md`). Requirement ids are reused unchanged as `REQ-<CODE>-<NNN>` in change deltas.

## 13. Quality Checklist
Common protocol §8 applies, plus:

- [ ] Every requirement is normative, traced and verifiable.
- [ ] No unresolved conflict is hidden.
- [ ] Every MUST has acceptance.
- [ ] (PRD) goals, non-goals, release slices and gates are explicit; every metric has a card.

## 14. Quality / Fatal Gates
Common protocol §9 applies, plus:

QUALITY: owner approval of requirements/PRD scope. FATAL: requirements or metrics that need prohibited personal data or cross a legal/safety boundary.

## 15. Failure & Escalation Rules
Common protocol §10 applies.

## 16. Dependencies
Common protocol §11 applies, plus:

Upstream: `discovery`. References: `references/requirement-analysis.md`, `references/prd-generation.md`, `references/product-metrics.md`. Templates: `PRD.md`.

## 17. Next-Skill Routing
Common protocol §11 applies, plus:

`ux-design` when there is a user interface; `architecture-design` for new systems; `backlog` to slice and order the work; `change-proposal` for a single change in an existing product.

## 18. Minimal Execution Example
Frame: "couples miss booking deadlines". List mode: REQ-TRIP-010 "The system SHALL let a member add a deadline (date, label) to a trip" with scenarios for valid date, past date (rejected), non-member (403). REQ-TRIP-011 "The system SHALL show deadlines within 7 days on the trip page". Metric M-1 missed deadlines per trip (provisional target; volume too low for statistics, reported per trip). Next: `ux-design`.

## 19. Agent Execution Addendum — v0.7.0
Consolidates `requirement-analysis` (v0.4.2 audit), `prd-generation` (v0.4.1 audit) and `product-metrics` (v0.6.0 audit). Their normalization rules, completeness contract, PRD schema and readiness rubric, metric cards and exit criteria are preserved in `references/`.

### Exit Criteria
READY when every MUST requirement is normative, traced and has acceptance; conflicts are decided; (PRD) the readiness rubric passes and every metric has a complete card with a guardrail.

### Anti-patterns
Vague words left unquantified; answering product questions on the owner's behalf; PRD turned into a design; targets invented without baseline.
