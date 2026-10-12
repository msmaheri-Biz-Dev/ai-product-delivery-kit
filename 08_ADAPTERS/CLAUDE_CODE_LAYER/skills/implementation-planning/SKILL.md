---
name: implementation-planning
description: "AIPDK BUILD skill. Convert approved scope and architecture into an executable, dependency-aware delivery plan with verification points. Use when: Before coding non-trivial work."
---

## Claude Layer Runtime
AIPDK v0.12.13. **First skill of the session: read `05_RULES/COMMON-PROTOCOL.md` once** — sections saying "Common protocol §N applies" depend on it. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs` in an installed project; in plugin mode the session-start message gives the runtime folder and the exact CLI path (`<plugin>/runtime/09_TOOLS/aipdk.mjs`); when that message is missing (some hosts do not run plugin hooks), the runtime is the `installPath` of `aipdk@aipdk-kit` in `~/.claude/plugins/installed_plugins.json` plus `/runtime`, never the `plugins/marketplaces/` clone.

# Skill: implementation-planning

**Family:** BUILD  
**Status:** Agent-Executable v0.4.2  
**Source of truth:** `02_SKILLS/BUILD/implementation-planning/SKILL.md`

## 1. Purpose
Convert approved scope and architecture into an executable, dependency-aware delivery plan with verification points.

## 2. When to Use
Before coding non-trivial work.

## 3. When NOT to Use
Do not create fake precision for uncertain tasks; use spikes/ranges where needed.

## 4. Required Inputs
PRD/requirements, architecture/ADRs, backlog, team/tool constraints, release expectations.

## 5. Missing-Input Protocol
Common protocol §1 applies.

## 6. Preconditions
Common protocol §2 applies.

## 7. Roles / Persona
Common protocol §3 applies.

## 8. Tools / Capabilities
Common protocol §4 applies.

## 9. Step-by-Step Execution Protocol
1. Identify deliverable slices and map each to requirements and architecture components.
2. Build dependency graph including external approvals, data migrations, environments, contracts, and test fixtures.
3. Separate enabling work, feature slices, migrations, observability, security, documentation, and release work.
4. Estimate using ranges/confidence where uncertainty is meaningful; identify critical path.
5. Define implementation order that preserves deployability and backward compatibility.
6. Attach definition-of-done and verification evidence to each work item.
7. Plan feature flags, migration phases, rollback/roll-forward, and integration checkpoints.
8. Surface unresolved blockers and decisions; do not bury them inside tasks.

## 10. Decision Rules
Common protocol §5 applies, plus:

Prefer thin end-to-end increments. Unknown high-risk work becomes an explicit spike, not a hidden estimate.

## 11. Evidence & Assumption Rules
Common protocol §6 applies.

## 12. Output Contract
Common protocol §7 applies, plus:

IMPLEMENTATION-PLAN.md + ordered work items/dependencies/checkpoints.

## 13. Quality Checklist
Common protocol §8 applies, plus:

Traceable to scope; dependencies explicit; migration/release/testing included; uncertainty visible; each slice verifiable.

## 14. Quality / Fatal Gates
Common protocol §9 applies, plus:

QUALITY; FATAL if plan includes unresolved destructive data/security actions.

## 15. Failure & Escalation Rules
Common protocol §10 applies.

## 16. Dependencies
Common protocol §11 applies.

## 17. Next-Skill Routing
Common protocol §11 applies, plus:

coding; testing; release.

## 18. Minimal Execution Example
See §19 Worked Example.

## 19. Agent Execution Addendum — Delivery Core
### Primary / Reviewer Personas
- **Primary:** Software Engineer (planning perspective: sequencing, dependencies, risk)
- **Reviewers:** Solution Architect for dependency/architecture integrity; Product Manager for delivery slices.

### Planning Loop
1. Build `Requirement → Component → Change → Verification` map.
2. Identify hard dependencies and external prerequisites.
3. Create vertical delivery slices before component-only tasks.
4. Separate migrations, observability, tests, security, documentation and release work.
5. Assign uncertainty `LOW/MEDIUM/HIGH`; HIGH uncertainty with material impact becomes an explicit spike.
6. Order work to preserve backward compatibility and deployability.
7. Define evidence-of-done per slice.
8. Run critical-path and readiness checks.

### Mandatory Output Schema
```markdown
# Implementation Plan
## Scope & References
## Delivery Slices
| ID | Outcome | Requirements | Components | Dependencies | Risk | Verification |
## Enablers / Spikes
## Data / Migration Work
## Integration Work
## Test & Security Work
## Observability
## Release / Feature Flag / Rollback
## Dependency Graph
## Critical Path
## Blockers & Decisions
## Readiness
```

### Exit Criteria
READY for coding when the first slice is independently implementable/testable, required ADRs exist, no unresolved Fatal Gate blocks it, dependencies are available or sequenced, and rollback/migration behavior is defined where applicable.

### Worked Example
Do not plan “backend → frontend → tests.” Prefer “Slice 1: authorized user can submit request end-to-end behind feature flag,” including API, minimal UI, persistence, authorization, tests and telemetry needed to verify that slice.

## 20. Change-Unit Addendum (v0.6.0)
When the work runs inside a change folder (`05_RULES/SPEC-CHANGE-CONTRACT.md`), this skill's plan is persisted as two files instead of a free-form plan:
- `tasks.md` — ordered, grouped checklist; every task cites the requirement IDs it satisfies or `(non-functional)`; include test tasks next to the behavior they verify, migration/backup tasks before the code that needs them, and a final verification group.
- `context.md` — the implementer's context pack (template `04_TEMPLATES/change/context.md`): goal, requirements in scope, relevant code paths with why, contracts that must not break (including other apps/packages), decisions/constraints, exact check/test commands, open gates, known pitfalls. Paths and commands must be verified by reading the repository, not guessed.
- Build the "Relevant code" list of `context.md` from common protocol §12 answers (graph queries or targeted search), listing only files the implementer must open, with line ranges where useful. `context.md` must stay within its token budget (common protocol §13); link specs and ADRs instead of pasting them.

The verification group always ends with `aipdk trace --change <id>` (zero uncovered or exempted). UI changes get a visual-review task (both widths, both themes, changed states) before verification; at security level L2 and above, a scan task. Keep a reusable screenshot script the way `testing` keeps a real-engine check.

Exit: `aipdk validate <id>` passes and `STATUS.md` moves to `planned`.
