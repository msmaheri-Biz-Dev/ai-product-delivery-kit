---
name: query-routing
description: "AIPDK RAG skill. Route a query to the correct knowledge domain, retriever, tool, or refusal path without cross-domain leakage. Use when: When multiple corpora/tools have distinct authority, access, or retrieval behavior."
---

## Claude Layer Runtime
AIPDK v0.6.0. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs`.

# Skill: query-routing

**Family:** RAG  
**Status:** Agent-Executable v0.5.0 (deep audit: RAG family)  
**Source of truth:** `02_SKILLS/RAG/query-routing/SKILL.md`

## 1. Purpose
Route a query to the correct knowledge domain, retriever, tool, or refusal path without cross-domain leakage.

## 2. When to Use
When multiple corpora/tools have distinct authority, access, or retrieval behavior.

## 3. When NOT to Use
Do not route solely by brittle keyword rules when errors are high-impact.

## 4. Required Inputs
Query, domain taxonomy, access context, retriever/tool capabilities, routing evaluation set.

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
1. Define mutually understandable routes with eligibility and authority rules.
2. Identify hard policy routes first: unauthorized/sensitive/refusal/tool-required.
3. Classify query using deterministic rules where reliable and model classification where needed.
4. Return route plus confidence/reason; define low-confidence fallback (multi-route, clarification, safe default).
5. Enforce access independently of router decision.
6. Evaluate routing accuracy/confusion matrix and especially cross-domain leakage cases.
7. Log route decisions and downstream outcome for observability.

## 10. Decision Rules
Router cannot grant access. Low-confidence routing must fail safely or clarify.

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
ROUTING-POLICY + classifier/rules + evaluation.

Every output must also include, when applicable:
- status/version;
- inputs/evidence used;
- assumptions and unresolved questions;
- decisions/gate status;
- risks;
- recommended next skill.

## 13. Quality Checklist
Routes explicit; fallback defined; confusion measured; access independently enforced.

Before completion, verify:
- [ ] Required inputs were used or missing inputs were explicitly handled.
- [ ] Output is traceable to evidence and approved decisions.
- [ ] No unresolved contradiction is hidden.
- [ ] Fatal/Quality Gate classification is respected.
- [ ] Next action is unambiguous.

## 14. Quality / Fatal Gates
FATAL for cross-tenant/private-domain leakage; QUALITY for routing optimization.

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
retrieval; agentic-rag only when justified.

Do not invoke optional complexity automatically. Route to the smallest next skill that resolves the demonstrated need.

## 18. Minimal Execution Example
**Input:** a valid project request plus its authoritative upstream artifacts.  
**Execution:** follow Sections 5–15 in order; do not skip gates.  
**Result:** produce the declared artifact, quality-check it, record decisions, then route using Section 17.

## 19. Deep Audit Addendum — v0.5.0
- **Personas:** primary `RAG orchestration engineer`; reviewer `policy/domain owner`.
- **Mandatory schema:** input `REWRITTEN-QUERY-SET + user/tenant context + route registry + health/version state`; output `ROUTE-DECISION` envelope with selected corpus/index/config, rationale, confidence, authorization evidence, fallback, and abstain reason.
- **Execution loop:** authorize → classify domain/risk → match policy → validate route health and exact tuple → choose route/fallback → record → dispatch. Stop/abstain on low confidence, unauthorized corpus, ambiguous high-risk domain, or unhealthy route; pass only with an authorized tuple.
- **Metrics:** route accuracy by class; unauthorized route **0**; abstention precision/recall; fallback rate; added latency.
- **Failure modes:** cross-domain route → abstain; stale registry → stop; confidence inflation → calibrate; privilege escalation → security incident.
- **Example:** benefits query routes to approved `cor_hr` index, not public/general knowledge.
- **Gates:** `F-ROUTE-01` unauthorized corpus; `F-ROUTE-02` missing version/health; `Q-ROUTE-01` accuracy threshold; `Q-ROUTE-02` abstain path tested.
- **Route:** pass → `reranking`; no permitted route → `human-review/stop`; health defect → `indexing/operations`.
