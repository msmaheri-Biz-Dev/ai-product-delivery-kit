---
name: coding
description: "AIPDK BUILD skill. Implement approved behavior with minimal, maintainable changes that preserve contracts and project standards. Use when: When requirements, relevant gates, and implementation intent are sufficiently clear."
---

## Claude Layer Runtime
AIPDK v0.13.7. **First skill of the session: read `05_RULES/COMMON-PROTOCOL.md` once** — sections saying "Common protocol §N applies" depend on it. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs` in an installed project; in plugin mode the session-start message gives the runtime folder and the exact CLI path (`<plugin>/runtime/09_TOOLS/aipdk.mjs`); when that message is missing (some hosts do not run plugin hooks), the runtime is the `installPath` of `aipdk@aipdk-kit` in `~/.claude/plugins/installed_plugins.json` plus `/runtime`, never the `plugins/marketplaces/` clone.

# Skill: coding

**Family:** BUILD  
**Status:** Agent-Executable v0.4.2  
**Source of truth:** `02_SKILLS/BUILD/coding/SKILL.md`

## 1. Purpose
Implement approved behavior with minimal, maintainable changes that preserve contracts and project standards.

## 2. When to Use
When requirements, relevant gates, and implementation intent are sufficiently clear.

## 3. When NOT to Use
Do not code through unresolved Fatal Gates or silently redesign approved architecture.

## 4. Required Inputs
Work item, acceptance criteria, architecture/ADRs, codebase context, standards, tests.

## 5. Missing-Input Protocol
Common protocol §1 applies.

## 6. Preconditions
Common protocol §2 applies.

## 7. Roles / Persona
Common protocol §3 applies.

## 8. Tools / Capabilities
Common protocol §4 applies.

## 9. Step-by-Step Execution Protocol
1. Read local project instructions and relevant code before editing. Identify affected contracts, tests, and data paths.
2. Restate implementation intent and verify no unresolved Fatal Gate blocks the change.
3. Make the smallest coherent change. Before writing new code, climb the **build-less ladder** and stop at the first rung that holds: (1) is it needed at all for the approved behavior? (2) does the codebase already do it? reuse it; (3) does the language's standard library do it? (4) does the platform do it (browser, runtime, database, framework)? (5) does a dependency the project already has do it? (6) is it one expression? (7) only then write the least code that works. Read the relevant code first; the ladder makes the solution small, not the reading. Never cut input validation at trust boundaries, data-loss handling, security or accessibility. A shortcut taken on purpose is marked in the code with `deferred:` and a reason, so it can be found later.
4. Handle validation, authorization, errors, concurrency, secrets, and logging according to project rules.
5. Add/update automated tests alongside behavior; include regression case for bugs.
6. Run the formatter, linter, typecheck and the tests **of the behavior you changed**, and capture evidence. The full suite runs once, at the end of the change (`testing` step 6, test budget); do not rerun it after every edit.
7. Review diff for accidental scope, dead code, sensitive data, debug artifacts, and backward compatibility.
8. Update docs/ADRs only when behavior or decisions changed; do not create documentation churn.
9. **Checkpoint** after each task group (`deliver` decision rules): tick the tasks, add a `STATUS.md` log line, commit on the change branch unless project rules forbid it. Temporary probe scripts go in the scratchpad or a temp folder, never in the test or source tree, and are deleted before the commit.

## 10. Decision Rules
Common protocol §5 applies, plus:

Do not weaken tests, security controls, or validation merely to make implementation pass. Escalate requirement/architecture conflict.

## 11. Evidence & Assumption Rules
Common protocol §6 applies.

## 12. Output Contract
Common protocol §7 applies, plus:

Code change + tests + concise implementation evidence/notes.

## 13. Quality Checklist
Common protocol §8 applies, plus:

Acceptance criteria satisfied; tests pass; no unexplained scope; standards followed; security/data implications checked.

## 14. Quality / Fatal Gates
Common protocol §9 applies, plus:

Never cross unresolved FATAL. QUALITY deviations require recorded decision if they alter approved architecture.

## 15. Failure & Escalation Rules
Common protocol §10 applies.

## 16. Dependencies
Common protocol §11 applies.

## 17. Next-Skill Routing
Common protocol §11 applies, plus:

code-review; testing.

## 18. Minimal Execution Example
See §19 Worked Example.

## 19. Agent Execution Addendum — Delivery Core
### Primary / Reviewer Personas
- **Primary:** Software Engineer
- **Reviewer:** Software Engineer (independent of the author, via `code-review`); Security Reviewer for security-sensitive changes.

### Change Protocol
1. Establish baseline: inspect relevant code, tests, contracts and current behavior.
2. State exact intended change and non-goals.
3. Identify blast radius: callers, schemas, persistence, auth, jobs/events, configs, tests.
   Start from `context.md`; for anything it does not cover use common protocol §12 (graph first, then targeted search) — never read directories to "get context".
4. Implement smallest coherent change.
5. Add/update tests before declaring completion.
6. Run project-prescribed formatter/linter/typecheck/tests; never invent results.
7. Inspect final diff for accidental files, secrets, debug code, disabled controls, compatibility breaks.
8. Produce implementation evidence.

### Change Safety Rules
- Never modify generated/vendor files unless the project explicitly requires it.
- Never weaken a failing test to match incorrect behavior.
- Never log credentials/tokens/private content for debugging.
- Schema/API breaking changes require approved migration/version decision.
- Security checks belong at trusted boundaries, not only in UI/client code.

### Completion Record
```markdown
## Implementation Evidence
- Work item / requirement IDs:
- Files changed:
- Behavior changed:
- Tests added/updated:
- Commands actually run:
- Results:
- Not run / reason:
- Compatibility/migration impact:
- Security/data impact:
- Remaining risk:
```

### Exit Criteria
DONE only when acceptance behavior is implemented, relevant automated checks actually pass (or failures are explicitly reported), diff is scoped, and no unresolved blocker is hidden.

### Worked Example
For a bug allowing unauthorized status updates: first reproduce with a failing authorization test, enforce authorization at server/domain boundary, run regression tests, then report the exact commands/results. Do not fix only by hiding the UI button.

## 20. Change-Unit Addendum (v0.6.0)
Inside a change folder: read `context.md` and the deltas before editing; work task by task in `tasks.md` order; tick a task only when its code *and* tests exist and the relevant check passes; if a task reveals ambiguity or a wrong requirement, stop, add an `[open]` item to `clarifications.md`, move `STATUS.md` back to `proposed` with a log line, and route to `change-proposal` — never silently implement a different behavior than the delta states. Append commands actually run to `tasks.md` → `## Evidence`.
