# RAG Cross-Skill Contract v1.0 (v0.5.0)

This contract is mandatory for all canonical skills under `02_SKILLS/RAG/`. Since v0.7.0 the 18 pipeline **stages** below are grouped into five skills (§8); stage names remain the unit of the route, the envelope and the gates. A downstream skill MUST reject an invalid handoff. YAML examples are normative logical schemas; equivalent JSON is allowed.

## 1. Stable identity

| Entity | Pattern | Stability rule |
|---|---|---|
| source | `src_<slug>_<sha256-12>` | A distinct immutable source payload gets a distinct ID. |
| document | `doc_<source-id>_<revision>` | One normalized revision; never mutated in place. |
| chunk | `chk_<document-id>_<ordinal>_<sha256-12>` | Derived from canonical UTF-8 chunk text and stable ordinal. |
| corpus | `cor_<slug>_<semver>` | Governed corpus release. |
| index | `idx_<corpus-id>_<config-version>` | Exactly one corpus/config tuple. |
| config | `cfg_<domain>_<semver>` | Immutable configuration release. |
| evaluation dataset | `eval_<slug>_<semver>` | Questions, labels, rubric, and judge protocol are versioned together. |
| artifact | `art_<skill>_<utc>_<sha256-12>` | Immutable handoff envelope. |

Hashes use SHA-256 over canonical UTF-8 bytes. IDs are opaque to consumers. Text, normalization, chunking, embedding, ACL/filter semantics, or evaluation-label changes require a new applicable version/ID.

## 2. Mandatory artifact envelope

```yaml
artifact_id: art_<skill>_<utc>_<hash>
artifact_type: <type named by producing skill>
producer: {skill: <canonical-skill>, stage: <stage-id>, persona: <primary|reviewer>, run_id: <uuid>}
created_at: <RFC3339 UTC>
parents: [art_<id>]
version_tuple:
  corpus_id: cor_<...>
  corpus_version: <semver>
  index_id: idx_<...>|null
  index_version: <semver>|null
  config_id: cfg_<...>
  config_version: <semver>
  evaluation_dataset_id: eval_<...>|null
  evaluation_dataset_version: <semver>|null
provenance:
  source_ids: [src_<...>]
  document_ids: [doc_<...>]
  chunk_ids: [chk_<...>]
  locators: [{scheme: uri|page|section|byte|xpath|timecode, value: <string>}]
access:
  classification: public|internal|confidential|restricted
  license: <SPDX identifier or NOASSERTION>
  permitted_uses: [ingestion, retrieval, generation, evaluation]
  retention_policy: <policy-id>
  pii: none|possible|confirmed
quality:
  status: pass|conditional|fail
  fatal_gates: [{id: <gate-id>, status: pass|fail, evidence: <reference>}]
  quality_gates: [{id: <gate-id>, status: pass|waived|fail, evidence: <reference>}]
  waiver: {owner: <id>, reason: <text>, expires_at: <RFC3339>}|null
handoff:
  next_skill: <canonical-skill>|human-review|stop
  next_stage: <stage-id>|null
  required_input_type: <type>
  acceptance_evidence: [<artifact-or-metric-reference>]
```

## 3. Provenance and locators

Every retrievable excerpt and factual claim MUST trace through `chunk_id -> document_id -> source_id` and at least one human-resolvable locator. Citation rendering preserves that chain and MUST NOT invent a page, section, URI anchor, or timecode.

## 4. Access, license, and deletion

Every skill propagates the strictest inherited classification and permitted-use intersection. Unknown license (`NOASSERTION`), possible/confirmed PII, missing tenant context, or unresolved deletion request is a Fatal Gate. Deletion/tombstone events invalidate affected corpus/index versions and must be auditable.

## 5. Version compatibility and rebuild triggers

An index is valid only for its exact corpus/config/embedding tuple. Re-normalization, re-chunking, embedding-model revision, metadata/ACL-filter semantic change, source deletion, or encryption/tenant-boundary change requires a new index build. Evaluation reports identify system, corpus, index, config, model, prompt, and dataset versions.

## 6. Handoff and state machine

Producer writes the envelope; reviewer verifies schema, lineage, access, gates, metrics, and next route. `pass` may advance. `conditional` advances only with a waiver owner and expiry. `fail` routes to the named remediation skill or human review and MUST NOT silently advance. Consumers append a new artifact and retain `parents`.

## 7. End-to-end canonical route

`document-ingestion -> document-processing -> chunking-strategy -> metadata-design -> embedding-selection -> vector-store-design -> indexing -> semantic-retrieval -> hybrid-retrieval -> query-rewriting -> query-routing -> reranking -> context-construction -> grounded-generation -> citation-grounding -> rag-evaluation -> rag-observability -> agentic-rag`

`rag-architecture` is the cross-cutting source of architectural truth and was consistency-checked, not re-audited, in v0.5.0.

## 8. Stage-to-skill map (v0.7.0)

| Skill | Stages |
|---|---|
| `rag-ingestion` | document-ingestion, document-processing, chunking-strategy, metadata-design |
| `rag-indexing` | embedding-selection, vector-store-design, indexing |
| `rag-retrieval` | semantic-retrieval, hybrid-retrieval, query-rewriting, query-routing, reranking, agentic-rag |
| `rag-generation` | context-construction, grounded-generation, citation-grounding |
| `rag-evaluation` | rag-evaluation, rag-observability |

`rag-architecture` remains the cross-cutting source of architectural truth. Each stage's method is in `02_SKILLS/RAG/<skill>/references/<stage>.md`.
