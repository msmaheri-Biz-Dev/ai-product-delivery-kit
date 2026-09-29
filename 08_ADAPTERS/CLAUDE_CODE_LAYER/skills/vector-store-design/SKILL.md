---
name: vector-store-design
description: "AIPDK RAG skill. Design vector/index storage around retrieval, filtering, scale, access control, versioning, and operations. Use when: After retrieval and embedding requirements are known."
---

## Claude Layer Runtime
AIPDK v0.6.0. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs`.

# Skill: vector-store-design

**Family:** RAG  
**Status:** Agent-Executable v0.5.0 (deep audit: RAG family)  
**Source of truth:** `02_SKILLS/RAG/vector-store-design/SKILL.md`

## 1. Purpose
Design vector/index storage around retrieval, filtering, scale, access control, versioning, and operations.

## 2. When to Use
After retrieval and embedding requirements are known.

## 3. When NOT to Use
Do not select a store only because it is already fashionable/available.

## 4. Required Inputs
Corpus size/growth, embedding dimensions, query load, filters, tenancy/access, latency/SLA, deployment constraints.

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
1. Estimate vector count, dimensions, metadata footprint, growth, write/update patterns, and query concurrency.
2. Define required similarity/index type, metadata filtering, namespaces/tenancy, hybrid support, deletion/update semantics.
3. Evaluate candidate stores against latency, recall controls, operational burden, backup, cost, portability, and security.
4. Define index/version naming, blue/green reindex strategy, alias/switch mechanism, and rollback.
5. Define authorization enforcement location and verify filtering cannot be bypassed by retrieval path.
6. Define monitoring: query latency, errors, index freshness, vector count, filter selectivity, storage growth.
7. Benchmark representative workload before final selection where scale matters.

## 10. Decision Rules
Access control and lifecycle are first-class requirements; approximate search tuning must be measured.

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
VECTOR-STORE-DESIGN.md + ADR + capacity/version/operations plan.

Every output must also include, when applicable:
- status/version;
- inputs/evidence used;
- assumptions and unresolved questions;
- decisions/gate status;
- risks;
- recommended next skill.

## 13. Quality Checklist
Capacity estimated; filters/access supported; version/reindex/rollback defined; workload benchmarked where needed.

Before completion, verify:
- [ ] Required inputs were used or missing inputs were explicitly handled.
- [ ] Output is traceable to evidence and approved decisions.
- [ ] No unresolved contradiction is hidden.
- [ ] Fatal/Quality Gate classification is respected.
- [ ] Next action is unambiguous.

## 14. Quality / Fatal Gates
FATAL for tenant/access isolation failures; QUALITY for store/index choice.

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
indexing.

Do not invoke optional complexity automatically. Route to the smallest next skill that resolves the demonstrated need.

## 18. Minimal Execution Example
**Input:** a valid project request plus its authoritative upstream artifacts.  
**Execution:** follow Sections 5–15 in order; do not skip gates.  
**Result:** produce the declared artifact, quality-check it, record decisions, then route using Section 17.

## 19. Deep Audit Addendum — v0.5.0
- **Personas:** primary `search platform engineer`; reviewer `security architect`.
- **Mandatory schema:** input `EMBEDDING-DECISION + metadata schema + scale/SLO/tenancy`; output `VECTOR-STORE-DESIGN` envelope with collection mapping, dimension/distance, filters, isolation, encryption, retention/deletion, backup/restore, capacity, and `cfg_vector-store_<semver>`.
- **Execution loop:** map schema → choose topology → enforce tenant/ACL filters → validate metric/dimension → load/isolation test → backup/restore drill → threat review → version. Stop on cross-tenant visibility, unsupported filters, or dimension mismatch; pass with demonstrated isolation and recovery.
- **Metrics:** ACL/isolation tests **100%**; p95 query latency; ingestion throughput; RTO/RPO; delete propagation time.
- **Failure modes:** namespace bleed → physical/logical isolation; stale deletes → tombstone/rebuild; wrong metric → reject config; unencrypted backup → block.
- **Example:** configure a per-corpus cosine collection with mandatory tenant/classification filters and tested restore.
- **Gates:** `F-VS-01` dimension/metric mismatch; `F-VS-02` isolation/encryption failure; `Q-VS-01` SLO load test; `Q-VS-02` recovery drill.
- **Route:** pass → `indexing`; schema/filter issue → `metadata-design`; embedding mismatch → `embedding-selection`.
