---
name: citation-grounding
description: "AIPDK RAG skill. Verify that citations resolve to the exact source locations that support the claims they accompany. Use when: Whenever answers promise traceable sources."
---

## Claude Layer Runtime
AIPDK v0.6.0. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs`.

# Skill: citation-grounding

**Family:** RAG  
**Status:** Agent-Executable v0.5.0 (deep audit: RAG family)  
**Source of truth:** `02_SKILLS/RAG/citation-grounding/SKILL.md`

## 1. Purpose
Verify that citations resolve to the exact source locations that support the claims they accompany.

## 2. When to Use
Whenever answers promise traceable sources.

## 3. When NOT to Use
Do not cite a source merely because it is topically related.

## 4. Required Inputs
Answer draft, claim-source mapping, source/chunk locator metadata.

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
1. Identify material externally verifiable claims in the answer.
2. For each claim, inspect cited evidence for entailment/support, not keyword overlap.
3. Verify citation resolves to stable source/edition/page/section/chunk locator as required.
4. Detect citation overreach where one citation supports only part of a compound claim; split/rewrite.
5. Detect missing citations and unsupported claims; remove, qualify, or retrieve more evidence.
6. Check conflicting sources and cite each relevant side where necessary.
7. Compute/record citation correctness/coverage on evaluation samples.

## 10. Decision Rules
Unsupported claim is removed or qualified; never preserve it with a decorative citation.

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
Citation-verified answer + citation diagnostics.

Every output must also include, when applicable:
- status/version;
- inputs/evidence used;
- assumptions and unresolved questions;
- decisions/gate status;
- risks;
- recommended next skill.

## 13. Quality Checklist
Citations resolvable; claim support direct enough; material claims covered; no citation overreach.

Before completion, verify:
- [ ] Required inputs were used or missing inputs were explicitly handled.
- [ ] Output is traceable to evidence and approved decisions.
- [ ] No unresolved contradiction is hidden.
- [ ] Fatal/Quality Gate classification is respected.
- [ ] Next action is unambiguous.

## 14. Quality / Fatal Gates
QUALITY; FATAL where false attribution could create legal/safety harm.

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
rag-evaluation.

Do not invoke optional complexity automatically. Route to the smallest next skill that resolves the demonstrated need.

## 18. Minimal Execution Example
**Input:** a valid project request plus its authoritative upstream artifacts.  
**Execution:** follow Sections 5–15 in order; do not skip gates.  
**Result:** produce the declared artifact, quality-check it, record decisions, then route using Section 17.

## 19. Deep Audit Addendum — v0.5.0
- **Personas:** primary `provenance engineer`; reviewer `legal/editorial reviewer`.
- **Mandatory schema:** input `DRAFT-GROUNDED-ANSWER + EVIDENCE-CONTEXT`; output `CITED-ANSWER` envelope with rendered answer, atomic claim-citation map, source/document/chunk IDs, human-resolvable locators, access-safe display labels, and validation status.
- **Execution loop:** segment claims → verify entailment → resolve locator → check display permission/license → render citation → open/anchor test → reject unsupported claims → finalize. Stop on wrong/missing locator, non-supporting evidence, or restricted disclosure; pass at required citation coverage and precision.
- **Metrics:** citation precision/recall; claim coverage; locator resolution **100% for emitted citations**; broken/inaccessible citation rate.
- **Failure modes:** blanket citation → atomic map; wrong page → locator repair; inaccessible source → safe label/authorized route; license violation → suppress/escalate.
- **Example:** bind a leave claim to “Policy §2.1, p.4” and preserve its `src/doc/chk` chain.
- **Gates:** `F-CITE-01` false/unsupported citation; `F-CITE-02` restricted disclosure; `Q-CITE-01` locator resolution; `Q-CITE-02` precision sample.
- **Route:** pass → `rag-evaluation`; claim defect → `grounded-generation`; locator defect → processing/ingestion.
