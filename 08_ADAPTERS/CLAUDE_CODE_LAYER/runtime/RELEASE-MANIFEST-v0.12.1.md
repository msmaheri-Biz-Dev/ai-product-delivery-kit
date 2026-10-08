# Release Manifest — v0.12.1

## Lineage
- Current release: `v0.12.1`
- Direct parent: `v0.12.0` (commit `709c6fc`)

## Scope
Moving a project from the copied install to the plugin.

- **`install.mjs uninstall-claude <project>`:** removes only the Kit's copy: the skills its receipt names, `.claude/aipdk`, the Kit's agents and the Kit's hook entries in `.claude/settings.json`; the project's own skills, permissions and hooks stay.
- **`"kit": "plugin"`** in `aipdk-workspace.json`: workers use the plugin runtime named in the session-start message; `coordinate` fills the brief's `{{kit}}` from it. The workspace template now defaults to `"plugin"`. Contract §14.

## Tests
aipdk CLI: 30. Notify and limits: 8. Hooks, install, plugin and uninstall: 8 (1 new). Installer: 3.
