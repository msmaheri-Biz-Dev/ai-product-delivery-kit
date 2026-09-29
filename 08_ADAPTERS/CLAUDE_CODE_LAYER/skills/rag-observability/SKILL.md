---
name: rag-observability
description: "AIPDK RAG skill. Make RAG behavior diagnosable in production without exposing sensitive content. Use when: For deployed RAG systems."
---

## Claude Layer Runtime
AIPDK v0.6.0. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs`.

# Skill: rag-observability

**Family:** RAG  
**Status:** Agent-Executable v0.5.0 (deep audit: RAG family)  
**Source of truth:** `02_SKILLS/RAG/rag-observability/SKILL.md`

## 1. Purpose
Make RAG behavior diagnosable in production without exposing sensitive content.

## 2. When to Use
For deployed RAG systems.

## 3. When NOT to Use
Do not log raw private queries/context by default.

## 4. Required Inputs
Pipeline stages, privacy policy, metrics/SLOs, evaluation taxonomy, incident needs.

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
OBSERVABILITY-SPEC + dashboards/alerts/log schema/retention.

Every output must also include, when applicable:
- status/version;
- inputs/evidence used;
- assumptions and unresolved questions;
- decisions/gate status;
- risks;
- recommended next skill.

## 13. Quality Checklist
End-to-end traceable; sensitive logging minimized; alerts actionable; version/source linkage available.

Before completion, verify:
- [ ] Required inputs were used or missing inputs were explicitly handled.
- [ ] Output is traceable to evidence and approved decisions.
- [ ] No unresolved contradiction is hidden.
- [ ] Fatal/Quality Gate classification is respected.
- [ ] Next action is unambiguous.

## 14. Quality / Fatal Gates
FATAL for privacy/security logging violations; QUALITY for dashboard/alert tuning.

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
rag-evaluation; lessons-learned.

Do not invoke optional complexity automatically. Route to the smallest next skill that resolves the demonstrated need.

## 18. Minimal Execution Example
**Input:** a valid project request plus its authoritative upstream artifacts.  
**Execution:** follow Sections 5–15 in order; do not skip gates.  
**Result:** produce the declared artifact, quality-check it, record decisions, then route using Section 17.

## 19. Deep Audit Addendum — v0.5.0
- **Personas:** primary `RAG reliability engineer`; reviewer `privacy/security observability lead`.
- **Mandatory schema:** input `RAG-EVAL + production SLOs + privacy/logging policy + trace samples`; output `RAG-OBSERVABILITY-BASELINE` envelope with event schema, correlation/artifact IDs, version dimensions, redaction/sampling, dashboards, alerts, runbooks, retention, and incident routes.
- **Execution loop:** instrument versioned stages → redact/minimize → validate joins → establish SLO/error budgets → dashboard → tune alerts → incident drill → feed drift/failures to evaluation. Stop on sensitive logging or blind critical path; pass with end-to-end traceability and tested response.
- **Metrics:** trace completeness; p95 stage/end-to-end latency; zero-result/abstention/citation failure; retrieval drift; alert precision; MTTA/MTTR; cost/query.
- **Failure modes:** PII logs → block/redact; cardinality explosion → bounded dimensions; missing correlation → schema fix; alert fatigue → tune; silent drift → eval-trigger alert.
- **Example:** trace query→route→retrieval→context→claim→citation using IDs while excluding raw confidential query text.
- **Gates:** `F-OBS-01` sensitive data exposure; `F-OBS-02` no end-to-end correlation; `Q-OBS-01` SLO coverage; `Q-OBS-02` alert/runbook drill.
- **Route:** pass → `agentic-rag`; regression → `rag-evaluation`; incident → responsible skill + human response.
