# Core Skill Quality Audit — v0.4.1

## Scope
Deep review of four foundational skills:
- `product-discovery`
- `prd-generation`
- `architecture-design`
- `rag-architecture`

## Verdict
v0.4 is materially better than the previous catalog, but these four skills are **not yet fully agent-executable without interpretation**. The domain method exists, but several execution contracts are still too implicit.

### Scoring rubric
- 0–2: catalog/prompt
- 3–4: guided checklist
- 5–6: usable with experienced human supervision
- 7–8: agent-executable with bounded judgment
- 9–10: production-grade protocol with schemas, stop conditions, validation and examples

| Skill | v0.4 score | Main gap |
|---|---:|---|
| product-discovery | 6.5/10 | no explicit discovery loop, evidence-confidence rubric, exit criteria, or artifact schema |
| prd-generation | 6.5/10 | no normative PRD schema, requirement completeness rules, approval/readiness rubric |
| architecture-design | 7.0/10 | no option-comparison matrix, ASR scoring, diagram/ADR minimum set, architecture exit criteria |
| rag-architecture | 7.0/10 | no explicit architecture decision matrix, retrieval baseline contract, source-risk matrix, measurable readiness rubric |

## Cross-cutting findings

### F1 — “Minimal Execution Example” is not an example
All four files end with a generic statement such as “follow Sections 5–15”. This does not demonstrate correct execution.

**Fix:** add a concrete miniature input → intermediate reasoning artifact → output example for each skill.

### F2 — Output contracts name files but do not define schemas
`DISCOVERY.md`, `PRD.md`, `ARCHITECTURE.md`, and `RAG-ARCHITECTURE.md` are named, but an agent still has to invent their internal structure.

**Fix:** embed mandatory output schemas in the skill and/or reference a canonical template.

### F3 — Exit criteria are too qualitative
Quality checklists say “traceable”, “measurable”, or “explicit” but do not say when the skill must stop, iterate, or pass.

**Fix:** add READY / NOT READY criteria and mandatory blockers.

### F4 — Persona selection remains underspecified
“Primary persona is selected from 01_PERSONAS according to family” still leaves routing to interpretation.

**Fix:** explicitly name primary and optional reviewer personas per foundational skill.

### F5 — Human-question behavior is underspecified
The missing-input protocol says when to ask, but not how many questions, in what order, or when to continue with assumptions.

**Fix:** add bounded question batches and re-evaluation after each batch.

### F6 — Decision records are not sufficiently structured
The skills mention ADR/DECISIONS but do not define what decision evidence must be carried forward.

**Fix:** require Decision ID, question, alternatives, evidence, classification, rationale, owner, date, reversal trigger.

## Acceptance standard for foundational skills
A foundational skill is `Agent-Executable` only if:
1. it has a domain-specific execution loop;
2. it has a mandatory artifact schema;
3. it has explicit stop/iterate/pass conditions;
4. it defines question behavior;
5. it names primary/reviewer personas;
6. it defines decision-record fields;
7. it contains a concrete worked miniature example;
8. another agent can execute it without inventing a methodology.

## Result
The four reviewed skills are upgraded in v0.4.1 with an `Agent Execution Addendum`. The remaining 37 skills retain v0.4 status and should be audited in later batches rather than being declared production-grade merely because they are longer.
