# rag-observability — method reference for `rag-evaluation`

> Former standalone skill (v0.6.0 status: Agent-Executable v0.5.0 (deep audit: RAG family)). Kept verbatim except for boilerplate now stated once in `rag-evaluation/SKILL.md`. Load this file only when `rag-evaluation` routes to this step. Skill names in routing lines below refer to the v0.7.0 skill that now contains that step (see SKILL-MAP.md).

## 1. Purpose
Make RAG behavior diagnosable in production without exposing sensitive content.

## 2. When to Use
For deployed RAG systems.

## 3. When NOT to Use
Do not log raw private queries/context by default.

## 4. Required Inputs
Pipeline stages, privacy policy, metrics/SLOs, evaluation taxonomy, incident needs.

## 9. Step-by-Step Execution Protocol
1. Define trace IDs across rewrite/route/retrieve/rerank/context/generate/citation stages.
2. Log versions and safe metadata: model/index/prompt/config, route, scores, source IDs, latency, token/cost, errors.
3. Minimize/redact query/context logging according to sensitivity and retention policy.
4. Define dashboards for retrieval empty-rate, low-confidence, latency, errors, citation coverage, user feedback, cost, index freshness.
5. Create sampled quality monitoring and drift checks against offline evaluation.
6. Define alerts tied to actionable thresholds, not noisy vanity metrics.
7. Create incident drill-down path from answer to exact pipeline versions and sources.
8. Define feedback capture and route recurring failures to evaluation dataset.

## 10. Decision Rules
Observability must respect privacy; diagnostic value does not justify uncontrolled content logging.

## 12. Output Contract
OBSERVABILITY-SPEC + dashboards/alerts/log schema/retention.

## 13. Quality Checklist
End-to-end traceable; sensitive logging minimized; alerts actionable; version/source linkage available.

## 14. Quality / Fatal Gates
FATAL for privacy/security logging violations; QUALITY for dashboard/alert tuning.

## 17. Next-Skill Routing
rag-evaluation; lessons-learned.

## 19. Deep Audit Addendum — v0.5.0
- **Personas:** primary AI Engineer (specialization: reliability); reviewer Security Reviewer (specialization: privacy-safe observability).
- **Mandatory schema:** input `RAG-EVAL + production SLOs + privacy/logging policy + trace samples`; output `RAG-OBSERVABILITY-BASELINE` envelope with event schema, correlation/artifact IDs, version dimensions, redaction/sampling, dashboards, alerts, runbooks, retention, and incident routes.
- **Execution loop:** instrument versioned stages → redact/minimize → validate joins → establish SLO/error budgets → dashboard → tune alerts → incident drill → feed drift/failures to evaluation. Stop on sensitive logging or blind critical path; pass with end-to-end traceability and tested response.
- **Metrics:** trace completeness; p95 stage/end-to-end latency; zero-result/abstention/citation failure; retrieval drift; alert precision; MTTA/MTTR; cost/query.
- **Failure modes:** PII logs → block/redact; cardinality explosion → bounded dimensions; missing correlation → schema fix; alert fatigue → tune; silent drift → eval-trigger alert.
- **Example:** trace query→route→retrieval→context→claim→citation using IDs while excluding raw confidential query text.
- **Gates:** `F-OBS-01` sensitive data exposure; `F-OBS-02` no end-to-end correlation; `Q-OBS-01` SLO coverage; `Q-OBS-02` alert/runbook drill.
- **Route:** pass → `agentic-rag`; regression → `rag-evaluation`; incident → responsible skill + human response.
