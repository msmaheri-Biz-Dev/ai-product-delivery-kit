---
name: rag-evaluation
description: "AIPDK RAG skill. Prove, with versioned datasets and per-slice thresholds, whether the RAG system is good enough to release — evaluating retrieval, context and generation separately — and keep it observable in production so regressions are detected and traced to their stage. Use when: Before any RAG release, and after any change to corpus, index, config, model or prompt."
---

## Claude Layer Runtime
AIPDK v0.12.11. **First skill of the session: read `05_RULES/COMMON-PROTOCOL.md` once** — sections saying "Common protocol §N applies" depend on it. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs` in an installed project; in plugin mode the session-start message gives the runtime folder and the exact CLI path (`<plugin>/runtime/09_TOOLS/aipdk.mjs`); when that message is missing (some hosts do not run plugin hooks), the runtime is the `installPath` of `aipdk@aipdk-kit` in `~/.claude/plugins/installed_plugins.json` plus `/runtime`, never the `plugins/marketplaces/` clone.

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
Common protocol §1 applies.

## 6. Preconditions
Common protocol §2 applies, plus:

- Read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` and the approved `rag-architecture` output.
- Reject any incoming envelope that fails the contract (schema, lineage, access, gates).

## 7. Roles / Persona
Common protocol §3 applies, plus:

- **Primary:** AI Engineer (specialization per stage, as written in each stage reference)
- **Reviewer:** QA Engineer (independent adjudication); Domain Expert (gold answers); Security Reviewer (privacy-safe observability).

## 8. Tools / Capabilities
Common protocol §4 applies, plus:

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
Common protocol §5 applies, plus:

- Measured improvement over the baseline decides; popularity and novelty do not.
- The strictest access classification and permitted-use intersection always propagate.
- Any change that the contract lists as a rebuild trigger invalidates downstream artifacts.

## 11. Evidence & Assumption Rules
Common protocol §6 applies.

## 12. Output Contract
Common protocol §7 applies, plus:

`RAG-EVAL` report per `04_TEMPLATES/RAG-EVAL.md` with GO / NO-GO by slice, failure taxonomy traced to stages, and an observability plan (SLOs, dashboards, alerts, runbook) with privacy-safe traces.

## 13. Quality Checklist
Common protocol §8 applies, plus:

- [ ] Every emitted artifact is a valid contract envelope with lineage and version tuple.
- [ ] Every applicable stage gate is evaluated with evidence.
- [ ] Optional stages are justified by a measured baseline failure.

## 14. Quality / Fatal Gates
Common protocol §9 applies, plus:

Stage gates (F = FATAL, Q = QUALITY), from the stage references:
- `rag-evaluation`: `F-EVAL-01` dataset/system unversioned; `F-EVAL-02` critical safety/access regression; `Q-EVAL-01` thresholds by slice; `Q-EVAL-02` adjudication sample.
- `rag-observability`: `F-OBS-01` sensitive data exposure; `F-OBS-02` no end-to-end correlation; `Q-OBS-01` SLO coverage; `Q-OBS-02` alert/runbook drill.

## 15. Failure & Escalation Rules
Common protocol §10 applies.

## 16. Dependencies
Common protocol §11 applies, plus:

Contract: `05_RULES/RAG-CROSS-SKILL-CONTRACT.md`. Architecture: `rag-architecture`. Stage references: `references/rag-evaluation.md`, `references/rag-observability.md`.

## 17. Next-Skill Routing
Common protocol §11 applies, plus:

pass → release via `release`; fail → the stage identified in the failure taxonomy (`rag-ingestion`, `rag-indexing`, `rag-retrieval` or `rag-generation`). A stage failure routes to the remediation named in its reference.

## 18. Minimal Execution Example
Frozen tuple, `eval_hr_1.0.0` (300 questions, English and Persian slices). Retrieval passes; Persian citation precision 0.78 < threshold 0.85 → NO-GO for the Persian slice, traced to citation-grounding locator mapping for RTL PDFs. Observability: end-to-end trace IDs, no raw questions logged, p95 latency and abstention-rate alerts.

## 19. Deep Audit Addendum — v0.7.0
Consolidates the v0.5.0 deep-audited stage skills `rag-evaluation`, `rag-observability`. Each stage's personas, mandatory schema, execution loop, metrics, failure modes, example, gates and route are preserved verbatim in its reference file; the stage names remain the canonical route of `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` §7.

### Exit Criteria
Every applicable stage emitted a passing (or waived, with owner and expiry) envelope; no FATAL stage gate is failing.

### Anti-patterns
Skipping the baseline; mixing version tuples; losing lineage between stages; broadening access through filters or routing.
