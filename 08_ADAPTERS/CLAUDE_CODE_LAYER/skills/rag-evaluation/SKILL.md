---
name: rag-evaluation
description: "AIPDK RAG skill. Prove, with versioned datasets and per-slice thresholds, whether the RAG system is good enough to release — evaluating retrieval, context and generation separately — and keep it observable in production so regressions are detected and traced to their stage. Use when: Before any RAG release, and after any change to corpus, index, config, model or prompt."
---

## Claude Layer Runtime
AIPDK v0.7.0. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs`.

# Skill: rag-evaluation

**Family:** RAG
**Status:** Agent-Executable v0.7.0 (consolidated from audited skills)
**Source of truth:** `02_SKILLS/RAG/rag-evaluation/SKILL.md`

## 1. Purpose
Prove, with versioned datasets and per-slice thresholds, whether the RAG system is good enough to release — evaluating retrieval, context and generation separately — and keep it observable in production so regressions are detected and traced to their stage.

## 2. When to Use
- Before any RAG release, and after any change to corpus, index, config, model or prompt.
- Production signals (quality, latency, cost, failures) need instrumentation or investigation.

## 3. When NOT to Use
- Unversioned system tuple or dataset — nothing can be compared.
- Evaluating on data that leaked into prompts or training.

## 4. Required Inputs
Cited answer traces; `eval_<slug>_<semver>` dataset; thresholds declared before running; exact corpus/index/config/model/prompt tuple; production telemetry for observability.

## 5. Missing-Input Protocol
Before execution, classify missing information as:
- **BLOCKING:** execution would be unsafe, invalid, or would cross a Fatal Gate. Stop and ask the human owner.
- **MATERIAL:** it can change scope, architecture, evaluation, or output quality. Ask if it cannot be resolved from authoritative project evidence.
- **NON-BLOCKING:** proceed with an explicitly labeled assumption and record it in the output.

Never silently convert missing information into fact.

## 6. Preconditions
- Load the active project `CONTEXT.md`, applicable `DECISIONS.md`, and current `HANDOFF.md`.
- Create/update task tracking before executing the skill.
- Read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` and the approved `rag-architecture` output.
- Reject any incoming envelope that fails the contract (schema, lineage, access, gates).

## 7. Roles / Persona
- **Primary:** AI Engineer (specialization per stage, as written in each stage reference)
- **Reviewer:** QA Engineer (independent adjudication); Domain Expert (gold answers); Security Reviewer (privacy-safe observability).

## 8. Tools / Capabilities
Use only tools required by the stage. Never claim a model, index, dataset or metric run that did not happen.

## 9. Step-by-Step Execution Protocol
Stages, in contract order:

| # | Stage | Method reference |
|---|---|---|
| 1 | `rag-evaluation` | `references/rag-evaluation.md` |
| 2 | `rag-observability` | `references/rag-observability.md` |

For each stage that applies:
1. Load its reference; confirm its inputs are valid contract envelopes from the previous stage.
2. Run the stage's execution loop and measure its metrics against the declared thresholds.
3. Emit a contract envelope (`producer.skill: rag-evaluation`, `producer.stage: <stage>`), with lineage, version tuple and strictest inherited access.
4. Evaluate the stage's gates (below). `fail` routes to the remediation named in the stage reference — never silently advance.

## 10. Decision Rules
- Measured improvement over the baseline decides; popularity and novelty do not.
- The strictest access classification and permitted-use intersection always propagate.
- Any change that the contract lists as a rebuild trigger invalidates downstream artifacts.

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
`RAG-EVAL` report per `04_TEMPLATES/RAG-EVAL.md` with GO / NO-GO by slice, failure taxonomy traced to stages, and an observability plan (SLOs, dashboards, alerts, runbook) with privacy-safe traces.

Every output must also include, when applicable:
- status/version;
- inputs/evidence used;
- assumptions and unresolved questions;
- decisions/gate status;
- risks;
- recommended next skill.

## 13. Quality Checklist
Before completion, verify:
- [ ] Every emitted artifact is a valid contract envelope with lineage and version tuple.
- [ ] Every applicable stage gate is evaluated with evidence.
- [ ] Optional stages are justified by a measured baseline failure.
- [ ] Next action is unambiguous.

## 14. Quality / Fatal Gates
Stage gates (F = FATAL, Q = QUALITY), from the stage references:
- `rag-evaluation`: `F-EVAL-01` dataset/system unversioned; `F-EVAL-02` critical safety/access regression; `Q-EVAL-01` thresholds by slice; `Q-EVAL-02` adjudication sample.
- `rag-observability`: `F-OBS-01` sensitive data exposure; `F-OBS-02` no end-to-end correlation; `Q-OBS-01` SLO coverage; `Q-OBS-02` alert/runbook drill.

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
Contract: `05_RULES/RAG-CROSS-SKILL-CONTRACT.md`. Architecture: `rag-architecture`. Stage references: `references/rag-evaluation.md`, `references/rag-observability.md`.

## 17. Next-Skill Routing
pass → release via `release`; fail → the stage identified in the failure taxonomy (`rag-ingestion`, `rag-indexing`, `rag-retrieval` or `rag-generation`). A stage failure routes to the remediation named in its reference.

Do not invoke optional complexity automatically. Route to the smallest next skill that resolves the demonstrated need.

## 18. Minimal Execution Example
Frozen tuple, `eval_hr_1.0.0` (300 questions, English and Persian slices). Retrieval passes; Persian citation precision 0.78 < threshold 0.85 → NO-GO for the Persian slice, traced to citation-grounding locator mapping for RTL PDFs. Observability: end-to-end trace IDs, no raw questions logged, p95 latency and abstention-rate alerts.

## 19. Deep Audit Addendum — v0.7.0
Consolidates the v0.5.0 deep-audited stage skills `rag-evaluation`, `rag-observability`. Each stage's personas, mandatory schema, execution loop, metrics, failure modes, example, gates and route are preserved verbatim in its reference file; the stage names remain the canonical route of `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` §7.

### Exit Criteria
Every applicable stage emitted a passing (or waived, with owner and expiry) envelope; no FATAL stage gate is failing.

### Anti-patterns
Skipping the baseline; mixing version tuples; losing lineage between stages; broadening access through filters or routing.
