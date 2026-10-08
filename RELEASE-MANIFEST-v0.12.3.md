# Release Manifest — v0.12.3

## Lineage
- Current release: `v0.12.3`
- Direct parent: `v0.12.2` (commit `151bb12`)

## Scope
Field findings from the first coordinator round on the plugin (Ma suite, VS Code):

- **Plugin not loaded:** the VS Code session did not load the project-scope plugin (`Unknown skill: aipdk:coordinate`), and the coordinator ran the workflow from CLAUDE.md alone. Contract §14: on an unknown `/aipdk:` skill the session stops and tells the owner; install with `--scope user`. INSTALL.fa recommends scope user.
- **Runtime path without the session-start message:** `installPath` of `aipdk@aipdk-kit` in `~/.claude/plugins/installed_plugins.json` plus `/runtime`; never the `plugins/marketplaces/` clone (prelude, `coordinate` step 6).
- **Worker agent:** `coordinate` uses `aipdk:aipdk-worker` or `aipdk-worker`, whichever is listed; a fallback to a general agent is reported to the owner. `install.mjs agents <project>` copies only the agent, for hosts that do not load plugin agents.
- **Own questions:** questions the coordinator raises itself (worktree in use, uncommitted files) also go through the question tool (step 8).

## Tests
aipdk CLI: 30. Usage ledger: 8. Notify and limits: 8. Hooks, install, plugin and uninstall: 9 (1 new). Installer: 3.
