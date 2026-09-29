# Release Manifest — v0.5.0

## Release lineage

- Current release: `v0.5.0`
- Direct parent / release baseline: `AI-Product-Delivery-Kit-v0.4.3.zip`
- Original audited source: `ai-product-delivery-kit-v0.4.2.zip`
- Original v0.4.2 ZIP entries observed during audit: 133
- Direct-parent v0.4.3 files before the version bump: 264
- Output root: `aipdk-v050/`

## Scope

- Retains the complete v0.4.3 release, whose original audited content baseline was v0.4.2: core, personas, all 41 canonical skills, workflows, templates, rules, plugins/tools, memory, adapter, project template, RAG deep-audit additions, and Claude Layer.
- Deep-audits all 18 RAG skills not previously promoted.
- Consistency-checks `rag-architecture` without modifying it.
- Adds the RAG Cross-Skill Contract, audit report, v0.5.0 maturity coverage, release tools, and this manifest.

## Frozen component

`08_ADAPTERS/CLAUDE_CODE` contains 45 files and is byte-identical to v0.4.2.

Deterministic tree SHA-256 (SHA-256 of sorted `<file-sha256> <relative-path>` lines encoded as UTF-8):

`6d3438f978c2598d83a3a491356d943e85063af567ee9500b0fb9ea10108e649`

## Claude Layer addition

`08_ADAPTERS/CLAUDE_CODE_V050/` is a new v0.5.0 layer built beside the frozen baseline. It includes 41 wrappers, 19 RAG contract bindings, plugin metadata, collision-safe installers, validation, and standalone packaging. Its presence does not alter the frozen tree hash above.

## Codex installation addition

`09_TOOLS/install-codex-layer.ps1` materializes all 41 canonical skills into the configured Codex home, stores shared runtime context under `aipdk/v0.5.0/`, rejects collisions by default, and requires explicit `-Force` for refresh.

## Truthfulness boundary

Passing release checks proves package structure, required specification sections, adapter freeze, and readable ZIP integrity. It does not claim external deployment, connector, corpus, model, or benchmark validation.
