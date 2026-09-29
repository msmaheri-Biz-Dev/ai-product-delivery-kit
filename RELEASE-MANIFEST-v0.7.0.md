# Release Manifest — v0.7.0

## Lineage
- Current release: `v0.7.0`
- Direct parent: `v0.6.0` (commit `7c3e14e`)

## Scope — lifecycle consolidation (47 → 25 skills)
- Skills regrouped by product lifecycle: INITIATE, DEFINE, DESIGN, SPECIFY, BUILD, VERIFY, RELEASE, GOVERN, plus the RAG track.
- Consolidated skills (method preserved verbatim in `references/<former-name>.md`, boilerplate stated once in the new `SKILL.md`):

| New skill | Absorbs |
|---|---|
| `discovery` | product-discovery, problem-framing |
| `requirements` | requirement-analysis, prd-generation, product-metrics |
| `backlog` | user-story-generation, backlog-prioritization |
| `release` | release-management, deployment, change-archive |
| `deliver` | + handoff |
| `change-proposal` | + clarify |
| `knowledge` | documentation, lessons-learned |
| `rag-ingestion` | document-ingestion, document-processing, chunking-strategy, metadata-design |
| `rag-indexing` | embedding-selection, vector-store-design, indexing |
| `rag-retrieval` | semantic-retrieval, hybrid-retrieval, query-rewriting, query-routing, reranking, agentic-rag |
| `rag-generation` | context-construction, grounded-generation, citation-grounding |
| `rag-evaluation` | rag-evaluation, rag-observability |

- Kept as separate skills because they run independently: architecture-design, api-design, database-design, spec-baseline, implementation-planning, coding, code-review (reviewer independence), testing, security-review, ux-design, decision-management, project-bootstrap, rag-architecture.
- New in this release: `ux-design` skill and `UX-SPEC` template; formal human roles (`01_PERSONAS/human-roles.md`); full persona definitions; every skill names only formal personas or defined human roles.
- RAG contract: the 18 stages and canonical route are unchanged; envelope gains `producer.stage` and `handoff.next_stage`; §8 maps stages to skills.
- Tooling: build and install copy `references/`; the installer's receipt lets `--force` remove skills that no longer exist.

## Frozen component
`08_ADAPTERS/CLAUDE_CODE` (45 files, v0.4.2 baseline) is unchanged; tree hash `6d3438f978c2598d83a3a491356d943e85063af567ee9500b0fb9ea10108e649` (LF-normalized, culture-sorted).

## Upgrading installed projects
Re-run the installer with `-Force` / `--force`. Old skill folders recorded in `LAYER-RECEIPT.json` are removed. Project `delivery/` folders are unaffected; STATUS.md stages are unchanged.

## Truthfulness boundary
`validate.mjs` proves structure, section completeness, that every former method is present in `references/`, RAG stage coverage and gates, persona consistency, CLI tests, frozen-baseline integrity and layer freshness. It does not prove outcomes on a real project.
