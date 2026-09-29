---
name: indexing
description: "AIPDK RAG skill. Build a reproducible, versioned searchable index from validated chunks and metadata. Use when: After chunk/metadata/embedding decisions."
---

## Claude Layer Runtime
AIPDK v0.6.0. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs`.

# Skill: indexing

**Family:** RAG  
**Status:** Agent-Executable v0.5.0 (deep audit: RAG family)  
**Source of truth:** `02_SKILLS/RAG/indexing/SKILL.md`

## 1. Purpose
Build a reproducible, versioned searchable index from validated chunks and metadata.

## 2. When to Use
After chunk/metadata/embedding decisions.

## 3. When NOT to Use
Do not mutate production index irreversibly without versioning/rollback.

## 4. Required Inputs
Chunks, metadata schema, embedding config, vector/search store, index version policy.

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
1. Validate chunk and metadata schema; reject/quarantine invalid records.
2. Generate embeddings with pinned model/config and capture failures/retries.
3. Write to a new versioned index; never overwrite the only known-good index during rebuild.
4. Verify counts, duplicates, missing vectors, metadata completeness, source coverage, and authorization fields.
5. Run smoke retrieval on known queries and compare expected source coverage.
6. Record build manifest: source versions, processing/chunking/embedding versions, timestamp, counts, checksums where useful.
7. Promote/switch alias only after evaluation threshold and gate approval; retain rollback target.

## 10. Decision Rules
Index promotion is separate from index build. Partial failed builds are not promoted.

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
Index version + INDEX-MANIFEST + validation report.

Every output must also include, when applicable:
- status/version;
- inputs/evidence used;
- assumptions and unresolved questions;
- decisions/gate status;
- risks;
- recommended next skill.

## 13. Quality Checklist
Reproducible versions; counts reconcile; access metadata present; smoke retrieval passes; rollback available.

Before completion, verify:
- [ ] Required inputs were used or missing inputs were explicitly handled.
- [ ] Output is traceable to evidence and approved decisions.
- [ ] No unresolved contradiction is hidden.
- [ ] Fatal/Quality Gate classification is respected.
- [ ] Next action is unambiguous.

## 14. Quality / Fatal Gates
FATAL for access/licensing leakage or destructive production replacement; QUALITY for promotion after normal eval.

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
semantic-retrieval; hybrid-retrieval; rag-evaluation.

Do not invoke optional complexity automatically. Route to the smallest next skill that resolves the demonstrated need.

## 18. Minimal Execution Example
**Input:** a valid project request plus its authoritative upstream artifacts.  
**Execution:** follow Sections 5–15 in order; do not skip gates.  
**Result:** produce the declared artifact, quality-check it, record decisions, then route using Section 17.

## 19. Deep Audit Addendum — v0.5.0
- **Personas:** primary `indexing engineer`; reviewer `release engineer`.
- **Mandatory schema:** input `CHUNK-SET + metadata records + embedding/vector-store configs`; output `INDEX-BUILD-REPORT` envelope with `index_id`, exact corpus/config/embedding tuple, admitted/rejected counts, failures, build checksum, snapshot, and rollback pointer.
- **Execution loop:** validate tuple → embed → idempotent upsert → reconcile counts → test filters/lineage/vector samples → snapshot → atomically publish. Stop on mixed versions, partial build, or ACL mismatch; pass when every admitted chunk appears exactly once and rollback is usable.
- **Metrics:** completeness **100% of admitted set**; duplicate rate **0**; failed-upsert rate; build time; deletion reconciliation; sample-vector validity.
- **Failure modes:** partial refresh → keep old alias; mixed embeddings → rebuild; stale delete → tombstone/reconcile; duplicate IDs → reject source set.
- **Example:** build `idx_cor_policy_1.2.0_cfg_1.0.0`, reconcile all chunk IDs, verify sample locators, then swap alias.
- **Gates:** `F-IDX-01` version tuple mixed; `F-IDX-02` incomplete/non-idempotent build; `Q-IDX-01` reconciliation; `Q-IDX-02` rollback tested.
- **Route:** pass → `semantic-retrieval`; data defect → `metadata-design`/`chunking-strategy`.
