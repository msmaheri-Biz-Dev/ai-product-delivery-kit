---
name: reranking
description: "AIPDK RAG skill. Improve ordering and evidence density of retrieved candidates before context construction. Use when: When candidate recall is acceptable but top-ranked relevance/context precision is insufficient."
---

## Claude Layer Runtime
AIPDK v0.6.0. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs`.

# Skill: reranking

**Family:** RAG  
**Status:** Agent-Executable v0.5.0 (deep audit: RAG family)  
**Source of truth:** `02_SKILLS/RAG/reranking/SKILL.md`

## 1. Purpose
Improve ordering and evidence density of retrieved candidates before context construction.

## 2. When to Use
When candidate recall is acceptable but top-ranked relevance/context precision is insufficient.

## 3. When NOT to Use
Do not rerank a poor-recall candidate set and expect missing evidence to appear.

## 4. Required Inputs
Candidate results, query, reranker options, golden judgments, latency budget.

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
1. Confirm baseline candidate recall is adequate at rerank depth.
2. Shortlist rerankers compatible with language/domain/privacy/cost.
3. Rerank a fixed candidate pool and preserve original rank/score.
4. Evaluate nDCG/MRR/Precision@k/context precision and downstream answer quality.
5. Measure latency/cost and failure behavior.
6. Inspect false promotions/demotions, especially near-duplicate chunks and contradictory sources.
7. Set rerank depth/top-n and bypass/fallback policy.

## 10. Decision Rules
Adopt only when ranking/answer improvement justifies operational cost.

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
Reranker config + comparative evaluation.

Every output must also include, when applicable:
- status/version;
- inputs/evidence used;
- assumptions and unresolved questions;
- decisions/gate status;
- risks;
- recommended next skill.

## 13. Quality Checklist
Candidate recall checked; downstream impact measured; latency/cost known; fallback defined.

Before completion, verify:
- [ ] Required inputs were used or missing inputs were explicitly handled.
- [ ] Output is traceable to evidence and approved decisions.
- [ ] No unresolved contradiction is hidden.
- [ ] Fatal/Quality Gate classification is respected.
- [ ] Next action is unambiguous.

## 14. Quality / Fatal Gates
QUALITY; FATAL if external reranker violates data policy.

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
context-construction.

Do not invoke optional complexity automatically. Route to the smallest next skill that resolves the demonstrated need.

## 18. Minimal Execution Example
**Input:** a valid project request plus its authoritative upstream artifacts.  
**Execution:** follow Sections 5–15 in order; do not skip gates.  
**Result:** produce the declared artifact, quality-check it, record decisions, then route using Section 17.

## 19. Deep Audit Addendum — v0.5.0
- **Personas:** primary `ranking engineer`; reviewer `relevance analyst`.
- **Mandatory schema:** input `ROUTE-DECISION + candidate set + query + reranker config/model version`; output `RERANKED-RESULTS` envelope with original/new rank, model score, cutoff/diversity rationale, retained provenance/access, and version tuple.
- **Execution loop:** validate route/candidates → policy-check model → score → calibrate/cut/diversify → compare baseline → retain full lineage → emit. Stop on mixed tuples, prohibited data transfer, or provenance loss; pass when critical quality is non-regressive and budget holds.
- **Metrics:** nDCG@k/MRR/Precision@k; calibration error; diversity; p95 latency; cost/query.
- **Failure modes:** position bias → shuffled calibration; narrow top-k → recall guard; model drift → pin/re-evaluate; score collapse → fallback original rank.
- **Example:** cross-encode 20 authorized candidates, retain six evidence chunks and their page locators.
- **Gates:** `F-RERANK-01` mixed/unauthorized candidates; `F-RERANK-02` lineage lost; `Q-RERANK-01` nDCG non-regression; `Q-RERANK-02` latency/cost budget.
- **Route:** pass → `context-construction`; failure → `hybrid-retrieval` or model/config owner.
