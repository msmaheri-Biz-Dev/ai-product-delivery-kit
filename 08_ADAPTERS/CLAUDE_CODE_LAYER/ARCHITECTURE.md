# Claude Layer Architecture

```text
02_SKILLS (canonical) + 00_CORE..05_RULES + 09_TOOLS/aipdk.mjs
        │
        ├── node 09_TOOLS/build.mjs ──► 08_ADAPTERS/CLAUDE_CODE_LAYER/{skills,generated,runtime}   (plugin / wrapper modes)
        │
        └── node 09_TOOLS/install.mjs ─► <project>/.claude/skills/<name>/SKILL.md
                                         <project>/.claude/aipdk/{00_CORE..05_RULES, 09_TOOLS/aipdk.mjs, LAYER-RECEIPT.json}
                                     └► <codex-home>/skills/<name>/SKILL.md + aipdk/v<version>/
```

## Invariants
1. Canonical skill names are unique after family flattening (build fails otherwise).
2. Every emitted skill = frontmatter (name + description derived from Purpose / When to Use) + runtime prelude + the unmodified canonical body.
3. One generator for all runtimes; no hand-maintained copies. `validate.mjs` fails on any drift.
4. Runtime support stays inside `.claude/aipdk/`, avoiding top-level project collisions.
5. RAG skills load `RAG-CROSS-SKILL-CONTRACT.md`; SPEC skills and `deliver` load `SPEC-CHANGE-CONTRACT.md` before execution.
6. Installs never overwrite without `--force`; they stage first and write the receipt only on success.
