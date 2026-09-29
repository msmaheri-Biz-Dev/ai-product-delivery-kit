# rag-evaluation — method reference for `rag-evaluation`

> Former standalone skill (v0.6.0 status: Agent-Executable v0.5.0 (deep audit: RAG family)). Kept verbatim except for boilerplate now stated once in `rag-evaluation/SKILL.md`. Load this file only when `rag-evaluation` routes to this step. Skill names in routing lines below refer to the v0.7.0 skill that now contains that step (see SKILL-MAP.md).

## 1. Purpose
Measure retrieval, grounding, citation, answer quality, safety, latency, and cost with a reproducible regression suite.

## 2. When to Use
Before production and after changes to corpus, chunking, embeddings, retrieval, prompts, or models.

## 3. When NOT to Use
Do not use only LLM-as-judge or only end-answer accuracy.

## 4. Required Inputs
RAG pipeline, representative query set, source corpus, expected relevant evidence/answers where feasible, thresholds.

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

## 12. Output Contract
RAG-EVAL report + versioned dataset + metrics + failure taxonomy + GO/NO-GO recommendation.

## 13. Quality Checklist
Representative cases; human-calibrated judgments; retrieval/generation/citation separated; thresholds explicit; reproducible versions.

## 14. Quality / Fatal Gates
FATAL for unauthorized retrieval, critical safety/privacy failure, or release with unresolved licensing; QUALITY for non-critical metric trade-offs.

## 17. Next-Skill Routing
rag-observability; targeted upstream skill for failures; agentic-rag only if baseline gap is demonstrated.

## 19. Deep Audit Addendum — v0.5.0
- **Personas:** primary AI Engineer (specialization: evaluation); reviewer QA Engineer (independent adjudication) with Domain Expert for gold answers.
- **Mandatory schema:** input `CITED-ANSWER traces + eval_<slug>_<semver> + predeclared thresholds + exact corpus/index/config/model/prompt tuple`; output `RAG-EVAL` envelope with dataset/rubric/judge versions, slices, raw results, confidence/uncertainty, failure taxonomy, baseline delta, and GO/NO-GO.
- **Execution loop:** freeze dataset/tuple → run reproducible traces → score retrieval/context/generation/citations/safety → slice → calibrate judges → adjudicate disagreements → compare baseline → gate release. Stop on test leakage, unknown tuple, or critical access/safety regression; pass only when every critical slice meets its threshold.
- **Metrics:** Recall@k/nDCG/MRR; context precision/recall; correctness/faithfulness; citation precision/recall; abstention; unauthorized retrieval; p50/p95 latency/cost.
- **Failure modes:** aggregate masking → slices; judge bias → human calibration; stale gold → version update; contamination → replace dataset; flakiness → repeated runs.
- **Example:** evaluate `eval_hr_1.0.0` on one frozen tuple and report English/Persian citation precision separately.
- **Gates:** `F-EVAL-01` dataset/system unversioned; `F-EVAL-02` critical safety/access regression; `Q-EVAL-01` thresholds by slice; `Q-EVAL-02` adjudication sample.
- **Route:** pass → `rag-observability`; fail → trace-identified upstream skill; architectural contradiction → `rag-architecture`/human review.
