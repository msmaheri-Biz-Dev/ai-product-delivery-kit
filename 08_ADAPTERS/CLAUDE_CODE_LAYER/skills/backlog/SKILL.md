---
name: backlog
description: "AIPDK DEFINE skill. Slice approved requirements into thin, testable stories and order them transparently — mandatory work first, then by value, urgency, risk and learning — into a release cut that delivers at least one complete outcome. Use when: After `requirements` for a product or large feature."
---

## Claude Layer Runtime
AIPDK v0.12.10. **First skill of the session: read `05_RULES/COMMON-PROTOCOL.md` once** — sections saying "Common protocol §N applies" depend on it. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs` in an installed project; in plugin mode the session-start message gives the runtime folder and the exact CLI path (`<plugin>/runtime/09_TOOLS/aipdk.mjs`); when that message is missing (some hosts do not run plugin hooks), the runtime is the `installPath` of `aipdk@aipdk-kit` in `~/.claude/plugins/installed_plugins.json` plus `/runtime`, never the `plugins/marketplaces/` clone.

# Skill: backlog

**Family:** DEFINE  
**Status:** Agent-Executable v0.7.0 (consolidated from audited skills)  
**Source of truth:** `02_SKILLS/DEFINE/backlog/SKILL.md`

## 1. Purpose
Slice approved requirements into thin, testable stories and order them transparently — mandatory work first, then by value, urgency, risk and learning — into a release cut that delivers at least one complete outcome.

## 2. When to Use
- After `requirements` for a product or large feature.
- When backlog order or release scope must be decided or revisited.

## 3. When NOT to Use
- A single change that already fits one change folder — go straight to `change-proposal`.
- Requirements are not yet approved.

## 4. Required Inputs
Approved requirements (ids and acceptance); capacity assumption; dependencies; value/urgency/risk evidence; mandatory items (security, legal, data integrity, FATAL-gate work).

## 5. Missing-Input Protocol
Common protocol §1 applies.

## 6. Preconditions
Common protocol §2 applies, plus:

- Requirements are approved; check for unresolved Fatal Gates.

## 7. Roles / Persona
Common protocol §3 applies, plus:

- **Primary:** Business Analyst (slicing) and Product Manager (ordering and release cut)
- **Reviewer:** QA Engineer (acceptance criteria are testable); Software Engineer (slices are buildable independently); Solution Architect (dependencies and technical risk); UX Designer for UI-heavy flows; Security Reviewer when security or compliance items are in the set.

## 8. Tools / Capabilities
Common protocol §4 applies, plus:

Use only tools required to obtain authoritative evidence. Scores built on guesses are labelled with low confidence, never presented as precise.

## 9. Step-by-Step Execution Protocol
1. **Walking skeleton:** map requirements onto the user workflow; the first story is the thinnest end-to-end path. (details: `references/user-story-generation.md`)
2. **Slice** by workflow step → business rule → data variant → role → happy/error path → interface; never by technical layer.
3. **Acceptance** as GIVEN/WHEN/THEN, written so each becomes a delta scenario; score each story on the readiness rubric (READY ≥ 9/12, no zero).
4. **Pre-sort, unscored:** mandatory and prerequisite items first in dependency order. (details: `references/backlog-prioritization.md`)
5. **Score** discretionary stories with a method matched to the evidence (RICE, WSJF, or value–risk matrix); every input carries a confidence.
6. **Sensitivity check;** unstable high-impact items get a cheap learning task ranked before them.
7. **Release cut** by capacity and outcome coherence; record every override with its reason.

## 10. Decision Rules
Common protocol §5 applies, plus:

- Mandatory security, legal and data work is never out-ranked by a value score.
- Never split by technical layer; never split only to hit a size target.
- A release cut must deliver at least one complete outcome.

## 11. Evidence & Assumption Rules
Common protocol §6 applies.

## 12. Output Contract
Common protocol §7 applies, plus:

Story table and story blocks (schema in `references/user-story-generation.md`) plus the prioritization record (schema in `references/backlog-prioritization.md`): mandatory items, scored items with confidence and stability, learning tasks, release cut, overrides.

## 13. Quality Checklist
Common protocol §8 applies, plus:

- [ ] Every MUST requirement is covered by ≥1 story.
- [ ] Every story scores READY; no dependency cycle.
- [ ] Mandatory items are first and unscored.
- [ ] Sensitivity check ran; overrides are recorded.

## 14. Quality / Fatal Gates
Common protocol §9 applies, plus:

QUALITY: owner acceptance of the backlog and release cut. FATAL: any ordering that would defer a FATAL constraint.

## 15. Failure & Escalation Rules
Common protocol §10 applies.

## 16. Dependencies
Common protocol §11 applies, plus:

Upstream: `requirements`. References: `references/user-story-generation.md`, `references/backlog-prioritization.md`.

## 17. Next-Skill Routing
Common protocol §11 applies, plus:

Each READY story in the release cut → `change-proposal` (one change per story); stories needing UI design → `ux-design` first.

## 18. Minimal Execution Example
Requirement "share a trip read-only with an expiring link": ST-1 create + open link (skeleton), ST-2 expiry, ST-3 revoke (owner only), ST-4 signed-out RTL page. Pre-sort puts a delete-path security fix and the ORM migration prerequisite first. ST-1..ST-2 form the release cut "share a trip safely"; ST-4 deferred with trigger "first external share".

## 19. Agent Execution Addendum — v0.7.0
Consolidates `user-story-generation` and `backlog-prioritization` (both v0.6.0 audit). Readiness rubric, split order, method selection table, sensitivity rule and schemas are preserved in `references/`.

### Exit Criteria
READY when MUST coverage is complete, every story is READY, mandatory items lead, the sensitivity check ran and the release cut maps to a complete outcome.

### Anti-patterns
Layer slicing; criteria that restate the story; precise scores from guesses; silent overrides.
