# semantic-retrieval — method reference for `rag-retrieval`

> Former standalone skill (v0.6.0 status: Agent-Executable v0.5.0 (deep audit: RAG family)). Kept verbatim except for boilerplate now stated once in `rag-retrieval/SKILL.md`. Load this file only when `rag-retrieval` routes to this step. Skill names in routing lines below refer to the v0.7.0 skill that now contains that step (see SKILL-MAP.md).

## 1. Purpose
Retrieve semantically relevant evidence with measured recall/precision and controlled filtering.

## 2. When to Use
As baseline semantic retriever.

## 3. When NOT to Use
Do not claim retrieval quality from anecdotal queries.

## 4. Required Inputs
Versioned index, query set/judgments, filters/access context, top-k budget.

## 9. Step-by-Step Execution Protocol
1. Normalize query while preserving names, numbers, negation, and user intent.
2. Apply authoritative access/domain/time filters before or within retrieval as designed.
3. Retrieve candidate chunks with configured similarity/top-k.
4. Log query, index version, filters, scores, chunk/source IDs, latency.
5. Evaluate Recall@k/Precision@k/MRR/nDCG as appropriate on golden queries.
6. Inspect false negatives/positives and classify causes: embedding, chunking, metadata, query, corpus gap.
7. Tune k/threshold only against evaluation data and context budget; avoid optimizing on a few examples.
8. Define no-result/low-confidence behavior.

## 10. Decision Rules
Retrieval failure is diagnosed before adding complexity. Never relax access filters to improve recall.

## 12. Output Contract
Retriever config + evaluation/failure report.

## 13. Quality Checklist
Metrics measured; failures classified; filters enforced; low-confidence behavior defined.

## 14. Quality / Fatal Gates
FATAL for unauthorized retrieval; QUALITY for threshold/k tuning.

## 17. Next-Skill Routing
hybrid-retrieval/reranking/context-construction/rag-evaluation.

## 19. Deep Audit Addendum — v0.5.0
- **Personas:** primary AI Engineer (specialization: retrieval); reviewer QA Engineer (relevance judgments) with Domain Expert where relevance needs domain knowledge.
- **Mandatory schema:** input `{query_id, query_text, user/tenant access context, index_id, retrieval_config}`; output `SEMANTIC-RESULTS` envelope with ranked candidates, raw/calibrated scores, chunk/document/source IDs, locators, applied filters, and exact version tuple.
- **Execution loop:** authorize → validate index tuple → embed query → apply mandatory filters before search → retrieve → deduplicate → validate lineage → emit. Stop on missing user context, stale index, failed filter, or provenance-free candidate; pass with authorized, traceable candidates.
- **Metrics:** Recall@k/MRR; p50/p95 latency; zero-result rate; duplicate rate; unauthorized-result rate **0**.
- **Failure modes:** semantic drift → evaluation/remediation; stale index → route indexing; tenant leak → incident/stop; score shift → recalibrate.
- **Example:** retrieve top-20 HR policy chunks for an authorized employee and retain each page locator.
- **Gates:** `F-SEM-01` ACL filter absent/fails; `F-SEM-02` lineage/version missing; `Q-SEM-01` recall baseline; `Q-SEM-02` latency SLO.
- **Route:** pass → `hybrid-retrieval`; index defect → `indexing`; config quality issue → `embedding-selection`.
