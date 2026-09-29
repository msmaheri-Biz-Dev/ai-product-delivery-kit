# release-management — method reference for `release`

> Former standalone skill (v0.6.0 status: Agent-Executable v0.6.0 (deep audit: delivery completion)). Kept verbatim except for boilerplate now stated once in `release/SKILL.md`. Load this file only when `release` routes to this step. Skill names in routing lines below refer to the v0.7.0 skill that now contains that step (see SKILL-MAP.md).

## 1. Purpose
Determine whether a release candidate is ready, what is included, how it will be rolled out, and what residual risk is accepted.

## 2. When to Use
Before production release.

## 3. When NOT to Use
Do not treat release notes or a green CI build as sufficient release approval.

## 4. Required Inputs
Candidate version, test/security results, scope, migrations, known defects, observability, rollback, approvals.

## 9. Step-by-Step Execution Protocol
1. Freeze/identify exact candidate and included changes.
2. Verify required tests, security review, migrations, documentation, monitoring, and support readiness.
3. Review open defects and residual risks by severity and user/business impact.
4. Verify all Fatal Gates are resolved with required confirmations and decision records.
5. Define rollout strategy, rollback/roll-forward criteria, monitoring window, owners, communications.
6. Produce release recommendation GO/NO-GO/CONDITIONAL with evidence.
7. After approval, create release notes and deployment handoff.

## 10. Decision Rules
No GO while a required Fatal Gate is unresolved. Conditional GO must state measurable conditions and owner.

## 12. Output Contract
RELEASE-DECISION.md/release notes/readiness checklist.

## 13. Quality Checklist
Exact candidate known; evidence complete; residual risk explicit; recovery and monitoring ready.

## 14. Quality / Fatal Gates
FATAL for unresolved fatal risks; QUALITY for accepted reversible release trade-offs.

## 17. Next-Skill Routing
deployment.

## 19. Agent Execution Addendum — Delivery Completion (v0.6.0)

### Primary / Reviewer Personas
- **Primary:** Product Manager (go/no-go owner) with Software Engineer (evidence)
- **Reviewer:** Security Reviewer when any included change has a security gate; QA Engineer for evidence sufficiency.

### Release Weight
| Release | Criteria | Process |
|---|---|---|
| **Light** | single change, risk low, no migration, no FATAL gate, reversible by redeploy | readiness check inside the change's `tasks.md` Evidence; no separate release document |
| **Full** | several changes, any medium/high risk, migration, FATAL gate, shared package/contract, or user-visible announcement | `RELEASE-NOTES.md` (`04_TEMPLATES/RELEASE-NOTES.md`) + decision below |

### Readiness Loop
1. **Freeze the candidate:** exact commit and the list of included change ids (from `aipdk list` — every included change must be at `verifying` with all tasks checked).
2. **Collect evidence per change:** tests actually run (from Evidence), review done, gates state. A gate still `open` → NO-GO. A gate `planned` must name what resolves it *during* deployment (e.g. restore point), otherwise NO-GO.
3. **Cross-change risks:** shared migrations ordering, package consumers needing redeploy, contracts changed for other apps.
4. **Rollout and rollback plan:** order of targets, rollback per target, data-rollback limits stated honestly ("migration 0011 is additive; rollback = redeploy previous build, column stays").
5. **Decide:** GO / NO-GO / CONDITIONAL (conditions measurable, owner named, deadline).

### Mandatory Output Schema
```markdown

## Release Decision — <date / version>
- Candidate commit:
- Included changes: <id — stage — risk>
- Evidence summary: <per change: checks run → result>
- Gates: <id — state — resolution>
- Cross-change risks:
- Rollout order and rollback:
- Decision: GO | NO-GO | CONDITIONAL (<conditions, owner, deadline>)
- Decided by:
```

### Exit Criteria
GO only when every included change has real evidence, no gate is `open`, every `planned` gate has its in-deployment resolution step, and rollback is stated per target. Otherwise NO-GO or CONDITIONAL with named conditions.

### Anti-patterns
- Release checklist ticked from memory rather than from recorded evidence.
- Bundling an unverified change "because it's small".
- Rollback plan that assumes data can be rolled back when it cannot.

### Worked Example
Candidate: `fix-trip-delete-path` (medium, G2 FATAL `planned`: throwaway-trip smoke check after deploy) + `add-sharing` (medium, G3 FATAL `resolved` by security review). Evidence: 212 tests passed on `3f2a…`; both reviewed. Cross-change: none share migrations. Rollback: redeploy previous build of the trip app; no data migration. Decision: GO, with G2 resolved by the post-deploy smoke check recorded in the deployment record.
