# Release Manifest — v0.11.0

## Lineage
- Current release: `v0.11.0`
- Direct parent: `v0.10.10` (commit `8471f2e`)

## Scope
Lessons from Anthropic Academy (Claude Code in Action; Introduction to agent skills; Introduction to subagents) and from a community "write less code" skill, applied in the Kit's own words. 26 skills, none added.

- **Rule hooks (Claude Code):** `09_TOOLS/hooks/aipdk-hook.mjs` with `04_TEMPLATES/claude-hooks.json`. PreToolUse on Bash: a production D1 command (`--remote`) always asks the owner; `--no-verify`, an empty `core.hooksPath` and force-push are refused. PreToolUse on Edit/Write: `INBOX.md` only through `aipdk inbox`. Stop: a turn cannot end while a delivery root with uncommitted changes fails `aipdk validate` (errors only, blocks once per turn). Enabled by the owner: `install.mjs claude <project> --force --hooks` merges them into `.claude/settings.json` without touching other settings. Contract §15; `project-bootstrap` step 9 offers them. Every rule enforced here had been broken in the field by an agent that knew it.
- **Worker agent definition:** `04_TEMPLATES/agents/aipdk-worker.md`, installed to `.claude/agents/` (and in the plugin layer): fixed worker rules, no question tool, no nested agents. `coordinate` starts workers as `aipdk-worker` with the filled brief.
- **Build-less ladder in `coding`:** needed at all → already in the codebase → standard library → platform → existing dependency → one expression → least code that works; never cut trust-boundary validation, data-loss handling, security or accessibility; deliberate shortcuts marked `deferred:`.
- **Excess-code check in `code-review`:** one line per removable piece; the review lists, it does not edit.
- **`aipdk inbox add "<request>"`** so agents can note a request for the owner without editing the file.

## Tests
aipdk CLI: 30 tests. Hooks and install: 6 tests (new). Installer: 3 tests.

## Not taken
`allowed-tools` on skills: in Claude Code it pre-approves tools while a skill is active rather than restricting them, so it would loosen, not tighten, the review skills.
