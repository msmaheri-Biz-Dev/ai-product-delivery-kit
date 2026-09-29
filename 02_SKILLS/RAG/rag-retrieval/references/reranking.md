# reranking — method reference for `rag-retrieval`

> Former standalone skill (v0.6.0 status: Agent-Executable v0.5.0 (deep audit: RAG family)). Kept verbatim except for boilerplate now stated once in `rag-retrieval/SKILL.md`. Load this file only when `rag-retrieval` routes to this step. Skill names in routing lines below refer to the v0.7.0 skill that now contains that step (see SKILL-MAP.md).

## 1. Purpose
Improve ordering and evidence density of retrieved candidates before context construction.

## 2. When to Use
When candidate recall is acceptable but top-ranked relevance/context precision is insufficient.

## 3. When NOT to Use
Do not rerank a poor-recall candidate set and expect missing evidence to appear.

## 4. Required Inputs
Candidate results, query, reranker options, golden judgments, latency budget.

## 9. Step-by-Step Execution Protocol
1. Confirm baseline candidate recall is adequate at rerank depth.
2. Shortlist rerankers compatible with language/domain/privacy/cost.
3. Rerank a fixed candidate pool and preserve original rank/score.
4. Evaluate nDCG/MRR/Precision@k/context precision and downstream answer quality.
5. Measure latency/cost and failure behavior.
6. Inspect false promotions/demotions, especially near-duplicate chunks and contradictory sources.
7. Set rerank depth/top-n and bypass/fallback policy.

## 10. Decision Rules
Adopt only when ranking/answer improvement justifies operational cost.

## 12. Output Contract
Reranker config + comparative evaluation.

## 13. Quality Checklist
Candidate recall checked; downstream impact measured; latency/cost known; fallback defined.

## 14. Quality / Fatal Gates
QUALITY; FATAL if external reranker violates data policy.

## 17. Next-Skill Routing
context-construction.

## 19. Deep Audit Addendum — v0.5.0
- **Personas:** primary AI Engineer (specialization: ranking); reviewer QA Engineer (relevance judgments) with Domain Expert where relevance needs domain knowledge.
- **Mandatory schema:** input `ROUTE-DECISION + candidate set + query + reranker config/model version`; output `RERANKED-RESULTS` envelope with original/new rank, model score, cutoff/diversity rationale, retained provenance/access, and version tuple.
- **Execution loop:** validate route/candidates → policy-check model → score → calibrate/cut/diversify → compare baseline → retain full lineage → emit. Stop on mixed tuples, prohibited data transfer, or provenance loss; pass when critical quality is non-regressive and budget holds.
- **Metrics:** nDCG@k/MRR/Precision@k; calibration error; diversity; p95 latency; cost/query.
- **Failure modes:** position bias → shuffled calibration; narrow top-k → recall guard; model drift → pin/re-evaluate; score collapse → fallback original rank.
- **Example:** cross-encode 20 authorized candidates, retain six evidence chunks and their page locators.
- **Gates:** `F-RERANK-01` mixed/unauthorized candidates; `F-RERANK-02` lineage lost; `Q-RERANK-01` nDCG non-regression; `Q-RERANK-02` latency/cost budget.
- **Route:** pass → `context-construction`; failure → `hybrid-retrieval` or model/config owner.
