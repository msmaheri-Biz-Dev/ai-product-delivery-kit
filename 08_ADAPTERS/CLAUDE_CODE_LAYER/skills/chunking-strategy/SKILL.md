---
name: chunking-strategy
description: "AIPDK RAG skill. Choose and validate retrieval units that preserve semantic coherence and source traceability while fitting model/index constraints. Use when: Before indexing or when retrieval failures indicate poor chunk boundaries."
---

## Claude Layer Runtime
AIPDK v0.6.0. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs`.

# Skill: chunking-strategy

**Family:** RAG  
**Status:** Agent-Executable v0.5.0 (deep audit: RAG family)  
**Source of truth:** `02_SKILLS/RAG/chunking-strategy/SKILL.md`

## 1. Purpose
Choose and validate retrieval units that preserve semantic coherence and source traceability while fitting model/index constraints.

## 2. When to Use
Before indexing or when retrieval failures indicate poor chunk boundaries.

## 3. When NOT to Use
Do not default to fixed token windows without corpus/task evaluation.

## 4. Required Inputs
Processed corpus, query/use-case examples, model context constraints, citation granularity, document structure.

## 5. Missing-Input Protocol
Before execution, classify missing information as:
- **BLOCKING:** execution would be unsafe, invalid, or would cross a Fatal Gate. Stop and ask the human owner.
- **MATERIAL:** it can change scope, architecture, evaluation, or output quality. Ask if it cannot be resolved from authoritative project evidence.
- **NON-BLOCKING:** proceed with an explicitly labeled assumption and record it in the output.

Never silently convert missing information into fact.

## 6. Preconditions
- Load the active project `CONTEXT.md`, applicable `DECISIONS.md`, and current `HANDOFF.md`.
- Create/update task tracking before executing the skill.
- Read upstream artifacts referenced by this skill.
- Check for unresolved Fatal Gates relevant to the work.
- Preserve existing approved decisions unless new evidence requires an explicit decision change.

## 7. Roles / Persona
Primary persona is selected from `01_PERSONAS` according to the family and task. Add specialist personas only when they materially change the analysis. Persona controls perspective; this Skill controls method.

## 8. Tools / Capabilities
Use only tools required to obtain authoritative evidence or perform the declared work. Tool availability is environment-specific. Never claim a connector, repository, source, test, or deployment was accessed unless it actually was.

## 9. Step-by-Step Execution Protocol
1. Characterize corpus structures and expected answer granularity.
2. Generate candidate strategies: structural/semantic, paragraph/section, sliding window, parent-child/hierarchical, specialized table/code handling.
3. Define chunk identity and mandatory inherited metadata/locators.
4. Set size/overlap ranges as hypotheses, not constants; prevent overlap from inflating evaluation.
5. Create representative query set and compare strategies on retrieval relevance, completeness, citation precision, index size/latency.
6. Inspect boundary failures: split definitions, orphan context, mixed topics, heading loss, table fragmentation.
7. Choose strategy per document class if one global strategy is inferior.
8. Version chunking policy so reindexing is reproducible.

## 10. Decision Rules
Optimize for task retrieval and citation support, not a universal chunk size.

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
CHUNKING-POLICY.md + benchmark results + versioned chunk schema.

Every output must also include, when applicable:
- status/version;
- inputs/evidence used;
- assumptions and unresolved questions;
- decisions/gate status;
- risks;
- recommended next skill.

## 13. Quality Checklist
Measured against representative queries; locators preserved; boundary failure inspected; policy reproducible.

Before completion, verify:
- [ ] Required inputs were used or missing inputs were explicitly handled.
- [ ] Output is traceable to evidence and approved decisions.
- [ ] No unresolved contradiction is hidden.
- [ ] Fatal/Quality Gate classification is respected.
- [ ] Next action is unambiguous.

## 14. Quality / Fatal Gates
QUALITY.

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
Dependencies are defined by the owning workflow and `SKILL-MAP.md`. Upstream approved artifacts remain authoritative unless explicitly superseded.

## 17. Next-Skill Routing
metadata-design; indexing.

Do not invoke optional complexity automatically. Route to the smallest next skill that resolves the demonstrated need.

## 18. Minimal Execution Example
**Input:** a valid project request plus its authoritative upstream artifacts.  
**Execution:** follow Sections 5–15 in order; do not skip gates.  
**Result:** produce the declared artifact, quality-check it, record decisions, then route using Section 17.

## 19. Deep Audit Addendum — v0.5.0
- **Personas:** primary `retrieval engineer`; reviewer `domain editor`.
- **Mandatory schema:** input `NORMALIZED-DOCUMENT-SET + query/evaluation profile + cfg_chunking`; output `CHUNK-SET` envelope with `chunk_id`, parent `document_id`, ordinal, canonical hash, text, token count, overlap, structural path, locators, and inherited access.
- **Execution loop:** profile structures → propose boundaries → chunk → attach parent/locator → hash → inspect boundary samples → measure distribution/retrieval proxy → version config. Stop on orphan chunks, lost qualifiers, empty/header-only chunks, or prohibited content; pass with stable IDs and complete locators.
- **Metrics:** orphan rate **0**; locator coverage **100%**; token-length p50/p95; duplicate/overlap inflation; boundary sample score.
- **Failure modes:** severed context → structural boundary; excessive overlap → reduce/config version; unstable ordinal → deterministic traversal; lost citation → reprocess locator map.
- **Example:** split policy §2 by heading/paragraph; `chk_<doc>_0007_<hash>` retains page 4 and §2.1.
- **Gates:** `F-CHUNK-01` orphan/unlocatable chunk; `F-CHUNK-02` nondeterministic ID; `Q-CHUNK-01` length distribution; `Q-CHUNK-02` boundary sample accepted.
- **Route:** pass → `metadata-design`; locator defect → `document-processing`.
