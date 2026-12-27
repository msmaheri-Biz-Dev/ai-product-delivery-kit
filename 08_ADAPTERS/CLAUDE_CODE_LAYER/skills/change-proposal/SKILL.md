---
name: change-proposal
description: "AIPDK SPECIFY skill. Turn a requested change into one on-disk work unit, `delivery/changes/<id>/`, that states why the change exists, exactly which behavior changes (as spec deltas), which risks it touches, and what state it is in — and clarify it with the owner until nothing an implementer would have to guess remains. Use when: Any feature, bug fix, behavior change, or behavior-preserving refactor in a codebase that uses a delivery root."
---

## Claude Layer Runtime
AIPDK v0.14.0. **First skill of the session: read `05_RULES/COMMON-PROTOCOL.md` once** — sections saying "Common protocol §N applies" depend on it. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs` in an installed project; in plugin mode the session-start message gives the runtime folder and the exact CLI path (`<plugin>/runtime/09_TOOLS/aipdk.mjs`); when that message is missing (some hosts do not run plugin hooks), the runtime is the `installPath` of `aipdk@aipdk-kit` in `~/.claude/plugins/installed_plugins.json` plus `/runtime`, never the `plugins/marketplaces/` clone.

# Skill: change-proposal

**Family:** SPECIFY  
**Status:** Agent-Executable v0.8.1 (field-tested on one project)  
**Source of truth:** `02_SKILLS/SPECIFY/change-proposal/SKILL.md`

## 1. Purpose
Turn a requested change into one on-disk work unit, `delivery/changes/<id>/`, that states why the change exists, exactly which behavior changes (as spec deltas), which risks it touches, and what state it is in — and clarify it with the owner until nothing an implementer would have to guess remains. Every implementation in the Kit happens inside such a unit.

## 2. When to Use
- Any feature, bug fix, behavior change, or behavior-preserving refactor in a codebase that uses a delivery root.
- Mid-implementation, when a task reveals an ambiguity: move the change back to `proposed` and run the clarify step (9b) only.
- As the per-slice step of `idea-to-product` / `feature-to-production`: each thin slice from `backlog` or `implementation-planning` becomes one change.

## 3. When NOT to Use
- Typo/formatting-only edits, dependency bumps with no behavior impact, and docs-only edits: record them in the commit message instead. If the owner wants a record anyway, use a light change (contract §11).
- Exploratory spikes that will be thrown away: time-box them, then propose.

## 4. Required Inputs
The request (issue, roadmap item, owner message), CONTEXT/DECISIONS/HANDOFF, base specs of touched capabilities (or the decision to run `spec-baseline`), and the owning delivery root.

## 5. Missing-Input Protocol
Common protocol §1 applies, plus:

Ambiguities are resolved in the clarify step (9b) with the owner — never by guessing.

## 6. Preconditions
Common protocol §2 applies, plus:

- `aipdk list` shows no active change with overlapping scope; if one exists, extend it or ask the owner.
- Every capability the change modifies has a base spec, **or** the change only ADDs a new capability, **or** the proposal declares `Spec impact: none`. Otherwise scaffold the change first (step 1), then run `spec-baseline` for that capability only and log it in the change's STATUS, then continue from step 2.

## 7. Roles / Persona
Common protocol §3 applies, plus:

Primary: Product Manager (why/scope) and Business Analyst (clarify step). Reviewer: Business Analyst (requirement wording), Solution Architect (impact, risk class), QA Engineer (is each scenario testable?); Security Reviewer when auth, personal data, secrets, retention or production data are touched.

## 8. Tools / Capabilities
Common protocol §4 applies, plus:

`node <kit>/09_TOOLS/aipdk.mjs new|validate|list`; repository read/search. Git branch creation follows project rules (e.g. project-prefixed branches).

## 9. Step-by-Step Execution Protocol
1. **Name it.** Choose a verb-first kebab id (`add-…`, `fix-…`, `migrate-…`, `remove-…`). Scaffold: `aipdk new <id> --workflow <workflow> --capability <cap>[,<cap>] [--risk low|medium|high]`. Behavior-preserving refactor: add `--no-spec-impact` (no empty delta files). Small low-risk change: add `--light` (contract §11).
2. **Why.** Write the problem with evidence (issue link, bug reproduction, roadmap item). No evidence → label ASSUMPTION.
3. **What changes / non-goals.** One bullet per behavior change; mark **BREAKING**. Non-goals list what a reader might assume but is excluded.
4. **Impact scan.** From code search, fill Impact: capabilities, modules, data/migrations, APIs/contracts (including consumers in other apps/packages), security/privacy. Unknown impact is written as UNKNOWN, not omitted.
   **Rollback plan** (`## Rollback plan`, contract §5a): trigger, how the code is undone, what happens to data (`no data change`, the reverse migration, or `forward-fix only — <why>` with its backup), and the check that proves the old behavior is back. Required before approval for risk medium/high.
   Use common protocol §12: `graphify path "<changed module>" "<neighbour>"` and `graphify query "what calls <X>" --budget 1500` expose callers and consumers in other apps/packages before any file is opened.
5. **Deltas.** For each capability, write `specs/<cap>/spec.md` in contract §4 syntax: ADDED for new rules (next free ID), MODIFIED as full replacement blocks, REMOVED with reason, RENAMED for title-only changes. Behavior-preserving work: `Spec impact: none — <reason>` and no delta.
6. **Risk class & gates.** low / medium / high with one-line reason. Write `gates.md`: always the QUALITY approval gate; if the Impact matches a `security-review` §2 trigger, add a gate "security review done" (FATAL when personal data reaches a new audience, else QUALITY); classify every other gate with the severity table in contract §7 (a write to regenerable production data without schema change, pinned by characterization tests, is QUALITY; schema changes, only-copy data, auth, personal data, licensing and irreversible actions are FATAL). A gate that can be decided only after coding (screenshots, device check) is written `[planned]` once the owner agreed that step with the proposal; `[open]` blocks `approved`. High risk → create `design.md` (options, decision, migration, rollback).
7. **Collect ambiguities** you noticed into `clarifications.md` as `[open]` items.
8. **Validate:** `aipdk validate <id>` must pass. Update `STATUS.md` (Risk, Owner, Branch, `Next`).

**9b. Clarify step** (details: `references/clarify.md`) — run unless there is no open item and risk is low (state that explicitly):
1. Scan every delta against the taxonomy: actors and permissions; data (limits, defaults, retention); states and transitions (twice, concurrent, out of order); errors and failures; boundaries (empty, max, time zones/calendars, locale/RTL); compatibility; scope edges.
2. Self-resolve from code, specs, DECISIONS and CONTEXT first; cite the source and fix the delta.
3. Classify what remains BLOCKING / MATERIAL / NON-BLOCKING; ask at most 5 questions per round, BLOCKING first, each with 2–4 options and a recommended default, in the owner's language.
4. Record in `clarifications.md` (contract §6); apply every answer to requirement text and scenarios immediately; add gates an answer reveals.
5. Repeat until no BLOCKING item is open; STATUS → `clarified`; `Next:` owner approval.

## 10. Decision Rules
Common protocol §5 applies, plus:

- Resolve every MATERIAL question that changes scope (split, in or out, which variant) before asking for proposal approval (G1); an approval given while scope was open is void when the scope changes.

- One change = one coherent, independently shippable behavior shift. If the what-changes list has unrelated bullets, split into multiple changes.
- A change that alters a shared contract (package, API used by another app) must list the consumer and add a QUALITY gate for its owner.
- Never MODIFY a requirement to match new code "because the code does it now"; state the behavior change explicitly in the proposal.

## 11. Evidence & Assumption Rules
Common protocol §6 applies.

## 12. Output Contract
Common protocol §7 applies, plus:

A change folder conforming to `05_RULES/SPEC-CHANGE-CONTRACT.md`: `STATUS.md` (stage `proposed`), `proposal.md`, deltas (or `Spec impact: none`), `clarifications.md`, `gates.md`, optional `design.md`; `aipdk validate <id>` passing; a 3–5 line summary for the owner.

## 13. Quality Checklist
Common protocol §8 applies, plus:

- [ ] Why has evidence or is labelled ASSUMPTION.
- [ ] Every what-changes bullet maps to a delta requirement (or Spec impact: none is justified).
- [ ] Every MODIFIED/REMOVED id exists in the base spec.
- [ ] FATAL categories were checked one by one.
- [ ] No overlapping active change.
- [ ] `aipdk validate <id>` passes.

## 14. Quality / Fatal Gates
Common protocol §9 applies, plus:

QUALITY: owner approval of proposal + deltas before `approved`. FATAL: as enumerated in step 6; they must be resolved or accepted before `approved`.

## 15. Failure & Escalation Rules
Common protocol §10 applies.

## 16. Dependencies
Common protocol §11 applies, plus:

Upstream: `spec-baseline` (when a modified capability has no spec); optionally `requirements` / `backlog` for the slice. Reference: `references/clarify.md` (former `clarify` skill: taxonomy, question rules, worked example). Contract: `05_RULES/SPEC-CHANGE-CONTRACT.md`. Tool: `09_TOOLS/aipdk.mjs`.

## 17. Next-Skill Routing
Common protocol §11 applies, plus:

Owner approval → `ux-design` if a user-facing flow changes → `implementation-planning` → `coding` ↔ `code-review` → `testing` → (`security-review` if a FATAL security gate exists) → `release` (decision, deploy, archive).

## 18. Minimal Execution Example
**Input:** "Deleting `/api/trips/1/Foo` must not delete trip 1." Base spec `trips` exists with REQ-TRIP-004.
**Execution:** `aipdk new fix-trip-delete-path --workflow bug-to-fix --capability trips`; Why cites the reproduction; delta MODIFIES REQ-TRIP-004 adding "only the exact path `/api/trips/:id`" and a scenario for the extra segment → 404; risk medium (deletes production data); gates: G1 QUALITY approval, G2 FATAL "a wrong path deletes a production trip — resolved when regression test proves 404"; no open clarifications; validate passes.
**Result:** change at `proposed`, `Next: owner approval (no open clarifications)`.

## 19. Field Audit Addendum — v0.8.1
Exercised on one existing production codebase: one behavior-preserving refactor with two MATERIAL clarifications and one FATAL gate, and one light version-control change.

### Exit Criteria
The impact scan names data, schema, test-versus-production differences and consumers, with UNKNOWN written out; gates are classified with the contract §7 severity table; every open question has options and a recommended default.

### Anti-patterns (seen in the field)
- Leaving an empty delta file beside `Spec impact: none`: use `--no-spec-impact`.
- Marking every write to production data FATAL, including regenerable cache data pinned by characterization tests: use the severity table.
- Recording gate approvals as architecture decision records: use the light decision log (contract §12).

### Worked Example
Impact scan for an ORM migration found, before any code: production has no migration-tool table (a generated baseline must never run there), the test database lacks two manual production migrations, and the test database driver lacks a method the ORM needs. Each became a clarification or a task; none became a surprise in review.
