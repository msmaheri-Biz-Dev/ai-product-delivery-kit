# deployment — method reference for `release`

> Former standalone skill (v0.6.0 status: Agent-Executable v0.6.0 (deep audit: delivery completion)). Kept verbatim except for boilerplate now stated once in `release/SKILL.md`. Load this file only when `release` routes to this step. Skill names in routing lines below refer to the v0.7.0 skill that now contains that step (see SKILL-MAP.md).

## 1. Purpose
Move an approved release into an environment safely with verification, observability, and recovery.

## 2. When to Use
After release approval.

## 3. When NOT to Use
Do not deploy when required release/Fatal Gates remain unresolved.

## 4. Required Inputs
Release candidate, deployment plan, migrations, rollback/roll-forward, monitoring, approvals.

## 9. Step-by-Step Execution Protocol
1. Verify artifact/version/config/environment and approvals match the release candidate.
2. Check backups/recovery and migration prerequisites; validate secrets/config without exposing values.
3. Deploy using the safest supported strategy (staged/canary/blue-green/rolling where justified).
4. Execute migrations in planned order and validate invariants.
5. Run smoke/health/critical-journey checks immediately after deployment.
6. Observe error rate, latency, saturation, business/guardrail metrics for defined window.
7. Trigger rollback/roll-forward on predeclared thresholds; do not improvise thresholds during incident.
8. Record deployment evidence, anomalies, final status, and follow-up.

## 10. Decision Rules
Recovery readiness is part of deployment readiness. Production data changes follow their approved migration gate.

## 12. Output Contract
Deployment record with version, checks, metrics, migration status, rollback readiness, outcome.

## 13. Quality Checklist
Correct artifact; health verified; observability active; recovery path tested/credible; evidence recorded.

## 14. Quality / Fatal Gates
FATAL for irreversible production data/security issues; QUALITY for deployment-strategy trade-offs.

## 17. Next-Skill Routing
handoff; lessons-learned.

## 19. Agent Execution Addendum — Delivery Completion (v0.6.0)

### Primary / Reviewer Personas
- **Primary:** Software Engineer (release owner for the run)
- **Reviewer:** Security Reviewer when secrets, auth or exposure change; Owner for every production-data step and any step project rules reserve for them.

### Deployment Run Loop
1. **Project rules first.** Read the project's agent rules (CLAUDE.md / AGENTS.md / runbooks): exact deploy command, which targets need redeploy, what requires owner confirmation, what is forbidden. They override Kit defaults; Kit gates still apply.
2. **Pre-flight (all must pass, else stop):**
   - candidate = the reviewed commit (hash recorded), working tree clean, checks green on that commit;
   - `aipdk deploy wait` gave this session its turn and `aipdk deploy start <production host> --token <turn>` succeeded: no other session is deploying and the candidate contains the live commit;
   - release decision is GO (from `release-management`) or the change is low-risk with no FATAL gate;
   - config/secrets present — checked by name only, values never printed;
   - migrations: restore point taken and recorded if any FATAL data gate exists.
3. **Declare thresholds before deploying:** smoke checks with expected results, error/latency limits, observation window, and the rollback trigger.
4. **Deploy only the affected targets**, in dependency order (shared/package consumers after the package).
5. **Verify immediately:** run each smoke check and record actual results (e.g. `GET / → 200`, protected API signed-out → 401).
6. **Observe** for the declared window; on a threshold breach execute the pre-declared rollback — do not improvise.
7. **Record** the deployment and report to the owner in their language, 2–4 lines.

### Mandatory Output Schema
```markdown

## Deployment Record — <date> <target(s)>
- Candidate commit:
- Change ids / release:
- Pre-flight: checks <cmd → result>; decision <GO | low-risk>; secrets present <names>; restore point <id | n/a>
- Thresholds and rollback trigger (declared before deploy):
- Commands actually run:
- Smoke results: <check → expected → actual>
- Observation window result:
- Outcome: SUCCESS | ROLLED BACK | PARTIAL (what, why)
- Follow-ups:
```
Stored in `tasks.md` → `## Evidence` when inside a change; otherwise in the release notes.

### Exit Criteria
SUCCESS only when every smoke check's *actual* result matches the expected one and the observation window passed. Anything else is ROLLED BACK or PARTIAL with explicit follow-up; the change does not move to `shipped`.

### Anti-patterns
- Deploying a branch that lacks the live version: it silently takes another change off the site (in the field 2.2.0 removed the fixes of 2.1.1 ten minutes after they went live).
- Deploying from a dirty tree or an unreviewed merge result.
- Deploying every app "to be safe" — or forgetting consumers of a changed shared package.
- Printing secrets to verify them.
- Declaring success from "deploy command exited 0".
- Smoke checks that could themselves damage real data if the change is wrong (destructive checks run only against throwaway records).

### Worked Example
Change `fix-trip-delete-path` in a monorepo. Project rules: deploy with `pnpm -C <app> run deploy` from the main checkout only; verify `/` → 200 and `/api/...` → 401 signed out. Pre-flight: commit `3f2a…` = merged main, `pnpm check` 212 passed, no migration, G2 FATAL `planned` → regression test evidence recorded → `resolved`. Thresholds: both smoke checks + `DELETE /api/trips/<t>/Foo` → 404, where `<t>` is a throwaway trip created for this check (never a real trip — if the fix were wrong, the check itself would delete data). Deploy trip app only. Actual: 200 / 401 / 404. Outcome SUCCESS; STATUS → `shipped`; owner report: "Fix is live on trip.<domain>; nothing for you to do."
