# AI Product Delivery Kit v0.1
Reusable, Codex-oriented operating kit for building software and AI/RAG products.

## Architecture
- `00_CORE`: orchestration, project context, decisions, handoff.
- `01_PERSONAS`: stable role definitions referenced by skills.
- `02_SKILLS`: modular executable protocols. Invoke as `$skill-name` in Codex.
- `03_WORKFLOWS`: dependency-aware end-to-end flows.
- `04_TEMPLATES`: reusable artifacts.
- `05_RULES`: cross-cutting engineering and governance rules.
- `06_PLUGINS-TOOLS`: adapters and usage boundaries.
- `07_MEMORY-KNOWLEDGE`: reusable decisions, patterns and lessons.
- `PROJECTS`: project-specific context; do not copy product facts into skills.

## Execution contract
1. Start with `00_CORE/ORCHESTRATOR.md`.
2. Create/update task tracking before workflow/skill execution.
3. Load project context, classify intent, select workflow and skills.
4. Activate referenced personas and only the tools required by the skill.
5. Produce declared artifacts and evaluate the quality gate.
6. Stop at human gates; never silently approve scope, architecture, security or release decisions.
7. Record material decisions in `DECISIONS.md` and finish sessions with `HANDOFF.md`.

## Start a product
Copy `PROJECTS/_template/` to a new project folder, complete `CONTEXT.md`, then ask the orchestrator to run `idea-to-product` or another workflow.
