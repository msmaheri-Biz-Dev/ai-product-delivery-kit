---
name: semantic-retrieval
description: "AIPDK RAG skill. Retrieve semantically relevant evidence with measured recall/precision and controlled filtering. Use when: As baseline semantic retriever."
---

## Claude Layer Runtime
AIPDK v0.6.0. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs`.

# Skill: semantic-retrieval

**Family:** RAG  
**Status:** Agent-Executable v0.5.0 (deep audit: RAG family)  
**Source of truth:** `02_SKILLS/RAG/semantic-retrieval/SKILL.md`

## 1. Purpose
Retrieve semantically relevant evidence with measured recall/precision and controlled filtering.

## 2. When to Use
As baseline semantic retriever.

## 3. When NOT to Use
Do not claim retrieval quality from anecdotal queries.

## 4. Required Inputs
Versioned index, query set/judgments, filters/access context, top-k budget.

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
1. Normalize query while preserving names, numbers, negation, and user intent.
2. Apply authoritative access/domain/time filters before or within retrieval as designed.
3. Retrieve candidate chunks with configured similarity/top-k.
4. Log query, index version, filters, scores, chunk/source IDs, latency.
5. Evaluate Recall@k/Precision@k/MRR/nDCG as appropriate on golden queries.
6. Inspect false negatives/positives and classify causes: embedding, chunking, metadata, query, corpus gap.
7. Tune k/threshold only against evaluation data and context budget; avoid optimizing on a few examples.
8. Define no-result/low-confidence behavior.

## 10. Decision Rules
Retrieval failure is diagnosed before adding complexity. Never relax access filters to improve recall.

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
Retriever config + evaluation/failure report.

Every output must also include, when applicable:
- status/version;
- inputs/evidence used;
- assumptions and unresolved questions;
- decisions/gate status;
- risks;
- recommended next skill.

## 13. Quality Checklist
Metrics measured; failures classified; filters enforced; low-confidence behavior defined.

Before completion, verify:
- [ ] Required inputs were used or missing inputs were explicitly handled.
- [ ] Output is traceable to evidence and approved decisions.
- [ ] No unresolved contradiction is hidden.
- [ ] Fatal/Quality Gate classification is respected.
- [ ] Next action is unambiguous.

## 14. Quality / Fatal Gates
FATAL for unauthorized retrieval; QUALITY for threshold/k tuning.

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
hybrid-retrieval/reranking/context-construction/rag-evaluation.

Do not invoke optional complexity automatically. Route to the smallest next skill that resolves the demonstrated need.

## 18. Minimal Execution Example
**Input:** a valid project request plus its authoritative upstream artifacts.  
**Execution:** follow Sections 5–15 in order; do not skip gates.  
**Result:** produce the declared artifact, quality-check it, record decisions, then route using Section 17.

## 19. Deep Audit Addendum — v0.5.0
- **Personas:** primary `retrieval engineer`; reviewer `relevance analyst`.
- **Mandatory schema:** input `{query_id, query_text, user/tenant access context, index_id, retrieval_config}`; output `SEMANTIC-RESULTS` envelope with ranked candidates, raw/calibrated scores, chunk/document/source IDs, locators, applied filters, and exact version tuple.
- **Execution loop:** authorize → validate index tuple → embed query → apply mandatory filters before search → retrieve → deduplicate → validate lineage → emit. Stop on missing user context, stale index, failed filter, or provenance-free candidate; pass with authorized, traceable candidates.
- **Metrics:** Recall@k/MRR; p50/p95 latency; zero-result rate; duplicate rate; unauthorized-result rate **0**.
- **Failure modes:** semantic drift → evaluation/remediation; stale index → route indexing; tenant leak → incident/stop; score shift → recalibrate.
- **Example:** retrieve top-20 HR policy chunks for an authorized employee and retain each page locator.
- **Gates:** `F-SEM-01` ACL filter absent/fails; `F-SEM-02` lineage/version missing; `Q-SEM-01` recall baseline; `Q-SEM-02` latency SLO.
- **Route:** pass → `hybrid-retrieval`; index defect → `indexing`; config quality issue → `embedding-selection`.
