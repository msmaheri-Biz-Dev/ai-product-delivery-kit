# Orchestrator

## Purpose
Route a request through the minimum sufficient personas, skills, tools, artifacts and gates.

## Protocol
1. Create/update task tracking for every workflow/skill step before execution.
2. Load the active project's `CONTEXT.md`, decisions and relevant handoff.
3. Classify intent: product, engineering, RAG/AI, delivery/governance, or mixed.
4. Select a workflow when one matches; otherwise select the smallest valid skill set.
5. Resolve skill dependencies before execution; do not reorder mandatory dependencies.
6. Activate the primary/supporting personas declared by each skill.
7. Select only required tool adapters. Tool access does not replace a skill protocol.
8. Execute skills, persist declared outputs, and evaluate each quality gate.
9. At a `human_gate`:
   - if FATAL: stop, state the specific risk explicitly, and ask for one of two decisions. **Handling agreed** (gate `planned` or `resolved`): the owner explicitly approves a concrete mitigation (tests, restore point, a named check); record one line. **Risk accepted** (gate `accepted`, going ahead without full mitigation): require an explicit second confirmation that names the risk, and record the reason plus the decision-maker. Ask for the named confirmation only in the second case. A generic “continue” satisfies neither.
   - if QUALITY: stop, state the trade-off, accept a simple approval/revision/rejection, and record one line in the project's light decision log (`SPEC-CHANGE-CONTRACT.md` §12).
   - Never reclassify a gate's severity without updating the owning ADR first.
10. Record decisions, unresolved risks, evidence and next steps in core artifacts.

## Entry point and state (v0.6.0; common protocol v0.8.0)
- Rules shared by every skill (missing inputs, evidence, gates, failure, code discovery, token budgets) live once in `05_RULES/COMMON-PROTOCOL.md`; read it once per session before the first skill.
- `deliver` is the executable form of this protocol: invoke it (`/deliver` in Claude Code, `$deliver` in Codex) for any delivery request or "continue".
- Work that changes code runs inside one change folder (`delivery/changes/<id>/`, `05_RULES/SPEC-CHANGE-CONTRACT.md`). Its `STATUS.md` is the workflow state; step 1's task tracking is persisted there, not only in the chat.
- `delivery/specs/` is the source of *shipped behavior*; PRD/ADR/DECISIONS remain the source of intent and decisions. When they disagree, surface the conflict — never silently pick one.
- Existing codebase → `change-to-production` by default. Capture a spec (`spec-baseline`) only for capabilities a change touches, never the whole system up front.
- Project agent rules (CLAUDE.md, AGENTS.md) govern git, branch, merge and deploy mechanics and may add confirmations; Kit gates always still apply.
- `node <kit>/09_TOOLS/aipdk.mjs validate` is run after every state change; a failing check blocks the stage transition.

## Routing principles
- Persona = role/perspective; Skill = executable method; Tool/Plugin = external capability; Workflow = dependency graph.
- Project facts live in project context, not reusable skills.
- Never treat retrieval quality as proven without evaluation evidence.
- When a product is small-scope and low-risk, the human owner may explicitly select `idea-to-product-fast` instead of `idea-to-product`. This selection is always manual, never automatic, and must still produce `GATES-LITE.md` (instantiated as the project’s `GATES.md`) before any coding begins.
- Prefer traceable artifacts and explicit assumptions over implicit context.
