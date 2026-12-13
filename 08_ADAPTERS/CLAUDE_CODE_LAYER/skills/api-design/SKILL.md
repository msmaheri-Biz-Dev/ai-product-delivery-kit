---
name: api-design
description: "AIPDK DESIGN skill. Define stable, secure, evolvable service/interface contracts with explicit semantics and failure behavior. Use when: For internal/external APIs, events, commands, or integration contracts."
---

## Claude Layer Runtime
AIPDK v0.13.4. **First skill of the session: read `05_RULES/COMMON-PROTOCOL.md` once** — sections saying "Common protocol §N applies" depend on it. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs` in an installed project; in plugin mode the session-start message gives the runtime folder and the exact CLI path (`<plugin>/runtime/09_TOOLS/aipdk.mjs`); when that message is missing (some hosts do not run plugin hooks), the runtime is the `installPath` of `aipdk@aipdk-kit` in `~/.claude/plugins/installed_plugins.json` plus `/runtime`, never the `plugins/marketplaces/` clone.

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
Common protocol §1 applies.

## 6. Preconditions
Common protocol §2 applies.

## 7. Roles / Persona
Common protocol §3 applies.

## 8. Tools / Capabilities
Common protocol §4 applies.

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
Common protocol §5 applies, plus:

Semantic compatibility matters more than endpoint aesthetics. Breaking changes require migration/deprecation plan.

## 11. Evidence & Assumption Rules
Common protocol §6 applies.

## 12. Output Contract
Common protocol §7 applies, plus:

API-SPEC.md/OpenAPI/event schema + security/error/versioning notes. Written at the path `DOCS-MAP.md` names for it (default under `docs/`); if it lives elsewhere, fix the map.

## 13. Quality Checklist
Common protocol §8 applies, plus:

Contract complete; authorization explicit; failure/idempotency defined; compatibility strategy present; examples testable.

## 14. Quality / Fatal Gates
Common protocol §9 applies, plus:

FATAL for auth/privacy/security boundary violations; QUALITY for interface style/versioning choices.

## 15. Failure & Escalation Rules
Common protocol §10 applies.

## 16. Dependencies
Common protocol §11 applies.

## 17. Next-Skill Routing
Common protocol §11 applies, plus:

implementation-planning; coding; testing.

## 18. Minimal Execution Example
See §19 Worked Example.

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
