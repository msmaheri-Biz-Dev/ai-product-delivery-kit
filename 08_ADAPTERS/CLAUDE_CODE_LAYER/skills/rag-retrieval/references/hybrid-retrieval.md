# hybrid-retrieval — method reference for `rag-retrieval`

> Former standalone skill (v0.6.0 status: Agent-Executable v0.5.0 (deep audit: RAG family)). Kept verbatim except for boilerplate now stated once in `rag-retrieval/SKILL.md`. Load this file only when `rag-retrieval` routes to this step. Skill names in routing lines below refer to the v0.7.0 skill that now contains that step (see SKILL-MAP.md).

## 1. Purpose
Combine lexical and semantic retrieval when exact terms and semantic similarity provide complementary recall.

## 2. When to Use
When baseline evaluation shows semantic-only or lexical-only misses.

## 3. When NOT to Use
Do not add hybrid complexity without measured baseline failure.

## 4. Required Inputs
Semantic retriever, lexical index/retriever, golden set, fusion budget.

## 9. Step-by-Step Execution Protocol
1. Identify failure classes expected to benefit: names, IDs, quotations, rare jargon, numbers, exact phrases.
2. Run lexical and semantic retrieval independently on same evaluation set.
3. Choose fusion method (e.g., reciprocal rank fusion or calibrated weighted fusion) and document parameters.
4. Deduplicate by chunk/source identity and preserve component scores/ranks for observability.
5. Evaluate fused Recall@k, ranking metrics, latency, and context quality against baseline.
6. Inspect regressions and query classes where hybrid hurts; allow routing/conditional use if justified.
7. Set fallback behavior if one retriever is unavailable.

## 10. Decision Rules
Adopt only if improvement is material for target queries relative to added latency/complexity.

## 12. Output Contract
Hybrid retrieval config + comparative benchmark.

## 13. Quality Checklist
Baseline comparison; fusion explicit; dedup correct; regressions/latency measured.

## 14. Quality / Fatal Gates
QUALITY; FATAL if lexical path bypasses access controls.

## 17. Next-Skill Routing
reranking; context-construction.

## 19. Deep Audit Addendum — v0.5.0
- **Personas:** primary AI Engineer (specialization: search relevance); reviewer AI Engineer (independent of the author; specialization: information retrieval).
- **Mandatory schema:** input `SEMANTIC-RESULTS + authorized sparse results + fusion config`; output `HYBRID-RESULTS` envelope with dense/sparse ranks and scores, normalization, fusion method/weights, merged rank, dedupe key, provenance, filters, and version tuple.
- **Execution loop:** authorize both paths → verify same corpus/version → retrieve → normalize → fuse → deduplicate/diversify → compare semantic baseline → emit. Stop on tuple/filter mismatch or provenance loss; pass when fusion is safe and non-regressive per policy.
- **Metrics:** nDCG@k/Recall@k delta; exact-term recall; diversity; p95 latency; unauthorized-result rate **0**.
- **Failure modes:** score-scale bias → rank fusion; duplicate dominance → stable chunk dedupe; stale sparse index → rebuild; tokenizer mismatch → lexical config revision.
- **Example:** reciprocal-rank fuse BM25 policy-code hits with semantic explanations while preserving original score tracks.
- **Gates:** `F-HYB-01` corpus/version/filter mismatch; `F-HYB-02` provenance lost; `Q-HYB-01` nDCG non-regression; `Q-HYB-02` latency budget.
- **Route:** pass → `query-rewriting`; sparse defect → `indexing`; dense defect → `semantic-retrieval`.
