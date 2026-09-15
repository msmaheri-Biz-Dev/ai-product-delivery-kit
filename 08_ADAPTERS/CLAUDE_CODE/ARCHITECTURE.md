# Adapter Architecture

`02_SKILLS (canonical)` → `08_ADAPTERS/CLAUDE_CODE/generated (thin wrappers)` → `target/.claude/skills (runtime discovery)`

Behavior changes flow only left-to-right. Never patch generated/runtime wrappers as the source of truth.

## Refresh rule
When a canonical skill changes, regenerate or refresh the corresponding wrapper before distribution. Current wrappers intentionally contain no copied operational steps, so most canonical edits require no wrapper content change unless the skill name/description/path changes.
