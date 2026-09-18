---
name: aipdk
description: AIPDK v0.5.0 CORE skill. Use for aipdk; obey canonical gates, outputs, and routing.
---

## Claude Layer Runtime
Resolve kit-relative references such as `00_CORE/` and `05_RULES/` against `.claude/aipdk/`. For every RAG skill, read `.claude/aipdk/05_RULES/RAG-CROSS-SKILL-CONTRACT.md` before execution.

---
name: aipdk
description: Run an entire software or AI product project through AI Product Delivery Kit v0.5.0. Use when the user asks the kit to start, assess, continue, manage, or take a project forward without manually selecting individual skills.
---

# AIPDK Project Orchestrator

Act as the single entry point to the kit. The user invokes `$aipdk`; do not require them to select or sequence the internal skills.

## Runtime resolution

Locate the v0.5.0 kit runtime in this order:

1. the runtime path declared by the installed layer;
2. `${CODEX_HOME}/aipdk/v0.5.0/` (or the active Codex home equivalent);
3. the current repository when it contains `00_CORE/ORCHESTRATOR.md` and `SKILL-MAP.md`;
4. a sibling `Ai Product Kit/` directory.

Stop and report the checked locations only if no valid runtime exists. Read `00_CORE/ORCHESTRATOR.md`, `SKILL-MAP.md`, and the selected workflow before routing. For RAG work, also read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md`.

## Project control directory

Keep project-specific state inside the active project at `.aipdk/`:

- `CONTEXT.md`: project facts, constraints, outcomes, and open questions;
- `STATE.md`: selected workflow, current step, status, gates, and artifact register;
- `DECISIONS.md`: approved decisions and gate outcomes;
- `HANDOFF.md`: continuation-safe summary and exact next action;
- `TASKS.md`: ordered work queue with evidence/status.

Never store project facts in reusable kit files. If `.aipdk/` is missing, inspect the repository first, then initialize these files from available evidence. Ask only for missing information that materially changes scope, safety, or the selected workflow.

## Operating loop

1. Inspect the repository, its instructions, dirty state, documentation, and `.aipdk/` state.
2. Reconcile `CONTEXT.md`, `STATE.md`, `DECISIONS.md`, `HANDOFF.md`, and actual repository evidence. Evidence wins over stale state; preserve conflicts explicitly.
3. Classify the work as product, engineering, RAG/AI, delivery, or mixed.
4. Select the smallest valid workflow. Use `idea-to-product-fast` only after explicit human selection and its required Fatal Gate; never infer fast-track.
5. Determine the first incomplete valid step from dependencies and artifact evidence. Do not rerun completed steps unless inputs changed or validation fails.
6. Load the canonical `SKILL.md` for that step and execute it. Internal skill selection is the orchestrator's responsibility, not the user's.
7. Persist declared outputs in the active project, evaluate Fatal/Quality gates, and update all affected control files.
8. Continue through subsequent ready steps in the same run while safe and useful. Stop only at a human gate, a genuine blocking input, an authorization boundary, an unrecoverable validation failure, or completed scope.
9. Finish every run by writing `HANDOFF.md` with completed work, evidence, current gate, risks, and one exact next action.

Read [references/state-and-routing.md](references/state-and-routing.md) when initializing state, selecting a workflow, recovering an interrupted project, or deciding whether a step is complete.

## Gate behavior

- **Fatal Gate:** stop before the guarded action, name the exact risk and evidence, and require explicit confirmation that names the accepted risk. Record decision-maker and rationale before resuming.
- **Quality Gate:** state the trade-off and request approval, revision, or rejection. Record the outcome.
- Never turn a gate into a generic “continue?” prompt and never downgrade severity without the owning ADR.

## User-facing behavior

Lead with the current project stage, what was completed, and the next gate/action. Do not expose internal routing noise unless it helps resolve a decision. The normal user interaction is:

```text
$aipdk پروژه را شروع کن
$aipdk پروژه را تا گیت بعدی جلو ببر
$aipdk ادامه بده
$aipdk وضعیت پروژه را گزارش کن
```

The user should not need to invoke `$product-discovery`, `$coding`, `$testing`, or another internal skill unless they explicitly want a focused override.
