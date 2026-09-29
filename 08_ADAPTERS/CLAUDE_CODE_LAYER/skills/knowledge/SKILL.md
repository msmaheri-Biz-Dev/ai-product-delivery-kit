---
name: knowledge
description: "AIPDK GOVERN skill. Keep a project's lasting knowledge correct and findable: write documentation that has one home per fact, and turn delivery experience into evidence-based lessons that change rules, templates or the Kit. Use when: **document mode:** a document is required, or shipped behavior or a decision changed what existing docs say."
---

## Claude Layer Runtime
AIPDK v0.7.0. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs`.

# Skill: knowledge

**Family:** GOVERN  
**Status:** Agent-Executable v0.7.0 (consolidated from audited skills)  
**Source of truth:** `02_SKILLS/GOVERN/knowledge/SKILL.md`

## 1. Purpose
Keep a project's lasting knowledge correct and findable: write documentation that has one home per fact, and turn delivery experience into evidence-based lessons that change rules, templates or the Kit.

## 2. When to Use
- **document mode:** a document is required, or shipped behavior or a decision changed what existing docs say.
- **lessons mode:** after a release, incident, milestone, or repeated friction (e.g. changes moving backward in `STATUS.md`).

## 3. When NOT to Use
- Recording a single decision — use `decision-management`.
- Session-end state — `deliver` writes the handoff.
- Documenting behavior that is not shipped yet (it lives in the change delta).

## 4. Required Inputs
Document mode: audience, purpose, the facts and their homes. Lessons mode: archived changes, STATUS logs, deployment records, incident notes.

## 5. Missing-Input Protocol
Before execution, classify missing information as:
- **BLOCKING:** execution would be unsafe, invalid, or would cross a Fatal Gate. Stop and ask the human owner.
- **MATERIAL:** it can change scope, architecture, evaluation, or output quality. Ask if it cannot be resolved from authoritative project evidence.
- **NON-BLOCKING:** proceed with an explicitly labeled assumption and record it in the output.

Never silently convert missing information into fact.

## 6. Preconditions
- Load the active project `CONTEXT.md`, applicable `DECISIONS.md`, and current `HANDOFF.md`.
- Create/update task tracking before executing the skill.
- Know the project's role mapping (from `project-bootstrap`): which file is the home of each kind of fact.

## 7. Roles / Persona
- **Primary:** the persona owning the subject — Business Analyst for behavior, Solution Architect for architecture, Software Engineer for runbooks; for lessons, the persona closest to the friction (Software Engineer, QA Engineer or Product Manager)
- **Reviewer:** Owner for project-local lessons and as reader of record; Kit Maintainer for proposed Kit changes.

## 8. Tools / Capabilities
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

## 10. Decision Rules
- One authoritative home per fact; everything else links.
- Promote a lesson Kit-wide only when seen in ≥ 2 projects or clearly caused by a Kit mechanism.
- Lessons exposing unresolved safety, privacy or security risk go to `decision-management` immediately.

Cross-cutting rules:
- Separate **FACT / EVIDENCE / ASSUMPTION / DECISION / UNKNOWN**.
- Prefer authoritative, current evidence over recollection or convention.
- Do not optimize a local metric by violating an approved constraint or Fatal Gate.
- When alternatives are materially different, make the trade-off explicit rather than hiding it in implementation.

## 11. Evidence & Assumption Rules
- Every consequential claim must be traceable to project evidence, source material, measurement, or an explicit assumption.
- Conflicting evidence remains visible until resolved.
- Inferred/generated metadata or conclusions must be labeled as inferred.
- If freshness matters, record source/version/date.
- Never fabricate test results, user research, metrics, approvals, citations, or tool execution.

## 12. Output Contract
Document mode: the document with its header and a completion note (links vs copies, verified vs unverified). Lessons mode: `L-<NNN>` entries (schema in `references/lessons-learned.md`) and, where promoted, a proposed rule/template/Kit change.

Every output must also include, when applicable:
- status/version;
- inputs/evidence used;
- assumptions and unresolved questions;
- decisions/gate status;
- risks;
- recommended next skill.

## 13. Quality Checklist
Before completion, verify:
- [ ] No fact is copied away from its home.
- [ ] Commands and paths are verified or marked.
- [ ] Every lesson has evidence, a scope and a validation signal.
- [ ] Next action is unambiguous.

## 14. Quality / Fatal Gates
QUALITY: methodology or template changes. FATAL: documentation that would expose sensitive data or hide an unresolved FATAL status; a lesson revealing an unresolved safety, privacy or security risk.

**FATAL protocol:** stop; state the specific risk; require explicit second confirmation naming the accepted risk; record reason and decision-maker in `DECISIONS.md` before proceeding.  
**QUALITY protocol:** state the trade-off; accept simple approval/revision/rejection; record one decision line.

A gate's severity cannot be downgraded without updating the owning ADR first.

## 15. Failure & Escalation Rules
Stop or escalate when:
- a required authoritative source is unavailable and guessing would materially affect the result;
- evidence contradicts an approved decision;
- the requested action would bypass a Fatal Gate;
- tool output is incomplete/unverifiable for a consequential claim;
- the skill discovers that an upstream artifact is invalid.

When failing, return: **what failed → evidence → impact → safest next action**.

## 16. Dependencies
References: `references/documentation.md` (source-of-truth map, loop, header schema), `references/lessons-learned.md` (lesson loop, promotion rule, schema).

## 17. Next-Skill Routing
`decision-management` for lessons that change a decision or reveal a risk; `change-proposal` when a lesson requires a behavior change.

Do not invoke optional complexity automatically. Route to the smallest next skill that resolves the demonstrated need.

## 18. Minimal Execution Example
After a release, a smoke check missed a 500 error that only signed-in users saw. Lessons mode: observation (anonymous checks saw only redirects), evidence (deployment record + incident fix commit), cause (smoke-check list had no signed-in path), scope: Kit change (mechanism-caused) → proposal: `release` step 6 requires signed-in checks; validation: next 3 deployments include one. Document mode: runbook updated with the signed-in check command, verified on staging.

## 19. Agent Execution Addendum — v0.7.0
Consolidates `documentation` and `lessons-learned` (v0.6.0 audit). Source-of-truth map, loops, schemas and promotion rule are preserved in `references/`.

### Exit Criteria
Document mode: the reader can act without asking; no duplicated facts. Lessons mode: every lesson has evidence, scope and validation.

### Anti-patterns
Copying behavior into READMEs; documenting intended behavior as shipped; generic or blame-oriented lessons; promoting one-offs Kit-wide.
