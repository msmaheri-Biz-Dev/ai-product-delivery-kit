# Release Manifest — v0.12.11

## Lineage
- Current release: `v0.12.11`
- Direct parent: `v0.12.10` (commit `1214d65`)

## Scope
- **Voice requests stay in their language:** the shaping prompt names the language of title and details (`AIPDK_STT_LANGUAGE`, default `fa` = Persian) and asks to keep every name exactly as written. Field test on v0.12.10: a Persian voice came back as an English title and details, with a person's name transliterated wrongly; with the language named it came back in Persian with the name intact (two runs).

## Tests
aipdk CLI: 30. Usage ledger: 8. Notify and limits: 16. Hooks, install, plugin and uninstall: 11. Installer: 3.
