---
name: deployment
description: "AIPDK ENGINEERING skill. Move an approved release into an environment safely with verification, observability, and recovery. Use when: After release approval."
---

## Claude Layer Runtime
AIPDK v0.6.0. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs`.

# Skill: deployment

**Family:** ENGINEERING  
**Status:** Agent-Executable v0.6.0 (deep audit: delivery completion)  
**Source of truth:** `02_SKILLS/ENGINEERING/deployment/SKILL.md`

## 1. Purpose
Move an approved release into an environment safely with verification, observability, and recovery.

## 2. When to Use
After release approval.

## 3. When NOT to Use
Do not deploy when required release/Fatal Gates remain unresolved.

## 4. Required Inputs
Release candidate, deployment plan, migrations, rollback/roll-forward, monitoring, approvals.

## 5. Missing-Input Protocol
Before execution, classify missing information as:
- **BLOCKING:** execution would be unsafe, invalid, or would cross a Fatal Gate. Stop and ask the human owner.
- **MATERIAL:** it can change scope, architecture, evaluation, or output quality. Ask if it cannot be resolved from authoritative project evidence.
- **NON-BLOCKING:** proceed with an explicitly labeled assumption and record it in the output.

Never silently convert missing information into fact.

## 6. Preconditions
- Load the active project `CONTEXT.md`, applicable `DECISIONS.md`, and current `HANDOFF.md`.
- Create/update task tracking before executing the skill.
- Read upstream artifacts referenced by this skill.
- Check for unresolved Fatal Gates relevant to the work.
- Preserve existing approved decisions unless new evidence requires an explicit decision change.

## 7. Roles / Persona
Primary persona is selected from `01_PERSONAS` according to the family and task. Add specialist personas only when they materially change the analysis. Persona controls perspective; this Skill controls method.

## 8. Tools / Capabilities
Use only tools required to obtain authoritative evidence or perform the declared work. Tool availability is environment-specific. Never claim a connector, repository, source, test, or deployment was accessed unless it actually was.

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

Cross-cutting rules:
- Separate **FACT / EVIDENCE / ASSUMPTION / DECISION / UNKNOWN**.
- Prefer authoritative, current evidence over recollection or convention.
- Do not optimize a local metric by violating an approved constraint or Fatal Gate.
- When alternatives are materially different, make the trade-off explicit rather than hiding it in implementation.

## 11. Evidence & Assumption Rules
- Every consequential claim must be traceable to project evidence, source material, measurement, or an explicit assumption.
- Conflicting evidence remains visible until resolved.
- Inferred/generated metadata or conclusions must be labeled as inferred.
- If freshness matters, record source/version/date.
- Never fabricate test results, user research, metrics, approvals, citations, or tool execution.

## 12. Output Contract
Deployment record with version, checks, metrics, migration status, rollback readiness, outcome.

Every output must also include, when applicable:
- status/version;
- inputs/evidence used;
- assumptions and unresolved questions;
- decisions/gate status;
- risks;
- recommended next skill.

## 13. Quality Checklist
Correct artifact; health verified; observability active; recovery path tested/credible; evidence recorded.

Before completion, verify:
- [ ] Required inputs were used or missing inputs were explicitly handled.
- [ ] Output is traceable to evidence and approved decisions.
- [ ] No unresolved contradiction is hidden.
- [ ] Fatal/Quality Gate classification is respected.
- [ ] Next action is unambiguous.

## 14. Quality / Fatal Gates
FATAL for irreversible production data/security issues; QUALITY for deployment-strategy trade-offs.

**FATAL protocol:** stop; state the specific risk; require explicit second confirmation naming the accepted risk; record reason and decision-maker in `DECISIONS.md` before proceeding.  
**QUALITY protocol:** state the trade-off; accept simple approval/revision/rejection; record one decision line.

A gate's severity cannot be downgraded without updating the owning ADR first.

## 15. Failure & Escalation Rules
Stop or escalate when:
- a required authoritative source is unavailable and guessing would materially affect the result;
- evidence contradicts an approved decision;
- the requested action would bypass a Fatal Gate;
- tool output is incomplete/unverifiable for a consequential claim;
- the skill discovers that an upstream artifact is invalid.

When failing, return: **what failed → evidence → impact → safest next action**.

## 16. Dependencies
Dependencies are defined by the owning workflow and `SKILL-MAP.md`. Upstream approved artifacts remain authoritative unless explicitly superseded.

## 17. Next-Skill Routing
handoff; lessons-learned.

Do not invoke optional complexity automatically. Route to the smallest next skill that resolves the demonstrated need.

## 18. Minimal Execution Example
**Input:** a valid project request plus its authoritative upstream artifacts.  
**Execution:** follow Sections 5–15 in order; do not skip gates.  
**Result:** produce the declared artifact, quality-check it, record decisions, then route using Section 17.
## 19. Agent Execution Addendum — Delivery Completion (v0.6.0)

### Primary / Reviewer Personas
- **Primary:** Software Engineer (release owner for the run)
- **Reviewer:** Security Reviewer when secrets, auth or exposure change; the human owner for every production-data step and any step project rules reserve for them.

### Deployment Run Loop
1. **Project rules first.** Read the project's agent rules (CLAUDE.md / AGENTS.md / runbooks): exact deploy command, which targets need redeploy, what requires owner confirmation, what is forbidden. They override Kit defaults; Kit gates still apply.
2. **Pre-flight (all must pass, else stop):**
   - candidate = the reviewed commit (hash recorded), working tree clean, checks green on that commit;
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
- Deploying from a dirty tree or an unreviewed merge result.
- Deploying every app "to be safe" — or forgetting consumers of a changed shared package.
- Printing secrets to verify them.
- Declaring success from "deploy command exited 0".
- Smoke checks that could themselves damage real data if the change is wrong (destructive checks run only against throwaway records).

### Worked Example
Change `fix-trip-delete-path` in a monorepo. Project rules: deploy with `pnpm -C <app> run deploy` from the main checkout only; verify `/` → 200 and `/api/...` → 401 signed out. Pre-flight: commit `3f2a…` = merged main, `pnpm check` 212 passed, no migration, G2 FATAL `planned` → regression test evidence recorded → `resolved`. Thresholds: both smoke checks + `DELETE /api/trips/<t>/Foo` → 404, where `<t>` is a throwaway trip created for this check (never a real trip — if the fix were wrong, the check itself would delete data). Deploy trip app only. Actual: 200 / 401 / 404. Outcome SUCCESS; STATUS → `shipped`; owner report: "Fix is live on trip.<domain>; nothing for you to do."
