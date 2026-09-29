---
name: release
description: "AIPDK RELEASE skill. Take verified changes to production safely and close them: decide GO / NO-GO on real evidence, deploy with declared checks and rollback, verify, and archive each change so specs describe the new shipped behavior. Use when: When one or more changes are at `verifying` with all tasks checked and evidence recorded."
---

## Claude Layer Runtime
AIPDK v0.7.0. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs`.

# Skill: release

**Family:** RELEASE  
**Status:** Agent-Executable v0.7.0 (consolidated from audited skills)  
**Source of truth:** `02_SKILLS/RELEASE/release/SKILL.md`

## 1. Purpose
Take verified changes to production safely and close them: decide GO / NO-GO on real evidence, deploy with declared checks and rollback, verify, and archive each change so specs describe the new shipped behavior.

## 2. When to Use
When one or more changes are at `verifying` with all tasks checked and evidence recorded.

## 3. When NOT to Use
- Evidence is missing or any gate is `open` — go back to `testing` or the gate owner.
- Docs/tests-only changes that project rules say need no deploy: archive only (step 7).

## 4. Required Inputs
Included change ids and their `tasks.md` Evidence and `gates.md`; the candidate commit; project agent rules (deploy commands, confirmations, targets); rollback options; restore points for data changes.

## 5. Missing-Input Protocol
Before execution, classify missing information as:
- **BLOCKING:** execution would be unsafe, invalid, or would cross a Fatal Gate. Stop and ask the human owner.
- **MATERIAL:** it can change scope, architecture, evaluation, or output quality. Ask if it cannot be resolved from authoritative project evidence.
- **NON-BLOCKING:** proceed with an explicitly labeled assumption and record it in the output.

Never silently convert missing information into fact. Missing verification evidence or an unknown rollback path is BLOCKING.

## 6. Preconditions
- Load the active project `CONTEXT.md`, applicable `DECISIONS.md`, and current `HANDOFF.md`.
- Create/update task tracking before executing the skill.
- Read the project's agent rules (CLAUDE.md / AGENTS.md / runbooks); they govern git, merge and deploy mechanics.
- `aipdk validate <id>` passes for every included change.

## 7. Roles / Persona
- **Primary:** Product Manager (GO / NO-GO) with Software Engineer (evidence, deployment run, archive)
- **Reviewer:** QA Engineer for evidence sufficiency; Security Reviewer when an included change has a security gate or changes secrets/exposure; Owner for every production-data step and any step project rules reserve for them.

## 8. Tools / Capabilities
Git, the project's deploy command, HTTP checks, `node <kit>/09_TOOLS/aipdk.mjs archive`. Secrets are checked by name only, never printed.

## 9. Step-by-Step Execution Protocol
1. **Weigh the release:** *light* (single low-risk change, no migration, no FATAL gate, reversible by redeploy) or *full* (anything else). Light keeps the record in the change's Evidence; full adds `RELEASE-NOTES.md`. (details: `references/release-management.md`)
2. **Freeze the candidate:** exact commit + included change ids; every change at `verifying`, all tasks checked.
3. **Decide:** evidence per change, gates (no `open`; every `planned` gate names its in-deployment resolution), cross-change risks, rollout order, rollback per target → GO / NO-GO / CONDITIONAL.
4. **Pre-flight and thresholds:** clean tree on the candidate, checks green, secrets present by name, restore point taken if a data gate exists; declare smoke checks, error limits, observation window and rollback trigger *before* deploying. (details: `references/deployment.md`)
5. **Deploy** only affected targets in dependency order, following project rules exactly.
6. **Verify:** run each smoke check (signed-out *and* signed-in paths; destructive checks only on throwaway records), observe the window, roll back on a declared trigger. Record the deployment. Move changes to `shipped` only on SUCCESS.
7. **Archive each change:** reconcile deltas with what shipped, `aipdk archive <id>` dry run, then `--apply`, then `aipdk validate --specs`. (details: `references/change-archive.md`)
8. **Report** to the owner in their language, 2–4 lines: what shipped, where to check, anything they must do.

## 10. Decision Rules
- No GO while any gate is `open` or evidence is missing.
- Success means every smoke check's actual result matched the expected one — not "deploy exited 0".
- Specs describe shipped behavior only: archive after SUCCESS, never before.
- Project agent rules override Kit defaults on mechanics; Kit gates still apply.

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
Release decision (schema in `references/release-management.md`); deployment record (schema in `references/deployment.md`) in `tasks.md` → Evidence; archived change folders with updated `delivery/specs/`; `RELEASE-NOTES.md` for full releases; the owner report.

Every output must also include, when applicable:
- status/version;
- inputs/evidence used;
- assumptions and unresolved questions;
- decisions/gate status;
- risks;
- recommended next skill.

## 13. Quality Checklist
Before completion, verify:
- [ ] Decision rests on recorded evidence, not memory.
- [ ] Thresholds and rollback were declared before deploying.
- [ ] Every smoke check has an actual result.
- [ ] Changes archived only after SUCCESS; `validate --specs` passes.
- [ ] Next action is unambiguous.

## 14. Quality / Fatal Gates
FATAL: any production-data step, irreversible action, or unresolved security issue — Owner confirmation naming the risk, restore point recorded first. QUALITY: rollout strategy trade-offs and conditional GO.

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
Upstream: `testing` (and `security-review` when required). Contract: `05_RULES/SPEC-CHANGE-CONTRACT.md`. References: `references/release-management.md`, `references/deployment.md`, `references/change-archive.md`. Template: `RELEASE-NOTES.md`.

## 17. Next-Skill Routing
`deliver` (session-end handoff); `knowledge` when the release surfaced a lesson; ROLLED BACK or PARTIAL → back to `coding` or `testing` with the recorded failure.

Do not invoke optional complexity automatically. Route to the smallest next skill that resolves the demonstrated need.

## 18. Minimal Execution Example
`fix-trip-delete-path`, medium risk, G2 FATAL `planned` ("wrong path deletes production trip — proven by a throwaway-trip smoke check"). Light release is not allowed (FATAL gate) → full decision: 212 tests passed on `3f2a…`, reviewed, rollback = redeploy previous build → GO. Deploy the trip app only per project rules; smoke: `/` 200, `/api/...` 401 signed out, signed-in page 200, `DELETE /api/trips/<throwaway>/Foo` 404 → SUCCESS; G2 → `resolved`; archive merges MODIFIED REQ-TRIP-004. Owner report: "The fix is live; nothing for you to do."

## 19. Agent Execution Addendum — v0.7.0
Consolidates `release-management` and `deployment` (v0.6.0 audit) and `change-archive` (v0.6.0). Release-weight table, readiness loop, deployment run loop, record schemas and archive reconciliation are preserved in `references/`.

### Exit Criteria
Done when the decision is recorded, every smoke check matched, changes are `archived` with valid specs, and the owner has the report — or the release is explicitly ROLLED BACK / PARTIAL with follow-ups.

### Anti-patterns
Deploying a dirty or unreviewed tree; success from exit codes; signed-out-only smoke checks; destructive checks on real data; archiving before SUCCESS.
