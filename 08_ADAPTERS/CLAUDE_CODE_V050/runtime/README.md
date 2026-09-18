# AI Product Delivery Kit v0.5.0
Reusable, Codex-oriented (Claude Code compatibility documented in `06_PLUGINS-TOOLS/CLAUDE-CODE-COMPATIBILITY.md`) operating kit for building software and AI/RAG products.

## Architecture
- `00_CORE`: orchestration, project context, decisions, handoff.
- `01_PERSONAS`: stable role definitions referenced by skills.
- `02_SKILLS`: modular executable protocols. Invoke as `$skill-name` in Codex.
- `03_WORKFLOWS`: dependency-aware end-to-end flows.
- `04_TEMPLATES`: reusable artifacts.
- `05_RULES`: cross-cutting engineering and governance rules.
- `06_PLUGINS-TOOLS`: adapters and usage boundaries.
- `07_MEMORY-KNOWLEDGE`: reusable decisions, patterns and lessons.
- `08_ADAPTERS`: runtime adapters; Claude Code adapter preserves `02_SKILLS` as the single source of truth.
- `PROJECTS`: project-specific context; do not copy product facts into skills.

## Execution contract
1. Start with `$aipdk` in Codex or `/aipdk` in Claude Code. This public orchestrator loads `00_CORE/ORCHESTRATOR.md`, selects the workflow, and invokes internal skills automatically.
2. Create/update task tracking before workflow/skill execution.
3. Load project context, classify intent, select workflow and skills.
4. Activate referenced personas and only the tools required by the skill.
5. Produce declared artifacts and evaluate the quality gate.
6. Stop at human gates; never silently approve scope, architecture, security or release decisions.
7. Record material decisions in `DECISIONS.md` and finish sessions with `HANDOFF.md`.

## Start a product
Copy `PROJECTS/_template/` to a new project folder, complete `CONTEXT.md`, then ask the orchestrator to run `idea-to-product` or another workflow.

## Easy installation

Claude Code and Codex discover skills in different locations, so use the section for your application. You need Git plus the selected application already installed and signed in.

### Install for Claude Code — Windows

Open PowerShell and paste the complete block. Replace `C:\Projects\MyApp` with your project folder:

```powershell
git clone https://github.com/msmaheri-Biz-Dev/ai-product-delivery-kit.git
cd ai-product-delivery-kit
.\08_ADAPTERS\CLAUDE_CODE_V050\scripts\install-claude-layer.ps1 -TargetProject "C:\Projects\MyApp"
cd "C:\Projects\MyApp"
claude
```

Inside Claude Code, run `/aipdk پروژه را تا گیت بعدی جلو ببر`. The orchestrator selects and sequences all internal skills. To update an existing installation, run the installer again with `-Force`.

### Install for Claude Code — Linux, macOS, or WSL

```bash
git clone https://github.com/msmaheri-Biz-Dev/ai-product-delivery-kit.git
cd ai-product-delivery-kit
chmod +x 08_ADAPTERS/CLAUDE_CODE_V050/scripts/install-claude-layer.sh
./08_ADAPTERS/CLAUDE_CODE_V050/scripts/install-claude-layer.sh /path/to/my-project
cd /path/to/my-project
claude
```

Use `--force` as the second installer argument only when intentionally updating an existing installation.

### Install for Codex — Windows

Open PowerShell and paste the block below. It uses `CODEX_HOME` when configured; otherwise it installs under `%USERPROFILE%\.codex`.

```powershell
git clone https://github.com/msmaheri-Biz-Dev/ai-product-delivery-kit.git
cd ai-product-delivery-kit
.\09_TOOLS\install-codex-layer.ps1
```

Restart Codex after the first installation, open your software project, and invoke `$aipdk پروژه را شروع کن` or `$aipdk پروژه را تا گیت بعدی جلو ببر`. You do not need to load product, engineering, testing, or RAG skills one by one. To update the installed kit later:

```powershell
git pull
.\09_TOOLS\install-codex-layer.ps1 -Force
```

To install into a non-default Codex directory:

```powershell
.\09_TOOLS\install-codex-layer.ps1 -TargetCodexHome "D:\CodexData"
```

### Verify the source kit before installation

```powershell
.\09_TOOLS\validate-v0.5.0.ps1
```

The installer never claims that external MCP servers, connectors, credentials, or deployment environments are available. Configure those separately when a selected skill requires them.


## Claude Code
Use `08_ADAPTERS/CLAUDE_CODE_V050/` for the current project installer or plugin package. The legacy `08_ADAPTERS/CLAUDE_CODE/` directory is retained as the frozen v0.4.2 baseline. See `06_PLUGINS-TOOLS/CLAUDE-CODE-COMPATIBILITY.md` for verified versus environment-dependent checks.


## v0.4 — Executable Skills
v0.4 upgrades the Skill Library from catalog-level definitions to executable protocols. A skill is considered complete only when another agent can execute it without inventing the method.

Each completed `SKILL.md` now defines: use/non-use conditions, inputs and missing-input protocol, preconditions, step-by-step domain method, decision rules, evidence/assumption rules, output contract, quality checklist, Fatal/Quality gates, failure/escalation behavior, dependencies, routing, and a minimal execution example.

Claude Code adapter development remains frozen for this phase. `02_SKILLS` is the operational source of truth.


## v0.4.1 — Foundational Skill Audit
Four foundational skills received a deep quality audit and agent-execution addenda:
`product-discovery`, `prd-generation`, `architecture-design`, and `rag-architecture`.

Important: v0.4.1 does **not** claim that all 41 skills are production-grade. The remaining 37 are executable-contract skills and must pass the same audit standard in later batches.


## v0.4.2 — Software Delivery Core Audit
Six additional delivery skills passed deep audit: `requirement-analysis`, `implementation-planning`, `coding`, `code-review`, `testing`, `security-review`.

## v0.5.0 — Complete RAG Family Deep Audit

The complete 19-skill RAG family is now Agent-Executable after deep audit. `rag-architecture` retains its previously audited content and was consistency-checked only. The remaining 18 skills add named primary/reviewer personas, domain execution loops, mandatory schemas, metric thresholds, explicit stop/pass decisions, failure handling, worked examples, Fatal/Quality gates, and deterministic routing.

All RAG artifacts conform to `05_RULES/RAG-CROSS-SKILL-CONTRACT.md`, including stable source/document/chunk IDs, corpus/index/config/evaluation versions, provenance and locators, access/license metadata, and immutable artifact handoffs. Claude Code adapter content remains frozen and byte-identical to v0.4.2.

## Claude Layer v0.5.0

`08_ADAPTERS/CLAUDE_CODE_V050/` is the distributable Claude Code layer. It installs 42 canonical skills with Claude-compatible frontmatter. `/aipdk` is the normal entry point: it manages project state, chooses the workflow, enforces gates, and routes the other 41 internal skills. The legacy `08_ADAPTERS/CLAUDE_CODE/` baseline remains byte-identical to v0.4.2 for rollback and comparison.

## One-command project management

For normal use, invoke only the kit orchestrator:

```text
# Codex
$aipdk پروژه را بررسی کن و تا گیت بعدی جلو ببر

# Claude Code
/aipdk پروژه را بررسی کن و تا گیت بعدی جلو ببر
```

The orchestrator creates or resumes `.aipdk/` project state, selects the correct workflow and next valid step, invokes the required internal skills, persists artifacts and decisions, and stops only at a human gate, genuine blocker, authorization boundary, validation failure, or completed scope.
