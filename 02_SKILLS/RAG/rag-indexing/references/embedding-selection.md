# embedding-selection — method reference for `rag-indexing`

> Former standalone skill (v0.6.0 status: Agent-Executable v0.5.0 (deep audit: RAG family)). Kept verbatim except for boilerplate now stated once in `rag-indexing/SKILL.md`. Load this file only when `rag-indexing` routes to this step. Skill names in routing lines below refer to the v0.7.0 skill that now contains that step (see SKILL-MAP.md).

## 1. Purpose
Select an embedding approach using corpus/query language, domain, dimensions, cost, latency, deployment, and measured retrieval quality.

## 2. When to Use
Before semantic indexing or when changing embedding model.

## 3. When NOT to Use
Do not select by leaderboard alone.

## 4. Required Inputs
Representative corpus/query set, languages, privacy/deployment constraints, vector-store limits, evaluation metrics.

## 9. Step-by-Step Execution Protocol
1. Define evaluation dataset with relevant document/chunk judgments and hard negatives.
2. Shortlist models compatible with language/domain, input length, licensing, privacy, hosting, dimensions, and cost.
3. Normalize preprocessing consistently and document query/document prefix requirements.
4. Benchmark Recall@k, MRR/nDCG or task-relevant retrieval metrics plus latency/index size/cost.
5. Inspect semantic failure classes: names, numbers, rare terms, multilingual, domain jargon.
6. Evaluate effect with/without lexical hybrid before attributing all failures to embeddings.
7. Choose model and record version; define re-embedding trigger and migration implications.

## 10. Decision Rules
Choose measured task fit, not popularity. A model change is an index-version change.

## 12. Output Contract
EMBEDDING-DECISION.md + benchmark + model/version/config.

## 13. Quality Checklist
Representative evaluation; hard negatives; operational constraints included; version/reindex plan explicit.

## 14. Quality / Fatal Gates
QUALITY; FATAL if model/provider violates data/privacy/licensing constraints.

## 17. Next-Skill Routing
vector-store-design; indexing.

## 19. Deep Audit Addendum — v0.5.0
- **Personas:** primary AI Engineer (specialization: ML retrieval); reviewer Solution Architect (model governance, cost and lock-in).
- **Mandatory schema:** input `METADATA-SCHEMA-AND-RECORDS + language/domain profile + privacy/latency/cost constraints + eval dataset`; output `EMBEDDING-DECISION` envelope with provider/model/version, dimensions, normalization, input limit, data residency, benchmark table, fallback, and `cfg_embedding_<semver>`.
- **Execution loop:** freeze constraints/dataset → shortlist → validate data handling/license → benchmark slices → compare quality/latency/cost → select/fallback → lock version. Stop on unapproved egress, unsupported language, no version pin, or absent evidence; pass only against predeclared thresholds.
- **Metrics:** Recall@k/nDCG@k by slice; truncation rate; p95 latency; cost/1k chunks; error rate.
- **Failure modes:** dimension mismatch → reject; silent model revision → pin/re-evaluate; language bias → slice failure; truncation → chunk/config remediation.
- **Example:** choose a multilingual model after `eval_hr_1.0.0` meets Recall@10 and latency policy; issue new embedding config.
- **Gates:** `F-EMB-01` policy/egress violation; `F-EMB-02` unversioned model/eval; `Q-EMB-01` retrieval target; `Q-EMB-02` cost/latency budget.
- **Route:** pass → `vector-store-design`; retrieval gap → `chunking-strategy`/`metadata-design`.
