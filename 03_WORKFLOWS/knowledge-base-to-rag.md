# Workflow: knowledge-base-to-rag

> **v0.5.0 contract:** Every transition in this workflow MUST use the envelope in `05_RULES/RAG-CROSS-SKILL-CONTRACT.md`. The canonical route is ordered; a failed Fatal Gate stops or routes backward to the responsible upstream skill.

`rag-architecture → [Human Gate: QUALITY — RAG architecture approval] → document-ingestion → [Human Gate: FATAL — source licensing/copyright and data/security boundaries] → document-processing → {chunking-strategy + metadata-design} → embedding-selection → vector-store-design → indexing → semantic-retrieval → [optional hybrid-retrieval] → [optional query-rewriting/query-routing] → [optional reranking] → context-construction → grounded-generation → citation-grounding → rag-evaluation → rag-observability → [agentic-rag only if evaluated baseline is insufficient] → [Human Gate: FATAL — production release with all fatal risks resolved or explicitly accepted]`

## Mandatory human gates
- RAG architecture — QUALITY unless its owning ADR identifies a fatal-risk boundary.
- Source licensing/copyright and data/security boundaries — FATAL.
- Production release — FATAL when unresolved privacy/security, safety/ethical, licensing/copyright, or irreversible production-data risk exists.

## Rule
Do not add agentic complexity before baseline RAG has an evaluation set and measured failure modes.
