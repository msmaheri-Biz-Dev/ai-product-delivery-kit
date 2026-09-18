# Skill Maturity Coverage — v0.5.0

## Agent-Executable after deep audit — 29/42

- Product/architecture foundation (4): `product-discovery`, `prd-generation`, `architecture-design`, `rag-architecture`
- Software delivery core (6): `requirement-analysis`, `implementation-planning`, `coding`, `code-review`, `testing`, `security-review`
- RAG family newly promoted (18): `document-ingestion`, `document-processing`, `chunking-strategy`, `metadata-design`, `embedding-selection`, `vector-store-design`, `indexing`, `semantic-retrieval`, `hybrid-retrieval`, `query-rewriting`, `query-routing`, `reranking`, `context-construction`, `grounded-generation`, `citation-grounding`, `rag-evaluation`, `rag-observability`, `agentic-rag`
- Core orchestration (1): `aipdk` — selector, workflow runner, state manager, gate controller, and automatic internal-skill router.

## Executable-contract, pending deep audit — 13/42

The remaining non-RAG skills retain their v0.4 executable contract and are not claimed production-grade.

## Promotion rule

Promotion requires domain audit against `05_RULES/skill-authoring-standard.md`, contract-complete artifacts, explicit gates, and truthful evidence. Structural coverage is not production validation.
