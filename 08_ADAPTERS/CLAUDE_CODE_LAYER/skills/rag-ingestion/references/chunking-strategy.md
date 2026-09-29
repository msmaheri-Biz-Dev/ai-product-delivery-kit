# chunking-strategy — method reference for `rag-ingestion`

> Former standalone skill (v0.6.0 status: Agent-Executable v0.5.0 (deep audit: RAG family)). Kept verbatim except for boilerplate now stated once in `rag-ingestion/SKILL.md`. Load this file only when `rag-ingestion` routes to this step. Skill names in routing lines below refer to the v0.7.0 skill that now contains that step (see SKILL-MAP.md).

## 1. Purpose
Choose and validate retrieval units that preserve semantic coherence and source traceability while fitting model/index constraints.

## 2. When to Use
Before indexing or when retrieval failures indicate poor chunk boundaries.

## 3. When NOT to Use
Do not default to fixed token windows without corpus/task evaluation.

## 4. Required Inputs
Processed corpus, query/use-case examples, model context constraints, citation granularity, document structure.

## 9. Step-by-Step Execution Protocol
1. Characterize corpus structures and expected answer granularity.
2. Generate candidate strategies: structural/semantic, paragraph/section, sliding window, parent-child/hierarchical, specialized table/code handling.
3. Define chunk identity and mandatory inherited metadata/locators.
4. Set size/overlap ranges as hypotheses, not constants; prevent overlap from inflating evaluation.
5. Create representative query set and compare strategies on retrieval relevance, completeness, citation precision, index size/latency.
6. Inspect boundary failures: split definitions, orphan context, mixed topics, heading loss, table fragmentation.
7. Choose strategy per document class if one global strategy is inferior.
8. Version chunking policy so reindexing is reproducible.

## 10. Decision Rules
Optimize for task retrieval and citation support, not a universal chunk size.

## 12. Output Contract
CHUNKING-POLICY.md + benchmark results + versioned chunk schema.

## 13. Quality Checklist
Measured against representative queries; locators preserved; boundary failure inspected; policy reproducible.

## 14. Quality / Fatal Gates
QUALITY.

## 17. Next-Skill Routing
metadata-design; indexing.

## 19. Deep Audit Addendum — v0.5.0
- **Personas:** primary AI Engineer (specialization: retrieval); reviewer Domain Expert (source structure and meaning).
- **Mandatory schema:** input `NORMALIZED-DOCUMENT-SET + query/evaluation profile + cfg_chunking`; output `CHUNK-SET` envelope with `chunk_id`, parent `document_id`, ordinal, canonical hash, text, token count, overlap, structural path, locators, and inherited access.
- **Execution loop:** profile structures → propose boundaries → chunk → attach parent/locator → hash → inspect boundary samples → measure distribution/retrieval proxy → version config. Stop on orphan chunks, lost qualifiers, empty/header-only chunks, or prohibited content; pass with stable IDs and complete locators.
- **Metrics:** orphan rate **0**; locator coverage **100%**; token-length p50/p95; duplicate/overlap inflation; boundary sample score.
- **Failure modes:** severed context → structural boundary; excessive overlap → reduce/config version; unstable ordinal → deterministic traversal; lost citation → reprocess locator map.
- **Example:** split policy §2 by heading/paragraph; `chk_<doc>_0007_<hash>` retains page 4 and §2.1.
- **Gates:** `F-CHUNK-01` orphan/unlocatable chunk; `F-CHUNK-02` nondeterministic ID; `Q-CHUNK-01` length distribution; `Q-CHUNK-02` boundary sample accepted.
- **Route:** pass → `metadata-design`; locator defect → `document-processing`.
