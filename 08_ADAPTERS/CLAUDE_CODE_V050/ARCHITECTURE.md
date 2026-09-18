# Claude Layer Architecture v0.5.0

```text
02_SKILLS canonical source
        +--> generated/ discovery wrappers
        +--> skills/ self-contained plugin skills
        +--> runtime/ plugin support context
        +--> installer materialization
                +--> target/.claude/skills/<name>/SKILL.md
                +--> target/.claude/aipdk/{00_CORE..05_RULES}
                +--> target/.claude/aipdk/LAYER-RECEIPT.json
```

## Invariants

1. All 42 canonical skill names are unique after family flattening; `aipdk` is the public orchestrator entry point.
2. Installed skills include Claude-compatible frontmatter plus the complete canonical body.
3. Runtime support stays inside `.claude/aipdk/`, avoiding top-level project collisions.
4. RAG execution loads the v0.5.0 Cross-Skill Contract before domain work.
5. Existing target skills are not replaced without explicit force.
6. Failed staging does not write a successful receipt.

## Modes

- **Installer mode (recommended):** self-contained target snapshot.
- **Wrapper mode:** `generated/` with the kit in the same workspace.
- **Plugin mode:** `.claude-plugin/plugin.json` plus `skills/` and `runtime/`; commands are namespaced `/ai-product-delivery-kit:<skill-name>`.
