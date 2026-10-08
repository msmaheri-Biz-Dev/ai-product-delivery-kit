# Release Manifest — v0.12.0

## Lineage
- Current release: `v0.12.0`
- Direct parent: `v0.11.2` (commit `ae5cf68`)

## Scope
The Kit as a Claude Code plugin, so one install serves every project and an update reaches all of them (copied installs had drifted: 0.10.10 in the coordinator folder, 0.9.2 in the repository).

- **Marketplace:** `.claude-plugin/marketplace.json` at the repository root (marketplace `aipdk-kit`), one plugin `aipdk` with source `./08_ADAPTERS/CLAUDE_CODE_LAYER`; version follows `VERSION`. Install: `/plugin marketplace add msmaheri-Biz-Dev/ai-product-delivery-kit`, then `/plugin install aipdk@aipdk-kit` (scope user, project or local).
- **Plugin contents:** skills (`/aipdk:<name>`), the `aipdk-worker` agent, the runtime, and **hooks** (`hooks/hooks.json`): the rule hooks of v0.11.0 with `${CLAUDE_PLUGIN_ROOT}` paths, enabled with the plugin, plus a **SessionStart** hook that tells the agent where the runtime and the `aipdk` CLI are and how skills are named.
- Plugin name shortened to `aipdk` (was `ai-product-delivery-kit`), so commands read `/aipdk:deliver`.
- `install.mjs` (copy install) keeps working for projects that do not use plugins.

## Tests
aipdk CLI: 30. Notify and limits: 8. Hooks, install and plugin: 7 (1 new). Installer: 3. `claude plugin validate` passes on the layer and the marketplace.

## Truthfulness boundary
Install from GitHub is verified on a test project before any production project moves to it.
