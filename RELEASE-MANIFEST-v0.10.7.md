# Release Manifest — v0.10.7

## Lineage
- Current release: `v0.10.7`
- Direct parent: `v0.10.6` (commit `4d7cb05`)

## Scope
Findings from monitoring one `coordinate` run on the Ma suite (2026-10-03, F9–F15 in `07_MEMORY-KNOWLEDGE/FIELD-TEST-01-lessons.md`).

- **No coordinator lock is now visible (F9):** `aipdk board` prints `NO COORDINATOR LOCK` when no session has taken over; `coordinate` step 0 takes over on seeing it, mid-session too. Found when v0.10.6 was installed but the open coordinator session never ran `coordinator start` and still dispatched, merged and deployed.
- **What the owner must see (F10):** links a decision depends on go in the message text as Markdown and the artifact is opened for the owner; the question tool shows raw text. New QUALITY gate.
- **Planned gates stay visible (F11):** `board` lists `LATER FOR OWNER` — planned gates whose text names an owner approval or check (`--questions` prints them in full).
- **Standing orders (F12):** a standing ship order counts only when written in the handoff under `## Standing orders` with its date; ships cite it. Shipping on an unwritten one is FATAL.
- **"Verified" before the next ship (F13):** the previous deploy's post-deploy smoke passed and is recorded; the owner's check does not hold the next ship. FATAL gates may reach main as `planned` and are resolved with evidence before `advance shipped`.
- **Stage checks (F14):** `clarified` refuses an open `MATERIAL` question (contract §5); validate warns when tasks are done but the stage is still `planned`.
- **Coordinator's own commands (F15):** a fast-forward-only update of an idle member branch and its own handoff/roadmap entries are allowed; any other merge or edit still goes to a worker.

## Tests
aipdk CLI: 28 tests (2 new). Installer: 3 tests.

## Still open from the field
No redeploy when an app's code has not changed since its last deploy; the plan table (step 5) before starting two workers is not checked by any tool.
