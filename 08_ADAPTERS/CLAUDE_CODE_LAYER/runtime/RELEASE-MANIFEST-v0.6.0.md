# Release Manifest — v0.6.0

## Lineage
- Current release: `v0.6.0` (branch `v0.6/spec-layer`)
- Direct parent: `v0.5.0` (commit `abde492`)

## Scope
- Adds the spec/change layer: `05_RULES/SPEC-CHANGE-CONTRACT.md`, SPEC skill family (4), `deliver`, `change-to-production` workflow, change templates, `PROJECTS/_template/delivery/`.
- Adds `09_TOOLS/aipdk.mjs` (+ `aipdk.test.mjs`), `build.mjs`, `install.mjs`, `validate.mjs`; PowerShell/shell scripts become thin wrappers. Node.js 18+ is now required for install and validation.
- Renames `08_ADAPTERS/CLAUDE_CODE_V050/` → `08_ADAPTERS/CLAUDE_CODE_LAYER/`, now fully generated.
- Deep-audits the 13 remaining skills (`DELIVERY-COMPLETION-AUDIT-v0.6.0.md`); relabels the 18 RAG skills audited in v0.5.0; rewrites the remaining four generic templates.
- Updates ORCHESTRATOR, four workflows, SKILL-MAP, four templates; appends change-unit addenda to three audited skills without altering their audited sections.

## Frozen component
`08_ADAPTERS/CLAUDE_CODE` (45 files) is unchanged. Its tree hash `6d3438f978c2598d83a3a491356d943e85063af567ee9500b0fb9ea10108e649` is now computed over LF-normalized file content with culture-sorted paths; the v0.5.0 validator hashed raw bytes and therefore failed on any checkout where Git converted line endings.

## Truthfulness boundary
Passing `validate.mjs` proves structure, section completeness, SKILL-MAP consistency, RAG tokens, CLI test results, frozen-baseline integrity and layer freshness. It does not prove that the new skills produce good outcomes on a real project; see `SKILL-COVERAGE-v0.6.0.md`.
