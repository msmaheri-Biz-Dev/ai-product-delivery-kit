# Claude Code Layer v0.5.0

This is the runnable Claude Code distribution layer for AI Product Delivery Kit v0.5.0. It preserves `02_SKILLS/**/SKILL.md` as the authoring source while installing self-contained Claude skills into a target project.

## Contents

- 42 self-contained plugin skills under `skills/` and 42 traceability wrappers under `generated/`, including the `/aipdk` selector and project manager.
- Cross-platform installers that materialize all canonical skills under `.claude/skills/`.
- Runtime context under `.claude/aipdk/`: core, personas, workflows, templates, rules, and release records.
- RAG-aware instructions requiring the Cross-Skill Contract before any of the 19 RAG skills executes.
- A validator for wrapper count, frontmatter, targets, contract awareness, and installer safety.

## Install

PowerShell:

```powershell
.\08_ADAPTERS\CLAUDE_CODE_V050\scripts\install-claude-layer.ps1 -TargetProject "D:\path\to\project"
```

Linux/macOS/WSL:

```bash
./08_ADAPTERS/CLAUDE_CODE_V050/scripts/install-claude-layer.sh /path/to/project
```

Use `-Force` or `--force` only to refresh an existing AIPDK installation. The default is collision-safe. A receipt is written to `.claude/aipdk/LAYER-RECEIPT.json`.

## Runtime

In project-install mode start with `/aipdk`; it selects and sequences the internal skills. In plugin mode start with `/ai-product-delivery-kit:aipdk`. Installed/plugin skill bodies are snapshots of canonical v0.5.0 content with Claude-compatible frontmatter. For RAG work, Claude MUST read the bundled Cross-Skill Contract and preserve stable IDs, provenance, access/license controls, version tuples, gates, and routing.

Edit canonical skills first, validate this layer, and then reinstall explicitly. Capability labels such as GitHub, Drive, Notion, Linear, and Jira do not prove a corresponding MCP server, CLI, plugin, or credential exists.
