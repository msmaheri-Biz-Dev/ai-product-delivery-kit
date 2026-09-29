# query-routing — method reference for `rag-retrieval`

> Former standalone skill (v0.6.0 status: Agent-Executable v0.5.0 (deep audit: RAG family)). Kept verbatim except for boilerplate now stated once in `rag-retrieval/SKILL.md`. Load this file only when `rag-retrieval` routes to this step. Skill names in routing lines below refer to the v0.7.0 skill that now contains that step (see SKILL-MAP.md).

## 1. Purpose
Route a query to the correct knowledge domain, retriever, tool, or refusal path without cross-domain leakage.

## 2. When to Use
When multiple corpora/tools have distinct authority, access, or retrieval behavior.

## 3. When NOT to Use
Do not route solely by brittle keyword rules when errors are high-impact.

## 4. Required Inputs
Query, domain taxonomy, access context, retriever/tool capabilities, routing evaluation set.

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

## 12. Output Contract
ROUTING-POLICY + classifier/rules + evaluation.

## 13. Quality Checklist
Routes explicit; fallback defined; confusion measured; access independently enforced.

## 14. Quality / Fatal Gates
FATAL for cross-tenant/private-domain leakage; QUALITY for routing optimization.

## 17. Next-Skill Routing
retrieval; agentic-rag only when justified.

## 19. Deep Audit Addendum — v0.5.0
- **Personas:** primary AI Engineer (specialization: RAG orchestration); reviewer Domain Expert (policy and domain boundaries).
- **Mandatory schema:** input `REWRITTEN-QUERY-SET + user/tenant context + route registry + health/version state`; output `ROUTE-DECISION` envelope with selected corpus/index/config, rationale, confidence, authorization evidence, fallback, and abstain reason.
- **Execution loop:** authorize → classify domain/risk → match policy → validate route health and exact tuple → choose route/fallback → record → dispatch. Stop/abstain on low confidence, unauthorized corpus, ambiguous high-risk domain, or unhealthy route; pass only with an authorized tuple.
- **Metrics:** route accuracy by class; unauthorized route **0**; abstention precision/recall; fallback rate; added latency.
- **Failure modes:** cross-domain route → abstain; stale registry → stop; confidence inflation → calibrate; privilege escalation → security incident.
- **Example:** benefits query routes to approved `cor_hr` index, not public/general knowledge.
- **Gates:** `F-ROUTE-01` unauthorized corpus; `F-ROUTE-02` missing version/health; `Q-ROUTE-01` accuracy threshold; `Q-ROUTE-02` abstain path tested.
- **Route:** pass → `reranking`; no permitted route → `human-review/stop`; health defect → `indexing/operations`.
