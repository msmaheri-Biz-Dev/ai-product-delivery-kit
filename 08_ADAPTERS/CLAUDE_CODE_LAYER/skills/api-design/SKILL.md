---
name: api-design
description: "AIPDK DESIGN skill. Define stable, secure, evolvable service/interface contracts with explicit semantics and failure behavior. Use when: For internal/external APIs, events, commands, or integration contracts."
---

## Claude Layer Runtime
AIPDK v0.7.0. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs`.

# Skill: api-design

**Family:** DESIGN  
**Status:** Agent-Executable v0.6.0 (deep audit: delivery completion)  
**Source of truth:** `02_SKILLS/DESIGN/api-design/SKILL.md`

## 1. Purpose
Define stable, secure, evolvable service/interface contracts with explicit semantics and failure behavior.

## 2. When to Use
For internal/external APIs, events, commands, or integration contracts.

## 3. When NOT to Use
Do not expose internal persistence models directly as an API by default.

## 4. Required Inputs
Use cases, domain model, consumers, security model, NFRs, versioning constraints.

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
1. Identify consumer jobs and resources/commands/events; define ownership boundary.
2. Choose interaction style based on semantics: request/response, async event, streaming, batch.
3. Define request/response/event schemas, identifiers, validation, pagination/filtering, idempotency, concurrency semantics.
4. Define authentication, authorization, scopes, tenant boundaries, sensitive-field handling.
5. Specify errors with machine-readable codes, retryability, rate limits, timeouts, and partial failure behavior.
6. Define compatibility/versioning/deprecation policy and consumer migration strategy.
7. Add observability contract: correlation IDs, audit events, key metrics without leaking secrets/PII.
8. Produce examples and contract tests for happy, invalid, unauthorized, conflict, and dependency-failure cases.

## 10. Decision Rules
Semantic compatibility matters more than endpoint aesthetics. Breaking changes require migration/deprecation plan.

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
API-SPEC.md/OpenAPI/event schema + security/error/versioning notes.

Every output must also include, when applicable:
- status/version;
- inputs/evidence used;
- assumptions and unresolved questions;
- decisions/gate status;
- risks;
- recommended next skill.

## 13. Quality Checklist
Contract complete; authorization explicit; failure/idempotency defined; compatibility strategy present; examples testable.

Before completion, verify:
- [ ] Required inputs were used or missing inputs were explicitly handled.
- [ ] Output is traceable to evidence and approved decisions.
- [ ] No unresolved contradiction is hidden.
- [ ] Fatal/Quality Gate classification is respected.
- [ ] Next action is unambiguous.

## 14. Quality / Fatal Gates
FATAL for auth/privacy/security boundary violations; QUALITY for interface style/versioning choices.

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
implementation-planning; coding; testing.

Do not invoke optional complexity automatically. Route to the smallest next skill that resolves the demonstrated need.

## 18. Minimal Execution Example
**Input:** a valid project request plus its authoritative upstream artifacts.  
**Execution:** follow Sections 5–15 in order; do not skip gates.  
**Result:** produce the declared artifact, quality-check it, record decisions, then route using Section 17.
## 19. Agent Execution Addendum — Delivery Completion (v0.6.0)

### Primary / Reviewer Personas
- **Primary:** Solution Architect (new contracts) or Software Engineer (changes to an existing contract)
- **Reviewer:** Security Reviewer for every authn/authz, tenant or sensitive-field decision; QA Engineer for contract-test coverage; Consumer Owner of each affected consumer for breaking changes.

### Contract Design Loop
1. **Consumers first.** List every consumer (app, package, job, external client) and the jobs it performs. An operation without a consumer job is not added.
2. **Baseline (existing API).** Read the current routes/handlers and tests; record current behavior per operation — status codes, error bodies, auth checks — before changing anything. Existing behavior is the compatibility contract even if undocumented.
3. **Per operation**, fill the operation block of `04_TEMPLATES/API-SPEC.md`: request/response schema with limits, auth rule, idempotency/concurrency, errors, examples.
4. **Classify each change** with the compatibility rubric below.
5. **Error model once, reused:** one envelope, machine-readable codes, correlation id, retryable flag; messages never contain secrets, tokens or other users' data.
6. **Derive contract tests** — for every operation: happy, invalid input, unauthenticated, unauthorized (other owner/tenant), conflict/idempotent retry, dependency failure.
7. Close with the exit criteria; unresolved auth or ownership questions go to `change-proposal`.

### Compatibility Rubric
| Change | Class | Required |
|---|---|---|
| Add optional request field / new response field / new operation | additive | contract test |
| Tighten validation, change default, change status code or error code | **breaking-behavioral** | consumer list + migration note + QUALITY gate per consumer owner |
| Remove/rename field or operation, change type or auth rule | **breaking** | new version or deprecation window + consumer migration plan + QUALITY gate |
| Widen access (more callers can read/write) | **security-relevant** | FATAL gate until Security Reviewer resolves |

### Mandatory Output Schema
`API-SPEC.md` following `04_TEMPLATES/API-SPEC.md` (all 10 sections; "n/a — reason" allowed, silence is not), plus a change table:
```markdown
| Operation | Change | Class | Consumers affected | Migration |
|---|---|---|---|---|
```

### Exit Criteria
READY when every operation has auth, errors and examples; every change is classified; breaking changes carry a migration plan and consumer sign-off gate; every access-widening change has a FATAL gate; the contract-test list covers all six cases per operation.

### Change-Unit Integration
Each operation's behavior is expressed as requirements in the change delta (one requirement per rule, scenarios = contract tests). Compatibility classes become gates in `gates.md`.

### Anti-patterns
- Exposing the database row as the response ("just return the trip object").
- Authorization checked only in the UI.
- Changing an error code as a "harmless cleanup".
- Relying on path-pattern accidents (extra segments silently matching an operation).

### Worked Example
Change: add `POST /api/trips/:id/share`. Consumers: trip SPA only. Baseline: `/api/trips/:id` routes require session + membership. Operation: body `{ expiresInDays?: 1..30 = 7 }`; 201 `{ url, expiresAt }`; errors 401 unauthenticated, 403 not a member, 404 unknown trip, 422 out-of-range days. Class: new operation = additive, **but** it widens read access to signed-out holders of the link → FATAL gate "share link exposes trip data to anyone holding the URL" until Security Reviewer confirms scope (read-only, no member names, revocable). Contract tests: 6 cases listed, including "member of another couple → 403".
