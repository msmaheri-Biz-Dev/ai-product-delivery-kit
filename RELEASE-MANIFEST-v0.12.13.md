# Release Manifest — v0.12.13

## Lineage
- Current release: `v0.12.13`
- Direct parent: `v0.12.12` (commit `ad14de8`)

## Scope
- **Telegram `/status` as a board:** the reply follows the layout of the owner's «پایش» pane: usage of the 5-hour and weekly windows (warn and critical marked), the count waiting on the owner and the inbox, then sections: what needs the owner's decision (questions and gates by member/change), members at work with the worker's description, change and stage, branch and unsaved files, open changes with no progress for longer than `staleMinutes`, inbox items with their kind in Persian, idle members in one line with how long, the last merge on the main branch. Before, it was one line per member and a separate worker list.
- **`memberActivity`:** a member is active when a session opened in its worktree, or a worker of a coordinator session (opened in the workspace folder) whose description starts with the member's name, wrote its transcript within 10 minutes; also when its files changed within 10 minutes.
- **Right to left:** every status line starts with a Persian word or a mark (bullet, emoji), so a member, branch or change id does not turn a line left to right in Telegram.

## Tests
aipdk CLI: 32 (1 new). Usage ledger: 8. Notify and limits: 16. Hooks, install, plugin and uninstall: 11. Installer: 3.
