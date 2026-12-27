---
name: testing
description: "AIPDK VERIFY skill. Design and execute risk-based verification that product behavior, integrations, NFRs, and regressions meet acceptance criteria. Use when: Before release and throughout implementation."
---

## Claude Layer Runtime
AIPDK v0.15.0. **First skill of the session: read `05_RULES/COMMON-PROTOCOL.md` once** — sections saying "Common protocol §N applies" depend on it. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs` in an installed project; in plugin mode the session-start message gives the runtime folder and the exact CLI path (`<plugin>/runtime/09_TOOLS/aipdk.mjs`); when that message is missing (some hosts do not run plugin hooks), the runtime is the `installPath` of `aipdk@aipdk-kit` in `~/.claude/plugins/installed_plugins.json` plus `/runtime`, never the `plugins/marketplaces/` clone.

# Skill: testing

**Family:** VERIFY  
**Status:** Agent-Executable v0.4.2  
**Source of truth:** `02_SKILLS/VERIFY/testing/SKILL.md`

## 1. Purpose
Design and execute risk-based verification that product behavior, integrations, NFRs, and regressions meet acceptance criteria.

## 2. When to Use
- Before release and throughout implementation.
- **coverage-map mode** (`system-review`): list capabilities, the tests that cover them, and risky paths without tests.

## 3. When NOT to Use
Do not equate test count or coverage percentage with adequate risk coverage.

## 4. Required Inputs
Requirements/acceptance criteria, architecture, code, risk model, environments, test data.

## 5. Missing-Input Protocol
Common protocol §1 applies.

## 6. Preconditions
Common protocol §2 applies.

## 7. Roles / Persona
Common protocol §3 applies.

## 8. Tools / Capabilities
Common protocol §4 applies.

## 9. Step-by-Step Execution Protocol
1. Create requirement-to-test traceability and rank scenarios by impact × likelihood × change risk.
2. Cover happy paths, boundaries, invalid input, permissions, state transitions, retries/timeouts, dependency failures, concurrency where relevant.
3. Select test levels deliberately: unit, component, contract, integration, end-to-end, exploratory, performance/security.
4. Define deterministic test data and environment assumptions; avoid production personal data unless explicitly authorized.
5. Execute tests and record reproducible failures with expected/actual evidence. **Know which build you are testing:** when the tests start or reuse a local server, each worktree uses its own port and starts its own server (in Playwright: `reuseExistingServer: false` and a strict port, set through an environment variable or a config of its own). A server left on a shared port serves another worktree's or an older build, so neither its passes nor its failures count.
6. **Test budget.** Assess the regression surface, then spend test time in this order:
   - **While working:** only the tests of the behavior being changed (one file, one title filter, one browser or device project). After a fix, rerun what failed, not everything.
   - **Full suite once,** when the change is finished and before the owner is asked to approve the release, in the background, while other work that does not touch the code goes on. It counts only for the code it ran on: record the commit and the result in Evidence. Code changed after it → rerun the affected tests; run everything again only when the change reaches shared code (data layer, auth, routing, build or test setup) or the project rules ask for it.
   - **Flaky test** (passes and fails on the same code): repeat it at most three times to confirm it is flaky, and look for the cause once, for at most about ten minutes. Not found → record it (`aipdk unknown add`, and under Skipped / Flaky / Blocked in the results) and go on. Two exceptions, where the cause must be found before release: the test covers the behavior of this very change, or it guards data, money, security or permissions. Never make it pass by raising a timeout, adding retries or deleting it without saying so.
   - **Slow suite** (the full run takes more than about five minutes, or testing took longer than building): say so in the report with the minutes, and propose a separate change to speed it up.
7. Check NFRs with appropriate measurements rather than functional proxies.
8. Summarize residual risk, skipped tests, flaky tests, and release recommendation.
9. **Traceability:** name tests after the requirement they prove (`REQ-<CODE>-<NNN>: …`); in an existing codebase, add the ids to every test this change adds or touches (title or a comment beside it), without renaming unrelated tests. Run `aipdk trace --change <id>` and either test every uncovered scenario of the change's capabilities or record it in `delivery/test-exemptions.md` with a reason. A coverage map written only as prose in `tasks.md` does not count.
10. **Security scans** at the project's baseline level (see `security-review` step 9) run with the other checks; their summary goes to Evidence.

## 10. Decision Rules
Common protocol §5 applies, plus:

A failing critical scenario is not waived by overall pass rate, nor by the test budget: the budget limits repetition, never coverage. Test gaps are explicit residual risk.

## 11. Evidence & Assumption Rules
Common protocol §6 applies.

## 12. Output Contract
Common protocol §7 applies, plus:

TEST-PLAN/RESULTS with traceability, evidence, defects, residual risk, recommendation.

## 13. Quality Checklist
Common protocol §8 applies, plus:

Critical requirements covered; every check and suite reports how many files or tests it ran, and zero counts as a failure, not a pass; a new check or regression test was seen failing once before its pass is trusted; negative/security paths included; failures reproducible; residual risk visible.

## 14. Quality / Fatal Gates
Common protocol §9 applies, plus:

FATAL for unresolved critical safety/security/data-loss tests; QUALITY for accepted non-critical residual defects.

## 15. Failure & Escalation Rules
Common protocol §10 applies.

## 16. Dependencies
Common protocol §11 applies.

## 17. Next-Skill Routing
Common protocol §11 applies, plus:

security-review; release.

## 18. Minimal Execution Example
See §19 Worked Example.

## 19. Agent Execution Addendum — Delivery Core
### Primary / Reviewer Personas
- **Primary:** QA Engineer
- **Reviewers:** Software Engineer for automation feasibility; Security Reviewer for abuse/security cases.

### Risk-Based Test Design
Score scenarios with `Impact 1–3 × Likelihood 1–3 × Change Exposure 1–3`.
- 18–27: Critical — mandatory before release.
- 8–17: High — normally mandatory; any deferral requires rationale.
- 1–7: Standard — cover proportionally.

### Scenario Matrix
For each requirement consider: happy path, boundary, invalid input, permission/tenant, state transition, duplicate/idempotency, timeout/retry, dependency failure, concurrency, migration/backward compatibility, accessibility/performance/security where applicable.

### Mandatory Output Schema
```markdown
# Test Plan & Results
## Scope / Candidate Version
## Risk Matrix
## Requirement Traceability
| Requirement | Scenario | Risk Score | Level | Result | Evidence |
## Automated Tests
## Integration / Contract Tests
## Exploratory Scenarios
## NFR Tests
## Defects
## Skipped / Flaky / Blocked
## Residual Risk
## Recommendation: GO / NO-GO / CONDITIONAL
```

### Evidence Rules
A test result must identify actual execution evidence or be marked `NOT RUN`. Planned tests are never reported as passed.

### Exit Criteria
GO only if all Critical scenarios pass, no Fatal defect remains, mandatory High scenarios pass or are explicitly accepted under policy, and residual risk is stated.

### Worked Example
Payment retry change: include duplicate request/idempotency, timeout after provider accepted payment, retry after ambiguous response, concurrent retry, and audit consistency—not only a successful payment.

## 20. Change-Unit Addendum (v0.6.0)
When automated tests run against a stand-in (a mocked driver or in-memory database), check the critical queries once on the real engine locally, never against production. Keep that check as a reusable project script and name it in `context.md`, so later changes run it instead of rebuilding it.
Inside a change folder: derive the coverage matrix from the delta scenarios (each `WHEN/THEN` scenario → at least one automated test or a recorded reason why not). For `Spec impact: none` refactors, the base spec's scenarios are the regression suite. Record results in `tasks.md` → `## Evidence`; move `STATUS.md` to `verifying` → (after release) `shipped` only when the evidence exists.
