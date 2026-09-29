---
name: embedding-selection
description: "AIPDK RAG skill. Select an embedding approach using corpus/query language, domain, dimensions, cost, latency, deployment, and measured retrieval quality. Use when: Before semantic indexing or when changing embedding model."
---

## Claude Layer Runtime
AIPDK v0.6.0. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs`.

# Skill: embedding-selection

**Family:** RAG  
**Status:** Agent-Executable v0.5.0 (deep audit: RAG family)  
**Source of truth:** `02_SKILLS/RAG/embedding-selection/SKILL.md`

## 1. Purpose
Select an embedding approach using corpus/query language, domain, dimensions, cost, latency, deployment, and measured retrieval quality.

## 2. When to Use
Before semantic indexing or when changing embedding model.

## 3. When NOT to Use
Do not select by leaderboard alone.

## 4. Required Inputs
Representative corpus/query set, languages, privacy/deployment constraints, vector-store limits, evaluation metrics.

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
1. Define evaluation dataset with relevant document/chunk judgments and hard negatives.
2. Shortlist models compatible with language/domain, input length, licensing, privacy, hosting, dimensions, and cost.
3. Normalize preprocessing consistently and document query/document prefix requirements.
4. Benchmark Recall@k, MRR/nDCG or task-relevant retrieval metrics plus latency/index size/cost.
5. Inspect semantic failure classes: names, numbers, rare terms, multilingual, domain jargon.
6. Evaluate effect with/without lexical hybrid before attributing all failures to embeddings.
7. Choose model and record version; define re-embedding trigger and migration implications.

## 10. Decision Rules
Choose measured task fit, not popularity. A model change is an index-version change.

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
EMBEDDING-DECISION.md + benchmark + model/version/config.

Every output must also include, when applicable:
- status/version;
- inputs/evidence used;
- assumptions and unresolved questions;
- decisions/gate status;
- risks;
- recommended next skill.

## 13. Quality Checklist
Representative evaluation; hard negatives; operational constraints included; version/reindex plan explicit.

Before completion, verify:
- [ ] Required inputs were used or missing inputs were explicitly handled.
- [ ] Output is traceable to evidence and approved decisions.
- [ ] No unresolved contradiction is hidden.
- [ ] Fatal/Quality Gate classification is respected.
- [ ] Next action is unambiguous.

## 14. Quality / Fatal Gates
QUALITY; FATAL if model/provider violates data/privacy/licensing constraints.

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
vector-store-design; indexing.

Do not invoke optional complexity automatically. Route to the smallest next skill that resolves the demonstrated need.

## 18. Minimal Execution Example
**Input:** a valid project request plus its authoritative upstream artifacts.  
**Execution:** follow Sections 5–15 in order; do not skip gates.  
**Result:** produce the declared artifact, quality-check it, record decisions, then route using Section 17.

## 19. Deep Audit Addendum — v0.5.0
- **Personas:** primary `ML retrieval engineer`; reviewer `ML governance lead`.
- **Mandatory schema:** input `METADATA-SCHEMA-AND-RECORDS + language/domain profile + privacy/latency/cost constraints + eval dataset`; output `EMBEDDING-DECISION` envelope with provider/model/version, dimensions, normalization, input limit, data residency, benchmark table, fallback, and `cfg_embedding_<semver>`.
- **Execution loop:** freeze constraints/dataset → shortlist → validate data handling/license → benchmark slices → compare quality/latency/cost → select/fallback → lock version. Stop on unapproved egress, unsupported language, no version pin, or absent evidence; pass only against predeclared thresholds.
- **Metrics:** Recall@k/nDCG@k by slice; truncation rate; p95 latency; cost/1k chunks; error rate.
- **Failure modes:** dimension mismatch → reject; silent model revision → pin/re-evaluate; language bias → slice failure; truncation → chunk/config remediation.
- **Example:** choose a multilingual model after `eval_hr_1.0.0` meets Recall@10 and latency policy; issue new embedding config.
- **Gates:** `F-EMB-01` policy/egress violation; `F-EMB-02` unversioned model/eval; `Q-EMB-01` retrieval target; `Q-EMB-02` cost/latency budget.
- **Route:** pass → `vector-store-design`; retrieval gap → `chunking-strategy`/`metadata-design`.
