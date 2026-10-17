# Proposal: {{id}}

## Why
<!-- Problem or opportunity, with evidence. Link issue / HANDOFF / ROADMAP item. -->

## What changes
<!-- Bullet list of behavior changes. Mark breaking changes with **BREAKING**. -->
-

## Non-goals
-

## Impact
- Capabilities: <!-- capability names; each needs a delta under specs/ -->
- Spec impact: <!-- "deltas" or "none — <reason>" (refactor that preserves behavior) -->
- Code / modules:
- Data / migrations:
- APIs / contracts:
- Security / privacy:

## Rollback plan
<!-- How to undo this change if it misbehaves after merge or deploy. Required before approval for medium and high risk
     (aipdk validate). The commit to return to is recorded in STATUS "Restore point" when the change enters implementing;
     `aipdk rollback <id>` prints this plan with it. Rolling back production data is a FATAL gate. -->
- Trigger: <!-- what we observe that makes us roll back (error rate, failed smoke check, owner report) -->
- Code: <!-- revert the change's commits from the restore point / redeploy the previous version -->
- Data: <!-- "no data change", how a migration is reversed, or "forward-fix only — <why>" with a backup/restore point -->
- Check after rollback: <!-- how we know the old behavior is back -->

## Risk class
<!-- low | medium | high, with one-line reason. High → design.md required. -->
