# Delivery

- `specs/<capability>/spec.md` — current, shipped behavior (source of truth after archive).
- `changes/<change-id>/` — one folder per unit of work; `STATUS.md` holds its stage.
- `changes/archive/` — completed and abandoned changes.

Format: `05_RULES/SPEC-CHANGE-CONTRACT.md` in the AI Product Delivery Kit.
Commands: `node <kit>/09_TOOLS/aipdk.mjs list | validate --all | new <id> | archive <id>`.
In an installed Claude Code project the CLI is at `.claude/aipdk/09_TOOLS/aipdk.mjs`.
