# Release Manifest — v0.10.3

## Lineage
- Current release: `v0.10.3`
- Direct parent: `v0.10.2` (commit `a95cd93`)

## Scope
Owner questions no longer stay in the background. Found when a coordinator session hit its usage limit after its workers had written questions for two apps; the resumed session named them ("Q1–Q5 and G1/G2 are open") but never asked them.

- **`aipdk board` shows what waits on the owner:** per change, the number of open questions and open gates, and a total; `--questions` prints each one in full (the line already carries options and a recommendation).
- **`coordinate`:** on start and "continue", every open item goes into the first owner round; open items are asked with the question tool, with full text, options and recommendation, never named by id only; every turn that leaves something waiting on the owner ends by asking it. New QUALITY anti-pattern: naming questions without asking them.
- **Worker brief:** NEEDS-OWNER items carry their full text and stay as `[open]` lines in the change files, so any later session can ask them.
- **`aipdk note <id> --next … --log …`:** updates Next and the log without a stage change; used after each deploy so a later session does not deploy again (stale Next lines were found for Trip and Planner).

## Tests
aipdk CLI: 23 tests (1 new). Installer: 3 tests.

## Truthfulness boundary
Tried on the real Ma workspace: `board --questions` lists 11 items waiting on the owner (Coach 5 questions and 2 gates, Planner 4 gates). The skill text is not yet exercised.
