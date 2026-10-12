---
name: rag-architecture
description: "AIPDK RAG skill. Design a RAG system from knowledge, retrieval, grounding, evaluation, security, and operational requirements before choosing components. Use when: For a new RAG capability or material redesign."
---

## Claude Layer Runtime
AIPDK v0.12.11. **First skill of the session: read `05_RULES/COMMON-PROTOCOL.md` once** — sections saying "Common protocol §N applies" depend on it. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs` in an installed project; in plugin mode the session-start message gives the runtime folder and the exact CLI path (`<plugin>/runtime/09_TOOLS/aipdk.mjs`); when that message is missing (some hosts do not run plugin hooks), the runtime is the `installPath` of `aipdk@aipdk-kit` in `~/.claude/plugins/installed_plugins.json` plus `/runtime`, never the `plugins/marketplaces/` clone.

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
Common protocol §1 applies.

## 6. Preconditions
Common protocol §2 applies.

## 7. Roles / Persona
Common protocol §3 applies.

## 8. Tools / Capabilities
Common protocol §4 applies.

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
Common protocol §5 applies, plus:

Baseline first; agentic complexity requires measured baseline failure. Licensing/security/data boundaries override retrieval convenience.

## 11. Evidence & Assumption Rules
Common protocol §6 applies.

## 12. Output Contract
Common protocol §7 applies, plus:

RAG-ARCHITECTURE.md + ADR + evaluation plan + source/access model.

## 13. Quality Checklist
Common protocol §8 applies, plus:

Use cases and failure behavior explicit; provenance/licensing/access covered; evaluation defined; citations possible; baseline measurable.

## 14. Quality / Fatal Gates
Common protocol §9 applies, plus:

FATAL for licensing/copyright, privacy/security/access boundaries; QUALITY for reversible retrieval/component choices.

## 15. Failure & Escalation Rules
Common protocol §10 applies.

## 16. Dependencies
Common protocol §11 applies.

## 17. Next-Skill Routing
Common protocol §11 applies, plus:

document-ingestion; metadata-design; chunking-strategy; embedding-selection.

## 18. Minimal Execution Example
See §19 Worked Example.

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
Common protocol §1 applies.

## 6. Chunk / Metadata Contract
Common protocol §2 applies.

## 7. Retrieval Baseline
Common protocol §3 applies.

## 8. Context Construction
Common protocol §4 applies.

## 9. Grounded Generation & Citation Policy

## 10. Evaluation Contract & Thresholds
Common protocol §5 applies.

## 11. Security / Privacy / Prompt-Injection Controls
Common protocol §6 applies.

## 12. Index Versioning / Freshness / Reindex
Common protocol §7 applies.

## 13. Observability / Cost / Latency
Common protocol §8 applies.

## 14. Alternatives & ADRs
Common protocol §9 applies.

## 15. Fatal / Quality Gates
Common protocol §10 applies.

## 16. Readiness
Common protocol §11 applies, plus:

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
