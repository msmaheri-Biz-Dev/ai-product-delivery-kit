# vector-store-design — method reference for `rag-indexing`

> Former standalone skill (v0.6.0 status: Agent-Executable v0.5.0 (deep audit: RAG family)). Kept verbatim except for boilerplate now stated once in `rag-indexing/SKILL.md`. Load this file only when `rag-indexing` routes to this step. Skill names in routing lines below refer to the v0.7.0 skill that now contains that step (see SKILL-MAP.md).

## 1. Purpose
Design vector/index storage around retrieval, filtering, scale, access control, versioning, and operations.

## 2. When to Use
After retrieval and embedding requirements are known.

## 3. When NOT to Use
Do not select a store only because it is already fashionable/available.

## 4. Required Inputs
Corpus size/growth, embedding dimensions, query load, filters, tenancy/access, latency/SLA, deployment constraints.

## 9. Step-by-Step Execution Protocol
1. Estimate vector count, dimensions, metadata footprint, growth, write/update patterns, and query concurrency.
2. Define required similarity/index type, metadata filtering, namespaces/tenancy, hybrid support, deletion/update semantics.
3. Evaluate candidate stores against latency, recall controls, operational burden, backup, cost, portability, and security.
4. Define index/version naming, blue/green reindex strategy, alias/switch mechanism, and rollback.
5. Define authorization enforcement location and verify filtering cannot be bypassed by retrieval path.
6. Define monitoring: query latency, errors, index freshness, vector count, filter selectivity, storage growth.
7. Benchmark representative workload before final selection where scale matters.

## 10. Decision Rules
Access control and lifecycle are first-class requirements; approximate search tuning must be measured.

## 12. Output Contract
VECTOR-STORE-DESIGN.md + ADR + capacity/version/operations plan.

## 13. Quality Checklist
Capacity estimated; filters/access supported; version/reindex/rollback defined; workload benchmarked where needed.

## 14. Quality / Fatal Gates
FATAL for tenant/access isolation failures; QUALITY for store/index choice.

## 17. Next-Skill Routing
indexing.

## 19. Deep Audit Addendum — v0.5.0
- **Personas:** primary AI Engineer (specialization: search platform); reviewer Security Reviewer with Solution Architect (tenancy, access and topology).
- **Mandatory schema:** input `EMBEDDING-DECISION + metadata schema + scale/SLO/tenancy`; output `VECTOR-STORE-DESIGN` envelope with collection mapping, dimension/distance, filters, isolation, encryption, retention/deletion, backup/restore, capacity, and `cfg_vector-store_<semver>`.
- **Execution loop:** map schema → choose topology → enforce tenant/ACL filters → validate metric/dimension → load/isolation test → backup/restore drill → threat review → version. Stop on cross-tenant visibility, unsupported filters, or dimension mismatch; pass with demonstrated isolation and recovery.
- **Metrics:** ACL/isolation tests **100%**; p95 query latency; ingestion throughput; RTO/RPO; delete propagation time.
- **Failure modes:** namespace bleed → physical/logical isolation; stale deletes → tombstone/rebuild; wrong metric → reject config; unencrypted backup → block.
- **Example:** configure a per-corpus cosine collection with mandatory tenant/classification filters and tested restore.
- **Gates:** `F-VS-01` dimension/metric mismatch; `F-VS-02` isolation/encryption failure; `Q-VS-01` SLO load test; `Q-VS-02` recovery drill.
- **Route:** pass → `indexing`; schema/filter issue → `metadata-design`; embedding mismatch → `embedding-selection`.
