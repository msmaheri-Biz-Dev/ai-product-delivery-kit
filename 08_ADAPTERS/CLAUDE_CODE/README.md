# Claude Code Adapter Layer

This layer exposes the Kit's canonical skills to Claude Code **without duplicating operational behavior**.

## Source-of-truth rule
`02_SKILLS/**/SKILL.md` remains authoritative. Files under `08_ADAPTERS/CLAUDE_CODE/generated/` are thin discovery/invocation wrappers only. Never edit a wrapper to change skill behavior.

## Install into a software project
Windows / PowerShell:

```powershell
.\08_ADAPTERS\CLAUDE_CODE\scripts\install-claude-code-adapter.ps1 -TargetProject "D:\path\to\project"
```

Use `-Force` only when intentionally refreshing existing generated adapters.

Linux/macOS/WSL:

```bash
./08_ADAPTERS/CLAUDE_CODE/scripts/install-claude-code-adapter.sh /path/to/project
```

After installation the target contains `.claude/skills/<skill-name>/SKILL.md`. Invoke a skill in Claude Code with `/<skill-name>` or explicitly ask Claude to use that skill. The wrapper then instructs Claude to read the canonical Kit protocol.

## Important deployment assumption
The adapter references canonical files in this Kit. Therefore Claude Code must have filesystem access to the Kit and the target project in the same workspace/context. If the Kit is kept outside the target workspace, open a VS Code workspace that includes both, or vendor/submodule the Kit. This must be manually verified in the real Claude Code setup.

## Tool mapping
GitHub, Drive, Notion, Linear, and Jira names in canonical skills are capability labels. Claude Code must map them to actually configured MCP servers, CLI tools, or APIs. The adapter does not pretend ChatGPT connectors exist in Claude Code.

## Generated skill map
- `decision-management` → `02_SKILLS/DELIVERY/decision-management/SKILL.md`
- `documentation` → `02_SKILLS/DELIVERY/documentation/SKILL.md`
- `handoff` → `02_SKILLS/DELIVERY/handoff/SKILL.md`
- `lessons-learned` → `02_SKILLS/DELIVERY/lessons-learned/SKILL.md`
- `project-bootstrap` → `02_SKILLS/DELIVERY/project-bootstrap/SKILL.md`
- `release-management` → `02_SKILLS/DELIVERY/release-management/SKILL.md`
- `api-design` → `02_SKILLS/ENGINEERING/api-design/SKILL.md`
- `architecture-design` → `02_SKILLS/ENGINEERING/architecture-design/SKILL.md`
- `code-review` → `02_SKILLS/ENGINEERING/code-review/SKILL.md`
- `coding` → `02_SKILLS/ENGINEERING/coding/SKILL.md`
- `database-design` → `02_SKILLS/ENGINEERING/database-design/SKILL.md`
- `deployment` → `02_SKILLS/ENGINEERING/deployment/SKILL.md`
- `implementation-planning` → `02_SKILLS/ENGINEERING/implementation-planning/SKILL.md`
- `security-review` → `02_SKILLS/ENGINEERING/security-review/SKILL.md`
- `testing` → `02_SKILLS/ENGINEERING/testing/SKILL.md`
- `backlog-prioritization` → `02_SKILLS/PRODUCT/backlog-prioritization/SKILL.md`
- `prd-generation` → `02_SKILLS/PRODUCT/prd-generation/SKILL.md`
- `problem-framing` → `02_SKILLS/PRODUCT/problem-framing/SKILL.md`
- `product-discovery` → `02_SKILLS/PRODUCT/product-discovery/SKILL.md`
- `product-metrics` → `02_SKILLS/PRODUCT/product-metrics/SKILL.md`
- `requirement-analysis` → `02_SKILLS/PRODUCT/requirement-analysis/SKILL.md`
- `user-story-generation` → `02_SKILLS/PRODUCT/user-story-generation/SKILL.md`
- `agentic-rag` → `02_SKILLS/RAG/agentic-rag/SKILL.md`
- `chunking-strategy` → `02_SKILLS/RAG/chunking-strategy/SKILL.md`
- `citation-grounding` → `02_SKILLS/RAG/citation-grounding/SKILL.md`
- `context-construction` → `02_SKILLS/RAG/context-construction/SKILL.md`
- `document-ingestion` → `02_SKILLS/RAG/document-ingestion/SKILL.md`
- `document-processing` → `02_SKILLS/RAG/document-processing/SKILL.md`
- `embedding-selection` → `02_SKILLS/RAG/embedding-selection/SKILL.md`
- `grounded-generation` → `02_SKILLS/RAG/grounded-generation/SKILL.md`
- `hybrid-retrieval` → `02_SKILLS/RAG/hybrid-retrieval/SKILL.md`
- `indexing` → `02_SKILLS/RAG/indexing/SKILL.md`
- `metadata-design` → `02_SKILLS/RAG/metadata-design/SKILL.md`
- `query-rewriting` → `02_SKILLS/RAG/query-rewriting/SKILL.md`
- `query-routing` → `02_SKILLS/RAG/query-routing/SKILL.md`
- `rag-architecture` → `02_SKILLS/RAG/rag-architecture/SKILL.md`
- `rag-evaluation` → `02_SKILLS/RAG/rag-evaluation/SKILL.md`
- `rag-observability` → `02_SKILLS/RAG/rag-observability/SKILL.md`
- `reranking` → `02_SKILLS/RAG/reranking/SKILL.md`
- `semantic-retrieval` → `02_SKILLS/RAG/semantic-retrieval/SKILL.md`
- `vector-store-design` → `02_SKILLS/RAG/vector-store-design/SKILL.md`

## Non-goals
- No operational skill content is rewritten.
- No connector is installed automatically.
- No FATAL/QUALITY gate is bypassed.
- No project is automatically classified as fast-track.
