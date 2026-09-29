# indexing — method reference for `rag-indexing`

> Former standalone skill (v0.6.0 status: Agent-Executable v0.5.0 (deep audit: RAG family)). Kept verbatim except for boilerplate now stated once in `rag-indexing/SKILL.md`. Load this file only when `rag-indexing` routes to this step. Skill names in routing lines below refer to the v0.7.0 skill that now contains that step (see SKILL-MAP.md).

## 1. Purpose
Build a reproducible, versioned searchable index from validated chunks and metadata.

## 2. When to Use
After chunk/metadata/embedding decisions.

## 3. When NOT to Use
Do not mutate production index irreversibly without versioning/rollback.

## 4. Required Inputs
Chunks, metadata schema, embedding config, vector/search store, index version policy.

## 9. Step-by-Step Execution Protocol
1. Validate chunk and metadata schema; reject/quarantine invalid records.
2. Generate embeddings with pinned model/config and capture failures/retries.
3. Write to a new versioned index; never overwrite the only known-good index during rebuild.
4. Verify counts, duplicates, missing vectors, metadata completeness, source coverage, and authorization fields.
5. Run smoke retrieval on known queries and compare expected source coverage.
6. Record build manifest: source versions, processing/chunking/embedding versions, timestamp, counts, checksums where useful.
7. Promote/switch alias only after evaluation threshold and gate approval; retain rollback target.

## 10. Decision Rules
Index promotion is separate from index build. Partial failed builds are not promoted.

## 12. Output Contract
Index version + INDEX-MANIFEST + validation report.

## 13. Quality Checklist
Reproducible versions; counts reconcile; access metadata present; smoke retrieval passes; rollback available.

## 14. Quality / Fatal Gates
FATAL for access/licensing leakage or destructive production replacement; QUALITY for promotion after normal eval.

## 17. Next-Skill Routing
semantic-retrieval; hybrid-retrieval; rag-evaluation.

## 19. Deep Audit Addendum — v0.5.0
- **Personas:** primary AI Engineer (specialization: indexing); reviewer Software Engineer (specialization: release and reproducibility).
- **Mandatory schema:** input `CHUNK-SET + metadata records + embedding/vector-store configs`; output `INDEX-BUILD-REPORT` envelope with `index_id`, exact corpus/config/embedding tuple, admitted/rejected counts, failures, build checksum, snapshot, and rollback pointer.
- **Execution loop:** validate tuple → embed → idempotent upsert → reconcile counts → test filters/lineage/vector samples → snapshot → atomically publish. Stop on mixed versions, partial build, or ACL mismatch; pass when every admitted chunk appears exactly once and rollback is usable.
- **Metrics:** completeness **100% of admitted set**; duplicate rate **0**; failed-upsert rate; build time; deletion reconciliation; sample-vector validity.
- **Failure modes:** partial refresh → keep old alias; mixed embeddings → rebuild; stale delete → tombstone/reconcile; duplicate IDs → reject source set.
- **Example:** build `idx_cor_policy_1.2.0_cfg_1.0.0`, reconcile all chunk IDs, verify sample locators, then swap alias.
- **Gates:** `F-IDX-01` version tuple mixed; `F-IDX-02` incomplete/non-idempotent build; `Q-IDX-01` reconciliation; `Q-IDX-02` rollback tested.
- **Route:** pass → `semantic-retrieval`; data defect → `metadata-design`/`chunking-strategy`.
