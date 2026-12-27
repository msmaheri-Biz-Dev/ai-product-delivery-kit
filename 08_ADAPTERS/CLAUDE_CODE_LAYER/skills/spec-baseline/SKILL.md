---
name: spec-baseline
description: "AIPDK SPECIFY skill. Capture the *current, observed* behavior of one capability of an existing system as a spec under `delivery/specs/<capability>/spec.md`, so later changes can be expressed as deltas against verified behavior instead of against memory. Use when: A change will touch a capability that has no spec yet (brownfield adoption)."
---

## Claude Layer Runtime
AIPDK v0.15.0. **First skill of the session: read `05_RULES/COMMON-PROTOCOL.md` once** — sections saying "Common protocol §N applies" depend on it. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs` in an installed project; in plugin mode the session-start message gives the runtime folder and the exact CLI path (`<plugin>/runtime/09_TOOLS/aipdk.mjs`); when that message is missing (some hosts do not run plugin hooks), the runtime is the `installPath` of `aipdk@aipdk-kit` in `~/.claude/plugins/installed_plugins.json` plus `/runtime`, never the `plugins/marketplaces/` clone.

# Skill: spec-baseline

**Family:** SPECIFY  
**Status:** Agent-Executable v0.8.1 (field-tested on one project)  
**Source of truth:** `02_SKILLS/SPECIFY/spec-baseline/SKILL.md`

## 1. Purpose
Capture the *current, observed* behavior of one capability of an existing system as a spec under `delivery/specs/<capability>/spec.md`, so later changes can be expressed as deltas against verified behavior instead of against memory.

## 2. When to Use
- A change will touch a capability that has no spec yet (brownfield adoption).
- A refactor/migration must preserve behavior and needs an explicit baseline to check against.
- An existing spec is known to be stale and the owner asks for it to be re-baselined.
- **recheck mode:** detect drift between an existing spec and the current code, for example after work done outside the kit.

## 3. When NOT to Use
- Do not baseline the whole system up front; baseline only capabilities a planned change touches.
- Do not use it to design new behavior (that is `change-proposal`).
- Do not use it when the code is not accessible; a spec written from recollection is not a baseline.

## 4. Required Inputs
Capability name and boundary (entry points, modules, data tables); repository access; existing tests; relevant DECISIONS/ADRs; optionally production observations the owner provides.

## 5. Missing-Input Protocol
Common protocol §1 applies, plus:

Specific to this skill: an unclear capability boundary is MATERIAL; no code access is BLOCKING.

## 6. Preconditions
Common protocol §2 applies, plus:

- Locate the owning delivery root (`05_RULES/SPEC-CHANGE-CONTRACT.md` §2); run `aipdk init` if it does not exist.
- Confirm no spec for this capability exists, or that re-baselining was requested.

## 7. Roles / Persona
Common protocol §3 applies, plus:

Primary: Business Analyst (behavior as observable contract). Supporting: Software Engineer (reading code/tests), QA Engineer (scenario completeness). Persona controls perspective; this Skill controls method.

## 8. Tools / Capabilities
Common protocol §4 applies, plus:

Read-only repository access (search, read), test runner (read-only execution of existing tests is allowed), `aipdk` CLI. Never write to production systems to "observe" behavior.

## 9. Step-by-Step Execution Protocol
1. **Bound the capability.** List entry points (routes, commands, jobs, UI screens), the modules implementing them, and the data they own. Write the boundary into `## Scope`. Anything outside is a neighbouring capability — name it, don't spec it.
   Find entry points and their modules with common protocol §12 first (`graphify query "entry points for <capability>" --budget 1500`, then `graphify path` from each entry point to the data it touches); read only the files named.
2. **Choose a code.** Pick an upper-case `Code:` (e.g. `TRIP`) unique across `delivery/specs/`.
3. **Harvest behavior from tests first.** Each existing test that asserts behavior yields a candidate requirement + scenario. Record `Source: FACT — <test name/file>`.
4. **Harvest from code second.** For each entry point, read: authorization checks, validation, success result, error results (status codes/messages), side effects (writes, emails, jobs), and ordering/limits. Each distinct rule → a requirement. Record `Source: FACT — <file:line>`.
5. **Mark what is not proven.** Behavior you reason about but cannot point to (e.g. "probably idempotent") is `INFERRED` with a reason. Behavior that looks like a bug is recorded as-is with `Note: suspected defect` — a baseline describes what *is*, not what *should be*.
6. **Write requirements** in contract syntax (§3): one rule per requirement, `SHALL/MUST`, at least one `WHEN/THEN` scenario, including one error/denial scenario for every guarded operation.
7. **Coverage check.** Every entry point from step 1 appears in ≥1 requirement; every requirement has ≥1 scenario; list untested FACT requirements under `## Coverage gaps` (they are candidates for characterization tests).
8. **Validate** with `node <kit>/09_TOOLS/aipdk.mjs validate --specs`; fix every error.
9. **Review with owner** (QUALITY gate): present the suspected defects and INFERRED items explicitly; the owner decides which become changes.
10. **Recheck mode:** diff the capability's files since the spec's `Baseline:` commit (`git diff <commit>..HEAD -- <paths>`); re-harvest only what changed; report each difference as drift (behavior changed without an archived change) or as a missed archive; the owner decides whether the spec or the code is right; then update `Baseline:`.

## 10. Decision Rules
Common protocol §5 applies, plus:

- A baseline never "fixes" behavior. Desired changes go to `change-proposal`.
- If test and code disagree, the code's observed behavior is the baseline; record the failing/obsolete test under `## Coverage gaps`.
- Split a capability when its spec exceeds ~25 requirements or has two unrelated data owners.

## 11. Evidence & Assumption Rules
Common protocol §6 applies, plus:

- If freshness matters, record source/version/date. Record the commit hash the baseline was taken from in the spec header (`Baseline: <commit>`).

## 12. Output Contract
Common protocol §7 applies, plus:

`delivery/specs/<capability>/spec.md` conforming to `05_RULES/SPEC-CHANGE-CONTRACT.md` §3, with `## Scope`, `Baseline:` commit, requirements, and `## Coverage gaps`; plus a short report: entry points covered, FACT/INFERRED counts, suspected defects.

## 13. Quality Checklist
Common protocol §8 applies, plus:

- [ ] Every entry point in scope maps to ≥1 requirement.
- [ ] No INFERRED behavior is labelled FACT; every FACT cites a file, line or test that exists (`aipdk evidence` lists none).
- [ ] Every guarded operation has a denial scenario.
- [ ] `aipdk validate --specs` passes.
- [ ] Suspected defects are listed, not silently corrected.

## 14. Quality / Fatal Gates
Common protocol §9 applies, plus:

QUALITY: owner review of the baseline before the first change delta is written against it. FATAL: none by default; becomes FATAL if baselining would require reading production personal data — stop and ask.

## 15. Failure & Escalation Rules
Common protocol §10 applies.

## 16. Dependencies
Common protocol §11 applies, plus:

Upstream: `project-bootstrap` (context exists). Contract: `05_RULES/SPEC-CHANGE-CONTRACT.md`. Tool: `09_TOOLS/aipdk.mjs`.

## 17. Next-Skill Routing
Common protocol §11 applies, plus:

`change-proposal` (the change that motivated the baseline); `testing` when coverage gaps must be closed with characterization tests before a behavior-preserving refactor.

## 18. Minimal Execution Example
**Input:** "Migrate trip queries to the new ORM without changing behavior." No `delivery/specs/trips/`.
**Execution:** bound = `/api/trips/*` routes + `src/routes/trips.js` + tables `trips`, `votes`; code `TRIP`; harvest 14 requirements from 31 tests and route code; 2 INFERRED (ordering of list results); 1 suspected defect (DELETE on `/api/trips/1/Foo`); `aipdk validate --specs` passes; owner reviews.
**Result:** `delivery/specs/trips/spec.md` at baseline commit `abc123`; route to `change-proposal` for `migrate-trips-orm` with `Spec impact: none`, and to `testing` for the 3 FACT requirements without tests.

## 19. Field Audit Addendum — v0.8.1
Exercised on one capability of an existing production codebase (14 requirements, 3 suspected defects, 7 coverage gaps).

### Exit Criteria
Every entry point maps to a requirement; INFERRED behavior is labelled; every guarded operation has a denial scenario; suspected defects are listed, not fixed; `aipdk validate --specs` passes.

### Anti-patterns (seen in the field)
- Asking the knowledge graph for an exact identifier (a query call, a table name): search the text directly (common protocol §12 step 0).
- Running the baseline before the change exists, with nowhere to log it: scaffold the change first (`deliver` stage "(none)").

### Worked Example
A list query without `ORDER BY` returned "the first three places" in the database's internal order. The baseline recorded that order as INFERRED, which later made the owner require the migrated query to keep it, instead of a rewrite silently changing which places were summarised. The denial-scenario rule exposed three untested guarded paths (admin 403, service 503, rate limit 429).
