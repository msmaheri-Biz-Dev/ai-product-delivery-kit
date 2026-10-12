---
name: rag-retrieval
description: "AIPDK RAG skill. Return the right authorized evidence for each query: dense retrieval as the baseline, then — only where measured failures justify it — hybrid retrieval, query rewriting, routing across indexes, reranking, and finally agentic multi-step retrieval. Use when: An index exists and queries must be answered from it."
---

## Claude Layer Runtime
AIPDK v0.12.11. **First skill of the session: read `05_RULES/COMMON-PROTOCOL.md` once** — sections saying "Common protocol §N applies" depend on it. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs` in an installed project; in plugin mode the session-start message gives the runtime folder and the exact CLI path (`<plugin>/runtime/09_TOOLS/aipdk.mjs`); when that message is missing (some hosts do not run plugin hooks), the runtime is the `installPath` of `aipdk@aipdk-kit` in `~/.claude/plugins/installed_plugins.json` plus `/runtime`, never the `plugins/marketplaces/` clone.

# Skill: rag-retrieval

**Family:** RAG
**Status:** Agent-Executable v0.7.0 (consolidated from audited skills)
**Source of truth:** `02_SKILLS/RAG/rag-retrieval/SKILL.md`

## 1. Purpose
Return the right authorized evidence for each query: dense retrieval as the baseline, then — only where measured failures justify it — hybrid retrieval, query rewriting, routing across indexes, reranking, and finally agentic multi-step retrieval.

## 2. When to Use
- An index exists and queries must be answered from it.
- Evaluation shows retrieval failures (low recall, wrong corpus, poor ranking, multi-hop questions).

## 3. When NOT to Use
- Adding hybrid, rewriting, routing, reranking or agentic steps before the dense baseline has an evaluation set and measured failure modes.
- Index or corpus versions are mixed or unknown.

## 4. Required Inputs
Index from `rag-indexing`; query set with relevance judgments; access context (user, tenant); latency and cost budgets.

## 5. Missing-Input Protocol
Common protocol §1 applies.

## 6. Preconditions
Common protocol §2 applies, plus:

- Read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` and the approved `rag-architecture` output.
- Reject any incoming envelope that fails the contract (schema, lineage, access, gates).

## 7. Roles / Persona
Common protocol §3 applies, plus:

- **Primary:** AI Engineer (specialization per stage, as written in each stage reference)
- **Reviewer:** QA Engineer (relevance judgments); AI Engineer (independent of the author; information retrieval); Business Analyst (query intent preservation); Domain Expert (domain relevance and routing boundaries); Security Reviewer (AI safety, access filters).

## 8. Tools / Capabilities
Common protocol §4 applies, plus:

Use only tools required by the stage. Never claim a model, index, dataset or metric run that did not happen.

## 9. Step-by-Step Execution Protocol
Stages, in contract order:

| # | Stage | Method reference |
|---|---|---|
| 1 | `semantic-retrieval` | `references/semantic-retrieval.md` |
| 2 | `hybrid-retrieval` *(optional — only on measured need)* | `references/hybrid-retrieval.md` |
| 3 | `query-rewriting` *(optional — only on measured need)* | `references/query-rewriting.md` |
| 4 | `query-routing` *(optional — only on measured need)* | `references/query-routing.md` |
| 5 | `reranking` *(optional — only on measured need)* | `references/reranking.md` |
| 6 | `agentic-rag` *(optional — only on measured need)* | `references/agentic-rag.md` |

For each stage that applies:
1. Load its reference; confirm its inputs are valid contract envelopes from the previous stage.
2. Run the stage's execution loop and measure its metrics against the declared thresholds.
3. Emit a contract envelope (`producer.skill: rag-retrieval`, `producer.stage: <stage>`), with lineage, version tuple and strictest inherited access.
4. Evaluate the stage's gates (below). `fail` routes to the remediation named in the stage reference — never silently advance.
5. Optional stages run only when the evaluated baseline shows the failure they address; record the before/after comparison.

## 10. Decision Rules
Common protocol §5 applies, plus:

- Measured improvement over the baseline decides; popularity and novelty do not.
- The strictest access classification and permitted-use intersection always propagate.
- Any change that the contract lists as a rebuild trigger invalidates downstream artifacts.

## 11. Evidence & Assumption Rules
Common protocol §6 applies.

## 12. Output Contract
Common protocol §7 applies, plus:

Retrieval configuration and results envelopes with original and final ranks, scores, provenance and access metadata preserved — plus the baseline comparison that justified each optional stage.

## 13. Quality Checklist
Common protocol §8 applies, plus:

- [ ] Every emitted artifact is a valid contract envelope with lineage and version tuple.
- [ ] Every applicable stage gate is evaluated with evidence.
- [ ] Optional stages are justified by a measured baseline failure.

## 14. Quality / Fatal Gates
Common protocol §9 applies, plus:

Stage gates (F = FATAL, Q = QUALITY), from the stage references:
- `semantic-retrieval`: `F-SEM-01` ACL filter absent/fails; `F-SEM-02` lineage/version missing; `Q-SEM-01` recall baseline; `Q-SEM-02` latency SLO.
- `hybrid-retrieval`: `F-HYB-01` corpus/version/filter mismatch; `F-HYB-02` provenance lost; `Q-HYB-01` nDCG non-regression; `Q-HYB-02` latency budget.
- `query-rewriting`: `F-REWRITE-01` injection executed; `F-REWRITE-02` critical intent changed; `Q-REWRITE-01` fidelity; `Q-REWRITE-02` retrieval non-regression.
- `query-routing`: `F-ROUTE-01` unauthorized corpus; `F-ROUTE-02` missing version/health; `Q-ROUTE-01` accuracy threshold; `Q-ROUTE-02` abstain path tested.
- `reranking`: `F-RERANK-01` mixed/unauthorized candidates; `F-RERANK-02` lineage lost; `Q-RERANK-01` nDCG non-regression; `Q-RERANK-02` latency/cost budget.
- `agentic-rag`: `F-AGENT-01` unauthorized tool/action; `F-AGENT-02` ungrounded claim/result; `F-AGENT-03` budget/approval bypass; `Q-AGENT-01` replay; `Q-AGENT-02` safety suite.

## 15. Failure & Escalation Rules
Common protocol §10 applies.

## 16. Dependencies
Common protocol §11 applies, plus:

Contract: `05_RULES/RAG-CROSS-SKILL-CONTRACT.md`. Architecture: `rag-architecture`. Stage references: `references/semantic-retrieval.md`, `references/hybrid-retrieval.md`, `references/query-rewriting.md`, `references/query-routing.md`, `references/reranking.md`, `references/agentic-rag.md`.

## 17. Next-Skill Routing
Common protocol §11 applies, plus:

`rag-generation`. A stage failure routes to the remediation named in its reference.

## 18. Minimal Execution Example
Baseline dense retrieval: Recall@10 0.82 but keyword-heavy policy codes fail (e.g. "HR-17b"). Hybrid (BM25 + dense, RRF) lifts those queries to 0.93 without regression elsewhere → adopted. Rewriting tested and rejected (no gain). Reranker adopted for top-20 → top-6 (nDCG@6 +0.09, p95 +120 ms within budget). Agentic retrieval not added: no multi-hop failures measured.

## 19. Deep Audit Addendum — v0.7.0
Consolidates the v0.5.0 deep-audited stage skills `semantic-retrieval`, `hybrid-retrieval`, `query-rewriting`, `query-routing`, `reranking`, `agentic-rag`. Each stage's personas, mandatory schema, execution loop, metrics, failure modes, example, gates and route are preserved verbatim in its reference file; the stage names remain the canonical route of `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` §7.

### Exit Criteria
Every applicable stage emitted a passing (or waived, with owner and expiry) envelope; no FATAL stage gate is failing.

### Anti-patterns
Skipping the baseline; mixing version tuples; losing lineage between stages; broadening access through filters or routing.
