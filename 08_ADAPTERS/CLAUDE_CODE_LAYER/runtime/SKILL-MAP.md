# Skill Map — v0.12.10

26 skills grouped by the product lifecycle. Several apps in one workspace: start with `coordinate` instead. Start with `$deliver` (Codex) or `/deliver` (Claude Code); it routes to the others. Code-changing work runs inside a change folder (`05_RULES/SPEC-CHANGE-CONTRACT.md`); RAG skills exchange artifacts through `05_RULES/RAG-CROSS-SKILL-CONTRACT.md`. To assess an existing system, use the `system-review` workflow.

| Family | Skill | Primary purpose |
|---|---|---|
| INITIATE | `$deliver` | Single entrypoint: find or create the change, pick the workflow, advance stage by stage, stop at gates, write the session handoff. |
| INITIATE | `$coordinate` | One agent for a multi-app workspace: split requests per app, order by dependency, run one worker per change in parallel, one owner question queue, ship one app at a time. |
| INITIATE | `$project-bootstrap` | Adopt the Kit into a new or existing project: map existing files to Kit roles, create delivery roots. |
| DEFINE | `$discovery` | Establish with evidence whether a problem is worth solving and frame it (frame or full mode). |
| DEFINE | `$requirements` | Verifiable requirements; for products, a PRD with success metrics (list or prd mode). |
| DEFINE | `$ux-design` | Design brief, design direction and design system, then flows, states, prototype and visual review for every UI change. |
| DEFINE | `$backlog` | Slice requirements into testable stories and order them into a release cut. |
| DESIGN | `$architecture-design` | Solution architecture, trade-offs and ADRs. |
| DESIGN | `$api-design` | Stable API/event contracts with errors, auth and compatibility classes. |
| DESIGN | `$database-design` | Data ownership, model, lifecycle and migration risk. |
| SPECIFY | `$spec-baseline` | Capture current observed behavior of one capability as a verified spec (brownfield). |
| SPECIFY | `$change-proposal` | Create the change unit (why, spec deltas, risk, gates) and clarify it with the owner. |
| BUILD | `$implementation-planning` | Tasks and the implementer's context pack for an approved change. |
| BUILD | `$coding` | Implement an approved change with tests and evidence. |
| BUILD | `$code-review` | Independent review of correctness, security and test adequacy. |
| VERIFY | `$testing` | Risk-based verification derived from delta scenarios. |
| VERIFY | `$security-review` | Threat and control review at trust boundaries. |
| RELEASE | `$release` | GO/NO-GO on evidence, deploy per project rules, verify, archive changes into specs. |
| GOVERN | `$decision-management` | Record consequential decisions with the right weight (ADR, log line, none). |
| GOVERN | `$knowledge` | Documentation with one home per fact; evidence-based lessons learned. |
| RAG | `$rag-architecture` | End-to-end RAG architecture and evaluation strategy. |
| RAG | `$rag-ingestion` | Stages: document-ingestion, document-processing, chunking-strategy, metadata-design. |
| RAG | `$rag-indexing` | Stages: embedding-selection, vector-store-design, indexing. |
| RAG | `$rag-retrieval` | Stages: semantic-retrieval, then on measured need hybrid-retrieval, query-rewriting, query-routing, reranking, agentic-rag. |
| RAG | `$rag-generation` | Stages: context-construction, grounded-generation, citation-grounding. |
| RAG | `$rag-evaluation` | Stages: rag-evaluation, rag-observability. |

## Former skills (v0.6.0 → v0.7.0)
Detailed methods of consolidated skills live in `02_SKILLS/<FAMILY>/<skill>/references/<former-name>.md`.

| Former | Now |
|---|---|
| product-discovery, problem-framing | discovery |
| requirement-analysis, prd-generation, product-metrics | requirements |
| user-story-generation, backlog-prioritization | backlog |
| release-management, deployment, change-archive | release |
| handoff | deliver |
| clarify | change-proposal |
| documentation, lessons-learned | knowledge |
| 17 RAG stage skills | rag-ingestion, rag-indexing, rag-retrieval, rag-generation, rag-evaluation (stages unchanged) |
