---
name: knowledge
description: "AIPDK GOVERN skill. Keep a project's lasting knowledge correct and findable: write documentation that has one home per fact, and turn delivery experience into evidence-based lessons that change rules, templates or the Kit. Use when: **document mode:** a document is required, or shipped behavior or a decision changed what existing docs say."
---

## Claude Layer Runtime
AIPDK v0.13.0. **First skill of the session: read `05_RULES/COMMON-PROTOCOL.md` once** — sections saying "Common protocol §N applies" depend on it. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs` in an installed project; in plugin mode the session-start message gives the runtime folder and the exact CLI path (`<plugin>/runtime/09_TOOLS/aipdk.mjs`); when that message is missing (some hosts do not run plugin hooks), the runtime is the `installPath` of `aipdk@aipdk-kit` in `~/.claude/plugins/installed_plugins.json` plus `/runtime`, never the `plugins/marketplaces/` clone.

# Skill: knowledge

**Family:** GOVERN  
**Status:** Agent-Executable v0.7.0 (consolidated from audited skills)  
**Source of truth:** `02_SKILLS/GOVERN/knowledge/SKILL.md`

## 1. Purpose
Keep a project's lasting knowledge correct and findable: write documentation that has one home per fact, and turn delivery experience into evidence-based lessons that change rules, templates or the Kit.

## 2. When to Use
- **document mode:** a document is required, or shipped behavior or a decision changed what existing docs say.
- **lessons mode:** after a release, incident, milestone, or repeated friction (e.g. changes moving backward in `STATUS.md`).
- **review mode:** `aipdk validate` or `aipdk lessons` says a lessons review is due (every N archived changes), or the owner asks to review the lessons.

## 3. When NOT to Use
- Recording a single decision — use `decision-management`.
- Session-end state — `deliver` writes the handoff.
- Documenting behavior that is not shipped yet (it lives in the change delta).

## 4. Required Inputs
Document mode: audience, purpose, the facts and their homes. Lessons mode: archived changes, STATUS logs, deployment records, incident notes.

## 5. Missing-Input Protocol
Common protocol §1 applies.

## 6. Preconditions
Common protocol §2 applies, plus:

- Know the project's role mapping (from `project-bootstrap`): which file is the home of each kind of fact.

## 7. Roles / Persona
Common protocol §3 applies, plus:

- **Primary:** the persona owning the subject — Business Analyst for behavior, Solution Architect for architecture, Software Engineer for runbooks; for lessons, the persona closest to the friction (Software Engineer, QA Engineer or Product Manager)
- **Reviewer:** Owner for project-local lessons and as reader of record; Kit Maintainer for proposed Kit changes.

## 8. Tools / Capabilities
Common protocol §4 applies, plus:

Repository read/write for docs; running commands to verify documented steps. Never document a command that was not verified without marking it unverified.

## 9. Step-by-Step Execution Protocol
**Document mode** (details: `references/documentation.md`)
1. Name audience, purpose and the task the document enables.
2. For each fact, find its home in the source-of-truth map (specs, PRD/proposal, ADRs/decision log, README/runbook, HANDOFF, API spec); link instead of copying.
3. Separate normative text from explanation; verify every command and path; add the status/owner/date header; point superseded docs forward.

**Lessons mode** (details: `references/lessons-learned.md`)
4. Collect observations from records (backward stage moves, late clarifications, rollbacks, missed gates) as expected vs actual with evidence.
5. Find system causes, never individual blame; classify scope with the promotion rule (project-local → project rule → Kit change; safety/privacy → FATAL now).
6. Propose one concrete change per lesson with how its effect will be checked; retire disproved lessons.
7. Record each lesson in `<delivery-root>/LESSONS.md` with `aipdk lessons add --type mistake|improvement|feature|kit "<title>" --evidence "<…>" --observation "…" --proposal "…" --check "…"`: `mistake` = something not to repeat, `improvement` = a better way of working, `feature` = an idea for the product, `kit` = a change to the Kit itself.

**Review mode** (periodic; the owner decides every entry)
8. `aipdk lessons` lists the `proposed` entries. Group them, merge duplicates, and for each propose one destination: `mistake` → a line in the project's agent rules (CLAUDE.md / AGENTS.md); `improvement` → a project rule, template field or CLI check; `feature` → a new change via `deliver`; `kit` → a Kit improvement proposal.
9. Present them to the owner as one QUALITY gate: per entry the evidence, the destination and the exact text to add. Nothing is written into rules, changes or the Kit before the owner says yes to that entry.
10. Apply what was approved, then `aipdk lessons set <L-id> applied|approved|rejected --destination "<rule file / change id / Kit proposal>"`; one decision line per approved promotion. Approved `kit` entries: `aipdk lessons --kit` prints them as one proposal for the Kit Maintainer (`01_PERSONAS/human-roles.md`), who applies it to the Kit through its own change process. Finish with `aipdk lessons reviewed`.
11. Check older applied entries against their "How we will know it worked" signal: `validated` when it held, `retired` when disproved or obsolete.

## 10. Decision Rules
Common protocol §5 applies, plus:

- One authoritative home per fact; everything else links.
- Promote a lesson Kit-wide only when seen in ≥ 2 projects or clearly caused by a Kit mechanism.
- Lessons exposing unresolved safety, privacy or security risk go to `decision-management` immediately.

## 11. Evidence & Assumption Rules
Common protocol §6 applies.

## 12. Output Contract
Common protocol §7 applies, plus:

Document mode: the document with its header and a completion note (links vs copies, verified vs unverified); `DOCS-MAP.md` updated when a document's home changed. Lessons mode: `L-<NNN>` entries in `LESSONS.md` (schema in `references/lessons-learned.md`) and, where promoted, a proposed rule/template/Kit change. Review mode: each reviewed entry's decided status and destination, the applied rule lines or new change ids, the Kit proposal block if any, and the recorded review date.

## 13. Quality Checklist
Common protocol §8 applies, plus:

- [ ] No fact is copied away from its home.
- [ ] Commands and paths are verified or marked.
- [ ] Every lesson has evidence, a scope and a validation signal.
- [ ] At review, no rule, change or Kit proposal was written without the owner's yes for that entry.

## 14. Quality / Fatal Gates
Common protocol §9 applies, plus:

QUALITY: methodology or template changes. FATAL: documentation that would expose sensitive data or hide an unresolved FATAL status; a lesson revealing an unresolved safety, privacy or security risk.

## 15. Failure & Escalation Rules
Common protocol §10 applies.

## 16. Dependencies
Common protocol §11 applies, plus:

References: `references/documentation.md` (source-of-truth map, loop, header schema), `references/lessons-learned.md` (lesson loop, promotion rule, schema).

## 17. Next-Skill Routing
Common protocol §11 applies, plus:

`decision-management` for lessons that change a decision or reveal a risk; `change-proposal` when a lesson requires a behavior change.

## 18. Minimal Execution Example
After a release, a smoke check missed a 500 error that only signed-in users saw. Lessons mode: observation (anonymous checks saw only redirects), evidence (deployment record + incident fix commit), cause (smoke-check list had no signed-in path), scope: Kit change (mechanism-caused) → proposal: `release` step 6 requires signed-in checks; validation: next 3 deployments include one. Document mode: runbook updated with the signed-in check command, verified on staging.

## 19. Agent Execution Addendum — v0.7.0
Consolidates `documentation` and `lessons-learned` (v0.6.0 audit). Source-of-truth map, loops, schemas and promotion rule are preserved in `references/`.

### Exit Criteria
Document mode: the reader can act without asking; no duplicated facts. Lessons mode: every lesson has evidence, scope and validation.

### Anti-patterns
Copying behavior into READMEs; documenting intended behavior as shipped; generic or blame-oriented lessons; promoting one-offs Kit-wide.
