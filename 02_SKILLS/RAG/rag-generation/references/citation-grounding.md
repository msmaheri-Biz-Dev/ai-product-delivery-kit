# citation-grounding — method reference for `rag-generation`

> Former standalone skill (v0.6.0 status: Agent-Executable v0.5.0 (deep audit: RAG family)). Kept verbatim except for boilerplate now stated once in `rag-generation/SKILL.md`. Load this file only when `rag-generation` routes to this step. Skill names in routing lines below refer to the v0.7.0 skill that now contains that step (see SKILL-MAP.md).

## 1. Purpose
Verify that citations resolve to the exact source locations that support the claims they accompany.

## 2. When to Use
Whenever answers promise traceable sources.

## 3. When NOT to Use
Do not cite a source merely because it is topically related.

## 4. Required Inputs
Answer draft, claim-source mapping, source/chunk locator metadata.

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

## 12. Output Contract
Citation-verified answer + citation diagnostics.

## 13. Quality Checklist
Citations resolvable; claim support direct enough; material claims covered; no citation overreach.

## 14. Quality / Fatal Gates
QUALITY; FATAL where false attribution could create legal/safety harm.

## 17. Next-Skill Routing
rag-evaluation.

## 19. Deep Audit Addendum — v0.5.0
- **Personas:** primary AI Engineer (specialization: provenance); reviewer Domain Expert (legal/editorial authority).
- **Mandatory schema:** input `DRAFT-GROUNDED-ANSWER + EVIDENCE-CONTEXT`; output `CITED-ANSWER` envelope with rendered answer, atomic claim-citation map, source/document/chunk IDs, human-resolvable locators, access-safe display labels, and validation status.
- **Execution loop:** segment claims → verify entailment → resolve locator → check display permission/license → render citation → open/anchor test → reject unsupported claims → finalize. Stop on wrong/missing locator, non-supporting evidence, or restricted disclosure; pass at required citation coverage and precision.
- **Metrics:** citation precision/recall; claim coverage; locator resolution **100% for emitted citations**; broken/inaccessible citation rate.
- **Failure modes:** blanket citation → atomic map; wrong page → locator repair; inaccessible source → safe label/authorized route; license violation → suppress/escalate.
- **Example:** bind a leave claim to “Policy §2.1, p.4” and preserve its `src/doc/chk` chain.
- **Gates:** `F-CITE-01` false/unsupported citation; `F-CITE-02` restricted disclosure; `Q-CITE-01` locator resolution; `Q-CITE-02` precision sample.
- **Route:** pass → `rag-evaluation`; claim defect → `grounded-generation`; locator defect → processing/ingestion.
