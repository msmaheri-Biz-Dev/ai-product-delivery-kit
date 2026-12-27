---
name: deliver
description: "AIPDK INITIATE skill. Be the single entrypoint to the Kit: take a request (or \"continue\"), find or create the change it belongs to, pick the workflow, and advance it stage by stage through the right skills — stopping at every human gate and persisting state in `STATUS.md` so any agent or session can resume. Use when: The owner asks for any delivery work without naming a skill (\"add X\", \"fix Y\", \"continue\", \"what's next?\")."
---

## Claude Layer Runtime
AIPDK v0.15.0. **First skill of the session: read `05_RULES/COMMON-PROTOCOL.md` once** — sections saying "Common protocol §N applies" depend on it. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs` in an installed project; in plugin mode the session-start message gives the runtime folder and the exact CLI path (`<plugin>/runtime/09_TOOLS/aipdk.mjs`); when that message is missing (some hosts do not run plugin hooks), the runtime is the `installPath` of `aipdk@aipdk-kit` in `~/.claude/plugins/installed_plugins.json` plus `/runtime`, never the `plugins/marketplaces/` clone.

# Skill: deliver

**Family:** INITIATE  
**Status:** Agent-Executable v0.8.1 (field-tested on one project)  
**Source of truth:** `02_SKILLS/INITIATE/deliver/SKILL.md`

## 1. Purpose
Be the single entrypoint to the Kit: take a request (or "continue"), find or create the change it belongs to, pick the workflow, and advance it stage by stage through the right skills — stopping at every human gate and persisting state in `STATUS.md` so any agent or session can resume.

## 2. When to Use
- The owner asks for any delivery work without naming a skill ("add X", "fix Y", "continue", "what's next?").
- Resuming work after a break or a handoff.

## 3. When NOT to Use
- The project has an `aipdk-workspace.json` and the owner gives requests for several members in one place: use `coordinate`, which runs `deliver` once per change through worker agents.
- The owner explicitly invokes a specific skill for a standalone artifact (e.g. only a PRD) — run that skill directly.
- Pure questions about the codebase that change nothing.

## 4. Required Inputs
The request text (or "continue"); the project's CONTEXT/DECISIONS/HANDOFF; `aipdk list` output for the owning delivery root.

## 5. Missing-Input Protocol
Common protocol §1 applies, plus:

No project context at all → route to `project-bootstrap` first.

## 6. Preconditions
Common protocol §2 applies, plus:

- Load the active project `CONTEXT.md`, applicable `DECISIONS.md`, and current `HANDOFF.md`, and project agent rules (`CLAUDE.md`/`AGENTS.md`), which take precedence on git/deploy mechanics.
- Read `05_RULES/COMMON-PROTOCOL.md` (once per session), `00_CORE/ORCHESTRATOR.md` and `05_RULES/SPEC-CHANGE-CONTRACT.md`.

## 7. Roles / Persona
Common protocol §3 applies, plus:

Orchestrator perspective (no domain persona of its own); each routed skill activates its own personas.

## 8. Tools / Capabilities
Common protocol §4 applies, plus:

`node <kit>/09_TOOLS/aipdk.mjs list|show|validate|rollback|lessons|known|unknown`; whatever the routed skill requires.

## 9. Step-by-Step Execution Protocol
1. **Locate state.** Run `aipdk list`. If the request says "continue" or matches an active change (by id, scope or branch), select it. If several match, ask which. Also run `git status`: uncommitted work on a change means an earlier session stopped mid-step; read its `STATUS.md` log and `tasks.md`, tell the owner in one line where it stopped, and continue from there.
2. **New request → classify** (ORCHESTRATOR step 3) and choose the workflow:

   | Situation | Workflow |
   |---|---|
   | New product, no codebase | `idea-to-product` (or `idea-to-product-fast` only if the owner explicitly chooses it) |
   | Existing codebase, behavior change or refactor | `change-to-production` |
   | Larger feature needing requirements/stories first | `feature-to-production` (each slice becomes a change) |
   | Defect | `bug-to-fix` |
   | Knowledge base / retrieval | `knowledge-base-to-rag` |
   | Review, assess or audit an existing system | `system-review` |

   State the choice and why in one line.
3. **Advance by stage** using this map (one stage per step; re-read `STATUS.md` after each):

   | Stage | Next skill(s) | Exit condition |
   |---|---|---|
   | (none) | `change-proposal` step 1 (scaffold with `aipdk new`) → `spec-baseline` if a modified capability lacks a spec (logged in the new STATUS) → rest of `change-proposal` | change exists, validate passes |
   | proposed | `change-proposal` (clarify step), then `ux-design` if the change alters a user-facing flow or look (direction mode first when the product has no `DESIGN-DIRECTION.md`, unless the owner chooses the default standard) | no open BLOCKING clarification; UX spec approved when produced |
   | clarified | **human gate**: owner approves proposal + deltas, and for risk medium/high the rollback plan (contract §5a); every gate gets agreed handling (`planned` / `resolved` / `accepted`) | no `open` gate; approval in the decision log |
   | approved | `implementation-planning` (tasks.md, plus context.md unless `Size: light`) | `aipdk advance <id> planned` succeeds |
   | planned / implementing | `coding` ↔ `code-review`, task by task, ticking `tasks.md` | all tasks checked, code review recorded in Evidence |
   | verifying | `testing` (+ `security-review` if a security FATAL gate exists) | all tasks checked and evidence recorded (the stage stays `verifying`) |
   | verifying, evidence recorded | `release`: decision → deploy per project rules → verify → archive; FATAL gates before any production-data or irreversible step | shipped and archived |
   | archived | **lessons:** what did this change teach? Look at its STATUS log (backward moves, late clarifications, gates, rollbacks) and record each lesson with `aipdk lessons add --type mistake\|improvement\|feature\|kit "<title>" --evidence "<change id / log line>"`; findings with evidence go to `aipdk known add`, open questions to `aipdk unknown add`. No lesson is a valid outcome; an invented one is not | lessons recorded or "none" in the report |

4. **At every human gate**, stop and present: what was produced, the decision needed, options, your recommendation. FATAL gates follow ORCHESTRATOR step 9 exactly: ask for approval of the handling, and ask for a named risk acceptance only when the owner proceeds without full mitigation. Never infer approval from silence or a generic "ok" on a FATAL gate.
5. **Persist after every step:** change the stage only with `aipdk advance <id> <stage>` (it refuses when the stage being entered is not satisfied); update `Next` and add a `Log` line **after** the advance, never before it (a manual line naming a later stage than the change has reached makes the log go backward; `aipdk validate` warns). Never chain a stage change after a validate that only warned.
6. **Report** to the owner in 2–4 lines, always in the language the owner writes in: stage reached, what's waiting on them (if anything), next step. When `aipdk validate` says a lessons review is due, add one line offering it (`knowledge` review mode); it never runs without the owner.
7. **Session end — handoff:** stop background processes you started, or list them (common protocol §14); derive state from `aipdk list`, git status and each active `STATUS.md` (not from memory); write only the delta since the last handoff, owner-blocking items first, one exact next action per active change; pass the cold-start test (a new agent could continue without asking). Schema and loop: `references/handoff.md`.

## 10. Decision Rules
Common protocol §5 applies, plus:

- **Checkpoint after every task group** (and before any long step such as a full test run, a deploy or a probe script): tick the finished tasks, add one `STATUS.md` log line (what is done, what comes next), and commit on the change's branch (`WIP <id>: <group>`) unless the project rules forbid it. If the session stops unexpectedly, the files show where work stood. When the work reaches a stop point (a gate, a question, the end of a stage), always end with a short report to the owner; never end a turn on a tool call alone.
- Start a fresh session for each new change and resume from the handoff and `STATUS.md`; do not carry one long conversation across changes (in the field, re-reading a long session was about 95% of all tokens).
- Declare `Size: light` only when contract §11 holds; a change that spans several screens or modules is standard even when its risk is low.
- Advance at most to the next human gate per turn unless the owner asked to run through (and never through a FATAL gate).
- **As a worker of `coordinate`** (a worker brief is your prompt): never ask the owner; at every gate or question, stop and return the brief's report block; ship only when the coordinator says the owner ordered it for your member, and stop before the deploy: report `READY-TO-DEPLOY` with the exact commands; the coordinator deploys.
- Project agent rules (CLAUDE.md/AGENTS.md) override Kit defaults for git, branches, deploy commands and confirmations; Kit gates still apply on top.
- If a routed skill finds an upstream artifact invalid, move the change backward one stage, log why, and route accordingly.
- **Something broke after merge or deploy:** run `aipdk rollback <id>` and present its plan and restore point to the owner as a gate (FATAL when production data is involved). Never revert, redeploy or restore data before the owner approves; afterwards run the plan's check and record a lesson.
- A delivery root without `LESSONS.md`, `KNOWLEDGE-REGISTER.md` or `DOCS-MAP.md` (made before v0.13.0): run `aipdk init` once; it only adds the missing files.

## 11. Evidence & Assumption Rules
Common protocol §6 applies, plus:

- Never fabricate test results, user research, metrics, approvals, citations, or tool execution. `STATUS.md` must never claim a stage whose exit condition was not met.

## 12. Output Contract
Common protocol §7 applies, plus:

Updated change folder and `STATUS.md`; artifacts of the routed skill(s); a short owner-facing status; at session end, a handoff entry in the project's handoff file (schema in `references/handoff.md`).

## 13. Quality Checklist
Common protocol §8 applies, plus:

- [ ] The change and workflow were identified explicitly.
- [ ] STATUS.md reflects reality and `aipdk validate` passes.
- [ ] No gate was crossed without the recorded decision; a gate the owner decides carries his own words, said after he saw the proposal summary, screenshots or SQL (contract §7). His order to start, make a change or continue is not that approval.
- [ ] The owner knows exactly what (if anything) is waiting on them, including a lessons review that `aipdk archive` or `aipdk validate` says is due.

## 14. Quality / Fatal Gates
Common protocol §9 applies, plus:

Inherits every gate of the routed skills and the change's `gates.md`. Stage transitions without their exit condition are FATAL contract violations.

## 15. Failure & Escalation Rules
Common protocol §10 applies.

## 16. Dependencies
Common protocol §11 applies, plus:

`00_CORE/ORCHESTRATOR.md`, `03_WORKFLOWS/*`, `05_RULES/SPEC-CHANGE-CONTRACT.md`, `09_TOOLS/aipdk.mjs`, and every skill in the selected workflow. Reference: `references/handoff.md` (former `handoff` skill, v0.6.0 audit: loop, schema, cold-start test, anti-patterns).

## 17. Next-Skill Routing
Common protocol §11 applies, plus:

Per the stage map in §9. At session end: the handoff step (§9.7).

## 18. Minimal Execution Example
**Input:** owner: "continue". `aipdk list` → `fix-trip-delete-path  clarified  0/0 tasks`.
**Execution:** stage `clarified` → human gate: present proposal summary + G2 FATAL (wrong path deletes production trip; resolved by regression test before deploy); owner approves G1 and agrees G2's mitigation, so G1 → `resolved`, G2 → `planned`; record in gates.md + DECISIONS.md; STATUS → `approved`; route to `implementation-planning` → tasks.md (3 tasks) + context.md; validate passes; STATUS → `planned`.
**Result:** owner report: "Approved and planned (3 tasks). Next: implement 1.1 regression test. Nothing waiting on you."

## 19. Field Audit Addendum — v0.8.1
Exercised end to end on one existing production codebase (two changes, from scaffold to archive, including one FATAL gate and one owner-approved deploy).

### Exit Criteria
Every stage change went through `aipdk advance`; every human gate stopped and waited; the owner report was in the owner's language; the handoff lists active changes and any background process still running.

### Anti-patterns (seen in the field)
- Chaining a stage change after a validate that only warned (the next stage turned the warning into an error): use `aipdk advance`.
- Reporting to the owner in a different language from the one they write in.
- Leaving a dev server running that later locked a folder another change needed: common protocol §14.

### Worked Example
A request to migrate queries to a new ORM without behavior change: classify → `change-to-production`; scaffold the change (`aipdk new … --no-spec-impact`), baseline the one touched capability, log it in STATUS; clarify two MATERIAL questions (schema shape, migration-tool timing); owner approves and accepts one FATAL gate by name; plan, code, test; release with owner-run signed-in check; archive; handoff.
