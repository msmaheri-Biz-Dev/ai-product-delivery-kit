# Release Manifest — v0.12.9

## Lineage
- Current release: `v0.12.9`
- Direct parent: `v0.12.8` (commit `7778b2b`)

## Scope
- **Voice requests on Telegram:** when `AIPDK_CF_ACCOUNT_ID` and `AIPDK_CF_AI_TOKEN` (an API token limited to Workers AI) are set, a voice or audio message from the owner is transcribed with Whisper (`@cf/openai/whisper-large-v3-turbo`, language `AIPDK_STT_LANGUAGE`, default `fa`) and filed in the inbox marked «(از پیام صوتی)»; the bot's "filed" reply shows the transcript, so the owner sees what was understood. A failed transcription or a voice longer than 5 minutes gets a reply and is not filed. Errors never carry the bot or Cloudflare token. Without the two variables the v0.12.8 behavior stays (reply asking for text).

## Tests
aipdk CLI: 30. Usage ledger: 8. Notify and limits: 15 (1 new). Hooks, install, plugin and uninstall: 10. Installer: 3.
