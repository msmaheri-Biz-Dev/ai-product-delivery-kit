# Skill Map

> **SPEC v0.6.0:** Code-changing work runs inside a change folder per `05_RULES/SPEC-CHANGE-CONTRACT.md`; start with `$deliver`.

> **RAG v0.5.0:** All canonical RAG skills MUST exchange artifacts through `05_RULES/RAG-CROSS-SKILL-CONTRACT.md`; see `RAG-FAMILY-DEEP-AUDIT-v0.5.0.md` and `SKILL-COVERAGE-v0.5.0.md`.

| Family | Skill | Primary purpose |
|---|---|---|
| PRODUCT | `$product-discovery` | Frame evidence-backed product opportunities. |
| PRODUCT | `$problem-framing` | Convert a vague idea into a bounded problem statement. |
| PRODUCT | `$requirement-analysis` | Derive functional/non-functional requirements and business rules. |
| PRODUCT | `$prd-generation` | Create an implementation-ready PRD without inventing product decisions. |
| PRODUCT | `$user-story-generation` | Transform approved requirements into thin, testable delivery slices. |
| PRODUCT | `$backlog-prioritization` | Prioritize backlog using value, urgency, risk, dependency and effort evidence. |
| PRODUCT | `$product-metrics` | Define outcome, leading, guardrail and operational metrics. |
| ENGINEERING | `$architecture-design` | Design solution architecture and document material trade-offs. |
| ENGINEERING | `$database-design` | Design data model, lifecycle, integrity and access patterns. |
| ENGINEERING | `$api-design` | Design stable APIs/contracts with errors, auth and versioning. |
| ENGINEERING | `$implementation-planning` | Decompose approved architecture into dependency-aware increments. |
| ENGINEERING | `$coding` | Implement an approved slice with tests and documentation. |
| ENGINEERING | `$code-review` | Review correctness, maintainability, security and test adequacy. |
| ENGINEERING | `$testing` | Create and execute risk-based verification. |
| ENGINEERING | `$security-review` | Perform threat/risk review before release. |
| ENGINEERING | `$deployment` | Prepare and execute controlled deployment with rollback. |
| RAG | `$rag-architecture` | Design end-to-end RAG architecture and evaluation strategy. |
| RAG | `$document-ingestion` | Build reliable source acquisition and provenance capture. |
| RAG | `$document-processing` | Normalize, parse and clean source content while preserving structure. |
| RAG | `$chunking-strategy` | Select and validate chunk boundaries for retrieval tasks. |
| RAG | `$metadata-design` | Design metadata for filtering, provenance, security and retrieval. |
| RAG | `$embedding-selection` | Select embedding approach using corpus/query evaluation rather than popularity. |
| RAG | `$vector-store-design` | Design index/storage topology, namespaces, filters and lifecycle. |
| RAG | `$indexing` | Implement reproducible indexing with versioning and integrity checks. |
| RAG | `$semantic-retrieval` | Implement and tune dense semantic retrieval. |
| RAG | `$hybrid-retrieval` | Combine lexical and semantic retrieval where corpus/query behavior warrants it. |
| RAG | `$query-rewriting` | Rewrite/decompose queries only when it improves retrieval while preserving intent. |
| RAG | `$query-routing` | Route queries across knowledge domains/indexes/tools. |
| RAG | `$reranking` | Rerank retrieved candidates to improve context relevance. |
| RAG | `$context-construction` | Construct bounded, deduplicated, provenance-rich model context. |
| RAG | `$grounded-generation` | Generate answers constrained by retrieved evidence and uncertainty policy. |
| RAG | `$citation-grounding` | Map answer claims to source passages and validate citation support. |
| RAG | `$rag-evaluation` | Evaluate retrieval and generation separately with representative test sets. |
| RAG | `$rag-observability` | Instrument retrieval/generation quality, latency, cost and failures. |
| RAG | `$agentic-rag` | Add planning/tool-use/multi-hop retrieval only where baseline RAG is insufficient. |
| DELIVERY | `$deliver` | Single entrypoint: find/create the change, pick the workflow, advance stage by stage, stop at gates. |
| DELIVERY | `$project-bootstrap` | Initialize a new product with context, repo conventions and workflow state. |
| DELIVERY | `$decision-management` | Capture material decisions and consequences. |
| DELIVERY | `$documentation` | Keep product/engineering documentation consistent with current decisions. |
| DELIVERY | `$release-management` | Assemble release evidence and coordinate approval. |
| DELIVERY | `$handoff` | Create a continuation-safe project handoff. |
| DELIVERY | `$lessons-learned` | Convert project experience into reusable patterns without leaking project-specific facts into skills. |
| SPEC | `$spec-baseline` | Capture current observed behavior of one capability as a verified spec (brownfield). |
| SPEC | `$clarify` | Resolve ambiguities in a change with the fewest high-value owner questions. |
| SPEC | `$change-proposal` | Create the on-disk change unit: why, spec deltas, risk, gates, state. |
| SPEC | `$change-archive` | Merge shipped deltas into specs and archive the change. |
