# Release Manifest — v0.11.1

## Lineage
- Current release: `v0.11.1`
- Direct parent: `v0.11.0` (commit `6d0eb4b`)

## Scope
Telegram for the coordinator and usage-limit status, asked for by the owner after days of questions waiting unseen and sessions stopping at usage limits. Direct Telegram Bot API, no third-party connector.

- **`aipdk notify`** (`09_TOOLS/notify.mjs`, Node's own fetch): `notify "<text>"` sends to the owner; `notify whoami` lists the chats that wrote to the bot (to find the owner's chat id); `notify pull` turns the owner's messages into inbox requests and answers `/status` (apps, what waits on the owner, inbox) and `/limits`. Token and chat id only from the environment (`AIPDK_TELEGRAM_TOKEN`, `AIPDK_TELEGRAM_CHAT`); messages from any other chat are ignored; errors never print the token; without the variables every command is a no-op.
- **`aipdk limits [--notify] [--json]`:** usage of the current 5-hour block and weekly period from local transcripts; real limit hits only (the API's rate-limit errors, not quotes of them in notifications), deduplicated, with their reset time read in its time zone; an **estimated** percentage from the median usage of earlier blocks that ended in a hit (no percentage without enough hits); `--notify` alerts only when a window gets worse than last sent.
- **`coordinate`:** each round pulls the phone inbox and checks limits; notifies when new items wait on the owner, after deploys and when a ship is blocked; messages carry no secrets, personal data or production content.
- Contract §16. A scheduled task outside Claude Code can run `limits --notify` and `notify pull` so alerts and the phone inbox keep working while sessions are stopped at a limit.

## Tests
aipdk CLI: 30. Notify and limits: 6 (new). Hooks and install: 6. Installer: 3.

## Truthfulness boundary
The usage budgets are not published; the percentages are estimates calibrated on this machine's earlier limit hits and can be off, especially after a plan change or with a different model mix. Hits and reset times are exact.
