# Claude Code Layer

Runnable Claude Code distribution of the AI Product Delivery Kit. **Everything under `generated/`, `skills/` and `runtime/` is build output** of `node 09_TOOLS/build.mjs`; edit `02_SKILLS/**/SKILL.md` (or the core folders) and rebuild. `node 09_TOOLS/validate.mjs` fails if this layer is stale.

## Contents
- `skills/<name>/SKILL.md` — self-contained skills (frontmatter + runtime prelude + canonical body) for plugin mode.
- `generated/<name>/SKILL.md` — thin wrappers pointing at the canonical file, for use with the kit in the same workspace.
- `runtime/` — core, personas, workflows, templates, rules, the `aipdk` spec/change CLI and release records.
- `.claude-plugin/plugin.json` — plugin identity (`aipdk`); version follows `VERSION`. The marketplace is `.claude-plugin/marketplace.json` at the repository root.
- `agents/aipdk-worker.md` — the coordinator's worker agent.
- `hooks/hooks.json` — the rule hooks and a session-start hook, with `${CLAUDE_PLUGIN_ROOT}` paths.

## Install into a project
```powershell
.\08_ADAPTERS\CLAUDE_CODE_LAYER\scripts\install-claude-layer.ps1 -TargetProject "D:\path\to\project"
```
```bash
./08_ADAPTERS/CLAUDE_CODE_LAYER/scripts/install-claude-layer.sh /path/to/project
```
Both call `node 09_TOOLS/install.mjs claude <project>` (Node.js 18+). Use `-Force` / `--force` only to refresh an existing installation; it also removes skills a previous install recorded that no longer exist. A receipt with the installed skill names is written to `.claude/aipdk/LAYER-RECEIPT.json`.

## Runtime
Start with `/deliver`. Any skill can be invoked directly as `/<skill-name>`; in plugin mode as `/ai-product-delivery-kit:<skill-name>`. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs`.

Capability labels such as GitHub, Drive, Notion, Linear and Jira do not prove a corresponding MCP server, CLI, plugin or credential exists.
