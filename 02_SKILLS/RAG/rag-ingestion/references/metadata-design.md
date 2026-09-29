# metadata-design — method reference for `rag-ingestion`

> Former standalone skill (v0.6.0 status: Agent-Executable v0.5.0 (deep audit: RAG family)). Kept verbatim except for boilerplate now stated once in `rag-ingestion/SKILL.md`. Load this file only when `rag-ingestion` routes to this step. Skill names in routing lines below refer to the v0.7.0 skill that now contains that step (see SKILL-MAP.md).

## 1. Purpose
Define metadata that supports provenance, filtering, authorization, lifecycle, retrieval quality, and evaluation without leaking sensitive information.

## 2. When to Use
Before indexing and whenever new source/domain/access dimensions appear.

## 3. When NOT to Use
Do not add metadata fields with no retrieval/governance purpose.

## 4. Required Inputs
Source manifest, document structure, access model, query/filter needs, citation requirements.

## 9. Step-by-Step Execution Protocol
1. Define stable identifiers: source_id, document_id, chunk_id, parent_id/version.
2. Define provenance fields: title, author/publisher, edition/date, page/section/locator, ingestion/processing version.
3. Define retrieval fields: domain, document type, language, topics/tags only when generated reliably.
4. Define governance fields: license status, sensitivity, tenant/user scope, retention, allowed uses.
5. Define temporal fields for freshness/effective dates where answers depend on time.
6. Specify field type, cardinality, source of truth, required/optional, generation method, and update semantics.
7. Separate filterable authoritative metadata from LLM-inferred enrichment; label inferred fields with confidence.
8. Test metadata filters against representative queries and access-control cases.

## 10. Decision Rules
Authorization metadata must be authoritative, never inferred by an LLM.

## 12. Output Contract
METADATA-SCHEMA.md + examples + validation rules.

## 13. Quality Checklist
Every field has purpose/source/type; access/provenance mandatory; inferred vs authoritative separated; filters tested.

## 14. Quality / Fatal Gates
FATAL for access-control/privacy metadata design errors; QUALITY for retrieval enrichment.

## 17. Next-Skill Routing
indexing; semantic/hybrid retrieval.

## 19. Deep Audit Addendum — v0.5.0
- **Personas:** primary AI Engineer (specialization: metadata modeling); reviewer Security Reviewer (access filters and classification).
- **Mandatory schema:** input `CHUNK-SET + source/document manifests + ACL policy`; output `METADATA-SCHEMA-AND-RECORDS` envelope with typed dictionary, required/filterable fields, enums, inheritance rules, schema version, and records containing all stable IDs, versions, locators, license, classification, tenant, retention, and PII.
- **Execution loop:** derive query/filter/audit needs → type fields → define inheritance/default prohibition → materialize records → validate → adversarial ACL-filter tests → publish schema. Stop if metadata can broaden access or provenance cannot render; pass at 100% mandatory completeness.
- **Metrics:** required-field completeness **100%**; ACL/filter tests **100%**; invalid enum/null rate; schema-drift rate.
- **Failure modes:** free-text ACL → typed enum/policy ID; schema drift → new config version; sensitive facet leak → non-display/filter-only; missing tenant → reject.
- **Example:** every chunk gets `classification=internal`, tenant, permitted uses, corpus version, and page/section locator.
- **Gates:** `F-META-01` ACL/license/lineage missing; `F-META-02` filter broadens access; `Q-META-01` registry approval; `Q-META-02` contract tests pass.
- **Route:** pass → `embedding-selection`; source/access defect → responsible upstream skill.
