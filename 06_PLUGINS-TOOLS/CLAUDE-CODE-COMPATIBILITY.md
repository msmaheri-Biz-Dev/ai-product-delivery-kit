# Claude Code Compatibility

Reviewed: 2026-09-15

This document records compatibility findings without changing the operational content of existing skills. The current Kit skill bodies remain as authored until a separate adaptation pass is approved.

## Compatibility Findings

- **Skill file concept (`SKILL.md`) — COMPATIBLE.** Claude Code supports filesystem-based Agent Skills whose entrypoint is `SKILL.md`.
- **Current Kit path `02_SKILLS/<FAMILY>/<name>/SKILL.md` — NEEDS ADAPTATION for automatic Claude Code discovery.** Claude Code project skills are normally discovered under `.claude/skills/<skill-name>/SKILL.md`; personal skills under `~/.claude/skills/<skill-name>/SKILL.md`; plugin skills under a plugin's `skills/<skill-name>/SKILL.md`. The Kit's `02_SKILLS/...` tree is therefore a source/catalog layout, not a directly auto-discovered Claude Code project-skill layout.
- **Current `$skill-name` invocation — NEEDS ADAPTATION.** Claude Code directly invokes discovered skills with `/skill-name` (and can also auto-select a skill when its description matches). `$skill-name` is a Codex convention in this Kit and should not be assumed to invoke a Claude Code skill.
- **Skill metadata/frontmatter — NEEDS ADAPTATION / VALIDATION.** Claude Code skills use Agent Skills-compatible `SKILL.md` metadata and can use Claude Code-specific frontmatter. The current Kit skill files must be validated and, where needed, given appropriate frontmatter before being installed into `.claude/skills/` or packaged as a plugin. This review deliberately does not alter skill behavior.
- **GitHub / Google Drive / Notion / Linear / Jira tool names — NO DIRECT PORTABILITY ASSUMPTION.** `06_PLUGINS-TOOLS` currently describes logical adapters and some ChatGPT-connected capabilities. Claude Code integrations depend on the actual local/remote tools available to that Claude Code installation, commonly MCP servers, plugins, CLI tools, or APIs. Adapter capability names should remain logical; concrete Claude Code mappings must be configured and verified per environment.
- **MCP as an integration mechanism — COMPATIBLE IN PRINCIPLE.** Claude Code supports MCP integrations, but this does not prove that a specific GitHub, Drive, Notion, Linear, or Jira server is installed, authenticated, or exposes the same operations as the current ChatGPT connector.

## Required Adaptations (if any)

1. Preserve `02_SKILLS/` as the canonical source/catalog if desired, but create a Claude Code installation layer that exposes selected skills at `.claude/skills/<skill-name>/SKILL.md`, or package the Kit as a Claude Code plugin with `skills/<skill-name>/SKILL.md`.
2. Flatten or otherwise map the current FAMILY nesting when installing project skills so each intended command has an unambiguous Claude Code skill directory/name.
3. Replace Claude Code usage instructions that say `$skill-name` with `/skill-name`. Do not change Codex instructions globally; document runtime-specific invocation.
4. Validate each `SKILL.md` against the Agent Skills/Claude Code frontmatter requirements before declaring it installed/usable in Claude Code.
5. Add an environment-specific tool mapping (for example `github -> <verified MCP/plugin/CLI>`) only after the actual Claude Code installation is inspected. Never infer equivalence from the ChatGPT connector name.
6. Consider a generated/synchronized `.claude/skills/` distribution rather than manually duplicating skill bodies, so Codex and Claude Code variants do not drift.

## Unverified / Needs Manual Test

- The exact Claude Code version installed in the user's VS Code environment and which skill features/frontmatter it supports.
- Whether all intended Kit skills appear in Claude Code autocomplete after installation.
- Whether automatic skill selection triggers correctly from each skill description.
- Whether FAMILY-name collisions occur when the source tree is flattened into `.claude/skills/`.
- Which MCP servers/plugins/CLIs are installed and authenticated for GitHub, Google Drive, Notion, Linear, and Jira.
- Whether each mapped tool provides the operations and permissions expected by the corresponding Kit adapter.
- End-to-end execution of one representative workflow, including FATAL/QUALITY gates, persistence to `DECISIONS.md`, and tool calls.

## Evidence / References

The findings are based on current Claude Code/Anthropic documentation reviewed on 2026-09-15: Claude Code supports custom filesystem Skills in `.claude/skills/<name>/SKILL.md` or `~/.claude/skills/<name>/SKILL.md`; skills are directly invoked with `/skill-name`; Anthropic's public Skills repository packages skills as self-contained folders with `SKILL.md` and supports plugin installation. Runtime/tool compatibility still requires a manual test in the actual VS Code + Claude Code environment.


## Adapter Layer (v0.3)
- Implemented under `08_ADAPTERS/CLAUDE_CODE/`.
- Canonical skills remain in `02_SKILLS/`; generated Claude Code wrappers contain discovery metadata and a pointer back to the canonical protocol.
- Installer scripts copy wrappers to a target project `.claude/skills/` directory.
- Invocation is documented as `/<skill-name>` for Claude Code; `$skill-name` remains Codex-specific.
- External tool names require environment-specific MCP/CLI/API mapping; ChatGPT connector availability is not assumed.
- Real VS Code + Claude Code execution remains a manual verification item.

## Claude Layer v0.5.0

- Implemented under `08_ADAPTERS/CLAUDE_CODE_V050/`; the legacy frozen adapter remains available separately.
- Installs all 42 canonical skills as self-contained snapshots with Claude-compatible frontmatter; `/aipdk` is the normal entry point and routes the other skills automatically.
- Vendors core/persona/workflow/template/rule dependencies under `.claude/aipdk/` and writes an installation receipt.
- Makes all 19 RAG wrappers explicitly require the v0.5.0 Cross-Skill Contract.
- Performs collision checks by default; refresh requires explicit force.
- Static validation and isolated installer smoke testing are automated. Autocomplete, auto-selection, MCP authentication, and a real end-to-end Claude Code run remain environment-dependent manual checks.
