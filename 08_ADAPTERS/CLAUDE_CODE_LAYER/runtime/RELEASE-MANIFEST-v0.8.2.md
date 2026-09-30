# Release Manifest — v0.8.2

## Lineage
- Current release: `v0.8.2`
- Direct parent: `v0.8.1` (commit `7b298cd`)

## Scope — findings from the second field change
The second change of field test 01 (a 22-query behavior-preserving migration, one FATAL gate on only-copy user data) ran on v0.8.1 with no manual stage edits and no empty deltas. It produced two findings:
1. **FATAL wording.** The protocol asked for a named risk acceptance on every FATAL gate, so the agent asked the owner to "accept the risk by name" when the owner was only approving a mitigation. ORCHESTRATOR step 9, COMMON-PROTOCOL §9, contract §7 and `deliver` now separate *handling agreed* (`planned`/`resolved`: explicit approval of the mitigation) from *risk accepted* (`accepted`: named second confirmation).
2. **Real-engine checks.** Tests ran against a stand-in database driver, and the agent built a one-off real-engine check for each change. `testing` §20 now asks for a reusable project script named in `context.md`.

## Unchanged
Skill set, CLI, templates, contracts' structure.
