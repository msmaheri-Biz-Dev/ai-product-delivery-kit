---
name: code-review
description: "AIPDK BUILD skill. Evaluate a change for correctness, security, maintainability, compatibility, test adequacy, and unintended behavior. Use when: **change mode:** code changes before merge or release."
---

## Claude Layer Runtime
AIPDK v0.15.0. **First skill of the session: read `05_RULES/COMMON-PROTOCOL.md` once** — sections saying "Common protocol §N applies" depend on it. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs` in an installed project; in plugin mode the session-start message gives the runtime folder and the exact CLI path (`<plugin>/runtime/09_TOOLS/aipdk.mjs`); when that message is missing (some hosts do not run plugin hooks), the runtime is the `installPath` of `aipdk@aipdk-kit` in `~/.claude/plugins/installed_plugins.json` plus `/runtime`, never the `plugins/marketplaces/` clone.

# Skill: code-review

**Family:** BUILD  
**Status:** Agent-Executable v0.4.2  
**Source of truth:** `02_SKILLS/BUILD/code-review/SKILL.md`

## 1. Purpose
Evaluate a change for correctness, security, maintainability, compatibility, test adequacy, and unintended behavior.

## 2. When to Use
- **change mode:** code changes before merge or release.
- **codebase mode** (`system-review`): sample the riskiest modules, chosen from the graph and change history; report hot spots, duplication, dead code and outdated dependencies with what was sampled, not line-by-line comments.

## 3. When NOT to Use
Do not focus on stylistic preference when automated standards already decide it.

## 4. Required Inputs
Diff/PR, requirements, architecture/ADRs, test results, relevant code context.

## 5. Missing-Input Protocol
Common protocol §1 applies.

## 6. Preconditions
Common protocol §2 applies.

## 7. Roles / Persona
Common protocol §3 applies.

## 8. Tools / Capabilities
Common protocol §4 applies.

## 9. Step-by-Step Execution Protocol
1. Understand intended behavior and changed surface before commenting.
2. Review correctness: state, edge cases, error paths, concurrency, transactions, numerical/time/date issues.
3. Review security/privacy: authn/authz, injection, secrets, sensitive logs, tenant isolation, unsafe deserialization/input.
4. Review compatibility: API/schema/contracts, migrations, consumers, rollout/rollback.
5. Review tests for meaningful assertions, negative cases, regression coverage, and false confidence.
6. Review maintainability: duplication, unnecessary abstraction, coupling, naming, ownership boundaries.
7. Classify findings by severity: BLOCKER, MAJOR, MINOR, NIT. Explain impact and evidence.
8. Re-review resolved blockers and verify fixes rather than trusting description.
9. **UI changes:** no literal colors, sizes, radii, durations or easings outside the design tokens; no animation of layout properties (width, height, top, left, margin, box-shadow) where transform or opacity would do; components reused from the design system; the visual-review evidence exists (`ux-design` visual-review reference). A missing visual review is a MAJOR finding for a change that restyles screens.
10. **Excess code:** list what the diff could lose without losing approved behavior: code the codebase, the standard library, the platform or an existing dependency already provides; abstractions with one use; options nobody asked for; dead branches. One line per finding: where, what to remove, what replaces it. A diff that gets shorter is the best outcome; never propose cutting validation, error handling for data loss, security or accessibility. The review lists; it does not edit.

## 10. Decision Rules
Common protocol §5 applies, plus:

Block only for correctness, security, data, contract, maintainability risk above agreed threshold—not personal taste.

## 11. Evidence & Assumption Rules
Common protocol §6 applies.

## 12. Output Contract
Common protocol §7 applies, plus:

Review findings with severity, location, rationale, and required/suggested action. For a change, also one line under `tasks.md` "## Evidence": `<date> code review by <the author agent | another agent | a person>: <open findings, or "no open finding">` (or a `review.md` in the change folder when there is more to say). `aipdk` warns from `verifying` on when it is missing.

## 13. Quality Checklist
Common protocol §8 applies, plus:

Findings actionable and evidence-based; no unverified claims; blockers tied to risk; critical paths reviewed.

## 14. Quality / Fatal Gates
Common protocol §9 applies, plus:

FATAL for exploitable security/privacy/data-loss issues; QUALITY for maintainability/design trade-offs.

## 15. Failure & Escalation Rules
Common protocol §10 applies.

## 16. Dependencies
Common protocol §11 applies.

## 17. Next-Skill Routing
Common protocol §11 applies, plus:

coding for fixes; testing.

## 18. Minimal Execution Example
See §19 Worked Example.

## 19. Agent Execution Addendum — Delivery Core
### Primary / Reviewer Personas
- **Primary:** Software Engineer (independent of the author)
- **Specialist:** Security Reviewer when trust/auth/data boundaries change.

### Review Order
Review in this order to avoid style noise masking risk:
1. Intended behavior / requirement match.
2. Security, privacy and data integrity.
3. Correctness and edge/failure paths.
4. API/schema/backward compatibility and migration.
5. Test adequacy.
6. Maintainability/complexity.
7. Style only when not automated.

### Severity Rubric
- **BLOCKER:** likely security/privacy breach, data loss/corruption, broken critical behavior, unsafe migration, or release-blocking contract break.
- **MAJOR:** material correctness/reliability/maintainability issue needing fix before merge under normal policy.
- **MINOR:** bounded issue safe to defer with rationale.
- **NIT:** non-blocking readability/style suggestion.

### Finding Contract
Every BLOCKER/MAJOR finding must include:
`Location → observed code → failure/risk scenario → impact → required property/fix direction`.
Do not assert a bug without tracing a plausible execution path.

### Mandatory Review Output
```markdown
# Code Review
## Intent Understood
## Findings
| Severity | Location | Finding | Evidence/Scenario | Required Action |
## Test Gaps
## Compatibility / Migration
## Security / Privacy
## Questions
## Verdict: APPROVE / CHANGES REQUIRED / BLOCK
```

### Exit Criteria
APPROVE only if no unresolved BLOCKER/MAJOR remains under project policy and test evidence is adequate for changed risk surface.

### Worked Example
Weak: “This auth code looks unsafe.”
Valid: `BLOCKER — updateStatus(): caller-supplied accountId is used without ownership/role check; a user can update another tenant's record by changing the ID. Enforce object/tenant authorization server-side and add a cross-tenant negative test.`
