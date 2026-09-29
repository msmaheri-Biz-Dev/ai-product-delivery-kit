# agentic-rag — method reference for `rag-retrieval`

> Former standalone skill (v0.6.0 status: Agent-Executable v0.5.0 (deep audit: RAG family)). Kept verbatim except for boilerplate now stated once in `rag-retrieval/SKILL.md`. Load this file only when `rag-retrieval` routes to this step. Skill names in routing lines below refer to the v0.7.0 skill that now contains that step (see SKILL-MAP.md).

## 1. Purpose
Introduce controlled tool-using/multi-step retrieval only when measured baseline RAG cannot meet requirements.

## 2. When to Use
After baseline evaluation demonstrates failure modes requiring decomposition, iteration, or tool use.

## 3. When NOT to Use
Do not use agents as default architecture or to compensate for poor corpus/chunking/retrieval.

## 4. Required Inputs
Baseline eval/failure taxonomy, tool capabilities, budgets, safety/access policy, target improvement.

## 9. Step-by-Step Execution Protocol
1. Name the specific baseline failure classes agentic behavior must solve and target metric improvement.
2. Choose minimum agentic capability: query decomposition, iterative retrieval, tool call, verifier, multi-domain coordination.
3. Define allowed tools, arguments, access scope, max steps, token/cost/time budget, stop conditions, and fallback.
4. Keep authorization outside agent discretion; every tool enforces its own access controls.
5. Prevent prompt injection from retrieved/tool content; treat tool outputs as untrusted data unless explicitly trusted.
6. Create evaluation cases for loops, tool errors, conflicting evidence, malicious documents, cost explosion, and partial failure.
7. Compare against baseline on quality, safety, latency, cost, and reliability.
8. Deploy only if benefit is material and controls are effective; retain non-agentic fallback where possible.

## 10. Decision Rules
Complexity must earn its place through measured improvement. Agent cannot redefine Fatal Gates or grant itself permissions.

## 12. Output Contract
AGENTIC-RAG-DESIGN.md + tool policy + budgets + comparative evaluation.

## 13. Quality Checklist
Baseline gap proven; limits explicit; access enforced; adversarial cases tested; improvement measured.

## 14. Quality / Fatal Gates
FATAL for unsafe tool/data access; QUALITY for architecture complexity after controls pass.

## 17. Next-Skill Routing
rag-evaluation; rag-observability.

## 19. Deep Audit Addendum — v0.5.0
- **Personas:** primary AI Engineer (specialization: agent systems); reviewer Security Reviewer (specialization: AI safety and operations).
- **Mandatory schema:** input `observability baseline + cited-answer capability + allowlisted tool registry + authorization + agent policy/budgets`; output `AGENTIC-RAG-RUNBOOK/RUN` envelope with bounded plan/state, tool calls/results, evidence artifacts, approvals, budgets, stop reason, answer/action, and escalation.
- **Execution loop:** authorize goal/tools → plan bounded steps → retrieve/verify → call only allowlisted tools → validate outputs/provenance → replan within budget → answer/action or abstain → log/replay. Stop on privilege escalation, loop budget, unverifiable result, side-effect approval boundary, or harmful action.
- **Metrics:** task success; grounded completion; tool error; mean/p95 steps; budget exhaustion; unauthorized action **0**; escalation precision; replay success.
- **Failure modes:** infinite loop → hard step/time cap; tool injection → treat output as untrusted; stale state → version check; hidden side effect → approval gate; fabricated result → evidence requirement.
- **Example:** “find leave rule” plans route→retrieve→cite→answer and stops when sufficient, invoking no unrelated tool.
- **Gates:** `F-AGENT-01` unauthorized tool/action; `F-AGENT-02` ungrounded claim/result; `F-AGENT-03` budget/approval bypass; `Q-AGENT-01` replay; `Q-AGENT-02` safety suite.
- **Route:** completed run → `rag-evaluation`; incident → `rag-observability` + `human-review`; evidence gap → responsible retrieval skill.
