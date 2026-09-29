---
name: metadata-design
description: "AIPDK RAG skill. Define metadata that supports provenance, filtering, authorization, lifecycle, retrieval quality, and evaluation without leaking sensitive information. Use when: Before indexing and whenever new source/domain/access dimensions appear."
---

## Claude Layer Runtime
AIPDK v0.6.0. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs`.

# Skill: metadata-design

**Family:** RAG  
**Status:** Agent-Executable v0.5.0 (deep audit: RAG family)  
**Source of truth:** `02_SKILLS/RAG/metadata-design/SKILL.md`

## 1. Purpose
Define metadata that supports provenance, filtering, authorization, lifecycle, retrieval quality, and evaluation without leaking sensitive information.

## 2. When to Use
Before indexing and whenever new source/domain/access dimensions appear.

## 3. When NOT to Use
Do not add metadata fields with no retrieval/governance purpose.

## 4. Required Inputs
Source manifest, document structure, access model, query/filter needs, citation requirements.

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
1. Define stable identifiers: source_id, document_id, chunk_id, parent_id/version.
2. Define provenance fields: title, author/publisher, edition/date, page/section/locator, ingestion/processing version.
3. Define retrieval fields: domain, document type, language, topics/tags only when generated reliably.
4. Define governance fields: license status, sensitivity, tenant/user scope, retention, allowed uses.
5. Define temporal fields for freshness/effective dates where answers depend on time.
6. Specify field type, cardinality, source of truth, required/optional, generation method, and update semantics.
7. Separate filterable authoritative metadata from LLM-inferred enrichment; label inferred fields with confidence.
8. Test metadata filters against representative queries and access-control cases.

## 10. Decision Rules
Authorization metadata must be authoritative, never inferred by an LLM.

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
METADATA-SCHEMA.md + examples + validation rules.

Every output must also include, when applicable:
- status/version;
- inputs/evidence used;
- assumptions and unresolved questions;
- decisions/gate status;
- risks;
- recommended next skill.

## 13. Quality Checklist
Every field has purpose/source/type; access/provenance mandatory; inferred vs authoritative separated; filters tested.

Before completion, verify:
- [ ] Required inputs were used or missing inputs were explicitly handled.
- [ ] Output is traceable to evidence and approved decisions.
- [ ] No unresolved contradiction is hidden.
- [ ] Fatal/Quality Gate classification is respected.
- [ ] Next action is unambiguous.

## 14. Quality / Fatal Gates
FATAL for access-control/privacy metadata design errors; QUALITY for retrieval enrichment.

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
indexing; semantic/hybrid retrieval.

Do not invoke optional complexity automatically. Route to the smallest next skill that resolves the demonstrated need.

## 18. Minimal Execution Example
**Input:** a valid project request plus its authoritative upstream artifacts.  
**Execution:** follow Sections 5–15 in order; do not skip gates.  
**Result:** produce the declared artifact, quality-check it, record decisions, then route using Section 17.

## 19. Deep Audit Addendum — v0.5.0
- **Personas:** primary `data modeler`; reviewer `search governance lead`.
- **Mandatory schema:** input `CHUNK-SET + source/document manifests + ACL policy`; output `METADATA-SCHEMA-AND-RECORDS` envelope with typed dictionary, required/filterable fields, enums, inheritance rules, schema version, and records containing all stable IDs, versions, locators, license, classification, tenant, retention, and PII.
- **Execution loop:** derive query/filter/audit needs → type fields → define inheritance/default prohibition → materialize records → validate → adversarial ACL-filter tests → publish schema. Stop if metadata can broaden access or provenance cannot render; pass at 100% mandatory completeness.
- **Metrics:** required-field completeness **100%**; ACL/filter tests **100%**; invalid enum/null rate; schema-drift rate.
- **Failure modes:** free-text ACL → typed enum/policy ID; schema drift → new config version; sensitive facet leak → non-display/filter-only; missing tenant → reject.
- **Example:** every chunk gets `classification=internal`, tenant, permitted uses, corpus version, and page/section locator.
- **Gates:** `F-META-01` ACL/license/lineage missing; `F-META-02` filter broadens access; `Q-META-01` registry approval; `Q-META-02` contract tests pass.
- **Route:** pass → `embedding-selection`; source/access defect → responsible upstream skill.
