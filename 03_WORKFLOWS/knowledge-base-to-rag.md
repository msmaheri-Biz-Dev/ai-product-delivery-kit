# Workflow: knowledge-base-to-rag

> Every transition MUST use the envelope in `05_RULES/RAG-CROSS-SKILL-CONTRACT.md`. The 18 stages keep their canonical order (contract §7); v0.7.0 groups them into five skills. A failed Fatal Gate stops or routes backward to the stage responsible.

`rag-architecture → [Human Gate: QUALITY — RAG architecture approval] → rag-ingestion (document-ingestion → [Human Gate: FATAL — source licensing/copyright and data/security boundaries] → document-processing → chunking-strategy + metadata-design) → rag-indexing (embedding-selection → vector-store-design → indexing) → rag-retrieval (semantic-retrieval → [optional, on measured need: hybrid-retrieval, query-rewriting, query-routing, reranking] → [agentic-rag only if the evaluated baseline is insufficient]) → rag-generation (context-construction → grounded-generation → citation-grounding) → rag-evaluation (rag-evaluation → rag-observability) → [Human Gate: FATAL — production release with all fatal risks resolved or explicitly accepted] → release`

## Mandatory human gates
- RAG architecture — QUALITY unless its owning ADR identifies a fatal-risk boundary.
- Source licensing/copyright and data/security boundaries — FATAL.
- Production release — FATAL when unresolved privacy/security, safety/ethical, licensing/copyright, or irreversible production-data risk exists.

## Rule
Do not add agentic complexity before baseline RAG has an evaluation set and measured failure modes.
