---
name: rag-architecture
description: "AIPDK RAG skill. Design a RAG system from knowledge, retrieval, grounding, evaluation, security, and operational requirements before choosing components. Use when: For a new RAG capability or material redesign."
---

## Claude Layer Runtime
AIPDK v0.7.0. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs`.

# Skill: rag-architecture

**Family:** RAG  
**Status:** Agent-Executable v0.4.1  
**Source of truth:** `02_SKILLS/RAG/rag-architecture/SKILL.md`

## 1. Purpose
Design a RAG system from knowledge, retrieval, grounding, evaluation, security, and operational requirements before choosing components.

## 2. When to Use
For a new RAG capability or material redesign.

## 3. When NOT to Use
Do not begin with a vector database or embedding model selection.

## 4. Required Inputs
Use cases/questions, source corpus, permissions/licensing, freshness, languages, citation needs, latency/cost, failure tolerance.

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
1. Define answer tasks and non-answer behavior: what questions are supported, unsupported, sensitive, or require refusal/escalation.
2. Inventory knowledge domains and sources; record authority, provenance, update cadence, licensing/copyright, access class.
3. Define retrieval unit and citation granularity needed to support claims.
4. Define retrieval strategy baseline: lexical/semantic/hybrid, filters, reranking, query transformation only where justified.
5. Separate knowledge domains with different trust/access/lifecycle (e.g., curated books vs personal longitudinal memory).
6. Define grounding policy: evidence threshold, conflicting sources, insufficient evidence, citation requirements.
7. Define evaluation plan before implementation: golden set, retrieval metrics, answer metrics, thresholds, regression.
8. Define security/privacy/tenant boundaries, ingestion controls, observability, cost/latency budgets, and update/reindex strategy.
9. Record architecture alternatives and gates in ADR.

## 10. Decision Rules
Baseline first; agentic complexity requires measured baseline failure. Licensing/security/data boundaries override retrieval convenience.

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
RAG-ARCHITECTURE.md + ADR + evaluation plan + source/access model.

Every output must also include, when applicable:
- status/version;
- inputs/evidence used;
- assumptions and unresolved questions;
- decisions/gate status;
- risks;
- recommended next skill.

## 13. Quality Checklist
Use cases and failure behavior explicit; provenance/licensing/access covered; evaluation defined; citations possible; baseline measurable.

Before completion, verify:
- [ ] Required inputs were used or missing inputs were explicitly handled.
- [ ] Output is traceable to evidence and approved decisions.
- [ ] No unresolved contradiction is hidden.
- [ ] Fatal/Quality Gate classification is respected.
- [ ] Next action is unambiguous.

## 14. Quality / Fatal Gates
FATAL for licensing/copyright, privacy/security/access boundaries; QUALITY for reversible retrieval/component choices.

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
document-ingestion; metadata-design; chunking-strategy; embedding-selection.

Do not invoke optional complexity automatically. Route to the smallest next skill that resolves the demonstrated need.

## 18. Minimal Execution Example
**Input:** a valid project request plus its authoritative upstream artifacts.  
**Execution:** follow Sections 5–15 in order; do not skip gates.  
**Result:** produce the declared artifact, quality-check it, record decisions, then route using Section 17.
## 19. Agent Execution Addendum — Foundational Skill

### Primary / Reviewer Personas
- **Primary:** AI Engineer
- **Required co-reviewer:** Solution Architect
- **Triggered reviewers:** Security Reviewer for private/tenant data; Product Manager for answer contract; Domain Expert for source authority.

### Architecture Decision Sequence
Do not select products/models before completing this sequence:
1. **Answer contract:** supported questions, prohibited questions, citation/grounding behavior.
2. **Knowledge domains:** authority, provenance, freshness, access, licensing, lifecycle.
3. **Evaluation contract:** golden-query classes and release thresholds.
4. **Retrieval baseline:** simplest measurable retrieval path.
5. **Context/generation contract:** evidence threshold, conflicts, no-answer behavior.
6. **Security/operations:** access enforcement, logging, reindexing, latency/cost.
7. Only then choose embeddings, stores, rerankers, models, or agentic components.

### Source Risk Matrix
For every source/domain:
`Source ID | Authority | License Status | Sensitivity | Access Scope | Freshness | Citation Locator | Ingestion Status`.
Any `License Status = unresolved` or unauthorized sensitive-data scope is a **FATAL blocker** for ingestion/publication.

### Baseline Retrieval Contract
Before hybrid/reranking/agentic features, define:
- baseline retriever;
- top-k and filtering behavior;
- golden query set;
- Recall@k target;
- no-result behavior;
- citation locator availability;
- latency/cost budget.

Complexity may be added only against a measured baseline failure class.

### Mandatory `RAG-ARCHITECTURE.md` Schema
```markdown
# RAG Architecture
## 1. Answer Contract
## 2. Supported / Unsupported Query Classes
## 3. Knowledge Domains & Source Risk Matrix
## 4. Trust / Access Boundaries
## 5. Ingestion & Processing
## 6. Chunk / Metadata Contract
## 7. Retrieval Baseline
## 8. Context Construction
## 9. Grounded Generation & Citation Policy
## 10. Evaluation Contract & Thresholds
## 11. Security / Privacy / Prompt-Injection Controls
## 12. Index Versioning / Freshness / Reindex
## 13. Observability / Cost / Latency
## 14. Alternatives & ADRs
## 15. Fatal / Quality Gates
## 16. Readiness
```

### RAG Architecture Exit Criteria
**READY for ingestion/index implementation only when:**
- every source domain has provenance/access/license status;
- answer/no-answer contract is explicit;
- evaluation set design and thresholds exist before tuning;
- baseline retrieval is defined;
- citations can resolve to required granularity;
- access controls cannot be granted by router/model discretion;
- unresolved Fatal issues are blocked, not deferred into implementation.

### Worked Miniature Example
For a system using copyrighted books plus private user history:
- Domain A: licensed/authorized book corpus, citation by edition/page/section.
- Domain B: private longitudinal user memory, user-scoped access, not cited as public authority.
- Retrieval must not merge the domains without provenance labels.
- If book ingestion rights are unresolved, the book domain remains quarantined even if PDFs are technically available.
