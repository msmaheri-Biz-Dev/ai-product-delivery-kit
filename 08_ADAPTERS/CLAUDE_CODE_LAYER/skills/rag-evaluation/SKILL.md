---
name: rag-evaluation
description: "AIPDK RAG skill. Measure retrieval, grounding, citation, answer quality, safety, latency, and cost with a reproducible regression suite. Use when: Before production and after changes to corpus, chunking, embeddings, retrieval, prompts, or models."
---

## Claude Layer Runtime
AIPDK v0.6.0. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs`.

# Skill: rag-evaluation

**Family:** RAG  
**Status:** Agent-Executable v0.5.0 (deep audit: RAG family)  
**Source of truth:** `02_SKILLS/RAG/rag-evaluation/SKILL.md`

## 1. Purpose
Measure retrieval, grounding, citation, answer quality, safety, latency, and cost with a reproducible regression suite.

## 2. When to Use
Before production and after changes to corpus, chunking, embeddings, retrieval, prompts, or models.

## 3. When NOT to Use
Do not use only LLM-as-judge or only end-answer accuracy.

## 4. Required Inputs
RAG pipeline, representative query set, source corpus, expected relevant evidence/answers where feasible, thresholds.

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
1. Build versioned evaluation set spanning common, hard, ambiguous, no-answer, conflicting-source, exact-term, multilingual, permission, and adversarial/prompt-injection cases.
2. For retrieval, label relevant source/chunk sets and compute Recall@k, Precision@k, MRR/nDCG as appropriate; include failure taxonomy.
3. For context, measure context precision/recall or equivalent evidence density/coverage and unauthorized-context rate.
4. For generation, evaluate faithfulness/groundedness, answer relevance/correctness, completeness, uncertainty/no-answer behavior.
5. For citations, measure citation correctness, citation completeness/coverage, and locator resolution.
6. Use human gold labels for a representative core; use LLM-as-judge only with rubric, calibration against human labels, and disagreement review.
7. Measure latency (p50/p95), token usage/cost, retrieval/generation errors, and rate-limit/fallback behavior.
8. Set explicit pass/regression thresholds by risk class. Compare candidate vs baseline and report statistically/operationally meaningful changes.
9. Block release on critical regression or access/safety failure; preserve evaluation artifacts and versions for CI/regression.

## 10. Decision Rules
Retrieval and generation metrics are reported separately. A good answer score cannot hide poor evidence retrieval or citation.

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
RAG-EVAL report + versioned dataset + metrics + failure taxonomy + GO/NO-GO recommendation.

Every output must also include, when applicable:
- status/version;
- inputs/evidence used;
- assumptions and unresolved questions;
- decisions/gate status;
- risks;
- recommended next skill.

## 13. Quality Checklist
Representative cases; human-calibrated judgments; retrieval/generation/citation separated; thresholds explicit; reproducible versions.

Before completion, verify:
- [ ] Required inputs were used or missing inputs were explicitly handled.
- [ ] Output is traceable to evidence and approved decisions.
- [ ] No unresolved contradiction is hidden.
- [ ] Fatal/Quality Gate classification is respected.
- [ ] Next action is unambiguous.

## 14. Quality / Fatal Gates
FATAL for unauthorized retrieval, critical safety/privacy failure, or release with unresolved licensing; QUALITY for non-critical metric trade-offs.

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
rag-observability; targeted upstream skill for failures; agentic-rag only if baseline gap is demonstrated.

Do not invoke optional complexity automatically. Route to the smallest next skill that resolves the demonstrated need.

## 18. Minimal Execution Example
**Input:** a valid project request plus its authoritative upstream artifacts.  
**Execution:** follow Sections 5–15 in order; do not skip gates.  
**Result:** produce the declared artifact, quality-check it, record decisions, then route using Section 17.

## 19. Deep Audit Addendum — v0.5.0
- **Personas:** primary `RAG evaluation scientist`; reviewer `independent QA/domain adjudicator`.
- **Mandatory schema:** input `CITED-ANSWER traces + eval_<slug>_<semver> + predeclared thresholds + exact corpus/index/config/model/prompt tuple`; output `RAG-EVAL` envelope with dataset/rubric/judge versions, slices, raw results, confidence/uncertainty, failure taxonomy, baseline delta, and GO/NO-GO.
- **Execution loop:** freeze dataset/tuple → run reproducible traces → score retrieval/context/generation/citations/safety → slice → calibrate judges → adjudicate disagreements → compare baseline → gate release. Stop on test leakage, unknown tuple, or critical access/safety regression; pass only when every critical slice meets its threshold.
- **Metrics:** Recall@k/nDCG/MRR; context precision/recall; correctness/faithfulness; citation precision/recall; abstention; unauthorized retrieval; p50/p95 latency/cost.
- **Failure modes:** aggregate masking → slices; judge bias → human calibration; stale gold → version update; contamination → replace dataset; flakiness → repeated runs.
- **Example:** evaluate `eval_hr_1.0.0` on one frozen tuple and report English/Persian citation precision separately.
- **Gates:** `F-EVAL-01` dataset/system unversioned; `F-EVAL-02` critical safety/access regression; `Q-EVAL-01` thresholds by slice; `Q-EVAL-02` adjudication sample.
- **Route:** pass → `rag-observability`; fail → trace-identified upstream skill; architectural contradiction → `rag-architecture`/human review.
