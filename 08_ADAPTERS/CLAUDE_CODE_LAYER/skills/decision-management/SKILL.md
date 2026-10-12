---
name: decision-management
description: "AIPDK GOVERN skill. Make consequential choices traceable by recording context, options, rationale, gate class, owner, and consequences. Use when: Whenever a decision changes scope, architecture, risk acceptance, data handling, or delivery policy."
---

## Claude Layer Runtime
AIPDK v0.12.13. **First skill of the session: read `05_RULES/COMMON-PROTOCOL.md` once** — sections saying "Common protocol §N applies" depend on it. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs` in an installed project; in plugin mode the session-start message gives the runtime folder and the exact CLI path (`<plugin>/runtime/09_TOOLS/aipdk.mjs`); when that message is missing (some hosts do not run plugin hooks), the runtime is the `installPath` of `aipdk@aipdk-kit` in `~/.claude/plugins/installed_plugins.json` plus `/runtime`, never the `plugins/marketplaces/` clone.

# Skill: decision-management

**Family:** GOVERN  
**Status:** Agent-Executable v0.6.0 (deep audit: delivery completion)  
**Source of truth:** `02_SKILLS/GOVERN/decision-management/SKILL.md`

## 1. Purpose
Make consequential choices traceable by recording context, options, rationale, gate class, owner, and consequences.

## 2. When to Use
Whenever a decision changes scope, architecture, risk acceptance, data handling, or delivery policy.

## 3. When NOT to Use
Do not log routine implementation choices that have no meaningful future consequence.

## 4. Required Inputs
Decision context, options, evidence, constraints, gate classification, decision owner.

## 5. Missing-Input Protocol
Common protocol §1 applies.

## 6. Preconditions
Common protocol §2 applies.

## 7. Roles / Persona
Common protocol §3 applies.

## 8. Tools / Capabilities
Common protocol §4 applies.

## 9. Step-by-Step Execution Protocol
1. State the decision question and why it is needed now.
2. List viable options including defer/no-change when valid.
3. Compare options against explicit criteria and evidence; distinguish fact from forecast.
4. Classify gate using owning ADR: FATAL or QUALITY. Never downgrade severity ad hoc.
5. For FATAL, state specific risk and capture explicit second confirmation naming accepted risk and decision-maker.
6. Record decision, rationale, rejected alternatives, consequences, review/reversal trigger, date/owner.
7. Link affected artifacts and update them if the decision changes approved assumptions.

## 10. Decision Rules
Common protocol §5 applies, plus:

Fatal risk acceptance requires explicit informed confirmation; absence of response is not consent.

## 11. Evidence & Assumption Rules
Common protocol §6 applies.

## 12. Output Contract
Common protocol §7 applies, plus:

DECISIONS.md entry and ADR update where architectural.

## 13. Quality Checklist
Common protocol §8 applies, plus:

Decision question/options/rationale/owner clear; gate class consistent; consequences and reversal conditions recorded.

## 14. Quality / Fatal Gates
Common protocol §9 applies, plus:

Implements both FATAL and QUALITY gate protocol.

## 15. Failure & Escalation Rules
Common protocol §10 applies.

## 16. Dependencies
Common protocol §11 applies.

## 17. Next-Skill Routing
Common protocol §11 applies, plus:

Return to owning workflow.

## 18. Minimal Execution Example
See §19 Worked Example.

## 19. Agent Execution Addendum — Delivery Completion (v0.6.0)
### Primary / Reviewer Personas
- **Primary:** Solution Architect (technical/architectural) or Product Manager (scope/product)
- **Reviewer:** Security Reviewer for any risk acceptance touching security, privacy or production data; Owner is always the decision-maker for FATAL items.

### Weight Classification
| Weight | Criteria (any one) | Record |
|---|---|---|
| **ADR** | hard to reverse; affects >1 app/package or a public contract; chooses technology, data store, auth model; accepts a FATAL risk | full ADR (`04_TEMPLATES/ADR.md`) + one-line DECISIONS entry linking it |
| **Log line** | reversible within one change; local to one app; QUALITY trade-off; gate approvals | one line in the project's light decision log (format below; home mapped by `project-bootstrap`) |
| **None** | implementation detail fully determined by existing decisions | nothing — do not inflate the log |

### Decision Loop
1. State the question and the forcing reason ("needed now because…"). No forcing reason → defer and record the trigger.
2. Search existing decisions first; if one applies, cite it instead of deciding again. If new evidence contradicts it, this is a *supersede* decision — say so.
3. Options (≥ 2 unless only one is viable, including "defer / no change"), compared against explicit criteria.
4. Classify weight and gate (FATAL / QUALITY). For FATAL: name the specific risk and obtain the explicit second confirmation naming it — a generic "ok" is not consent.
5. Record, link affected artifacts (changes, specs, ADRs), and update any artifact whose assumption changed.

### Mandatory Output Schema
Log line:
```markdown
- D-<NNN> <YYYY-MM-DD> [QUALITY|FATAL] <decision> — because <reason>; rejected <alternatives>; revisit if <trigger>; by <who>; links <change/ADR>
```
FATAL acceptance adds: `Accepted risk: <named risk> — confirmed by <who> "<their confirmation wording>"`.

### Exit Criteria
Done when the entry exists in the project's decision log (the file mapped by `project-bootstrap`), weight and gate are stated, superseded decisions are marked superseded, and linked artifacts are updated.

### Anti-patterns
- Logging every trivial choice until the log is unreadable.
- Re-deciding a settled question without citing or superseding the old decision.
- Recording a FATAL acceptance from silence or a generic "go ahead".

### Worked Example
Question: "Should the trip app keep its own login during migration?" Forcing reason: users exist in the old table. Existing decision found: ADR-001 "login only in the portal". Options: (a) keep old login until every user is linked, (b) cut over immediately. Weight: log line (reversible, local), QUALITY. Entry: `- D-014 2026-09-30 [QUALITY] Keep the trip app's own login until all accounts are linked to the portal — because unlinked users would be locked out; rejected immediate cut-over; revisit when every user has an external_user_id; by owner; links ADR-001, change link-trip-accounts`.
