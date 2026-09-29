---
name: document-ingestion
description: "AIPDK RAG skill. Admit source material into the knowledge pipeline with provenance, rights, integrity, version, and access metadata. Use when: Whenever adding/updating knowledge sources."
---

## Claude Layer Runtime
AIPDK v0.6.0. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs`.

# Skill: document-ingestion

**Family:** RAG  
**Status:** Agent-Executable v0.5.0 (deep audit: RAG family)  
**Source of truth:** `02_SKILLS/RAG/document-ingestion/SKILL.md`

## 1. Purpose
Admit source material into the knowledge pipeline with provenance, rights, integrity, version, and access metadata.

## 2. When to Use
Whenever adding/updating knowledge sources.

## 3. When NOT to Use
Do not ingest merely because a file is technically accessible.

## 4. Required Inputs
Source files/URLs/connectors, source owner, license/permission status, access classification, update policy.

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
1. Create source manifest with stable source_id, title, creator/publisher, edition/version/date, acquisition path, checksum where possible.
2. Validate licensing/copyright/permission for intended ingestion and downstream use. Mark unresolved status explicitly.
3. Classify sensitivity/access/tenant scope and prohibited downstream uses.
4. Detect duplicates/versions and choose canonical source relationship.
5. Extract content using the least-lossy method; preserve page/section/locator information. Use OCR only when necessary and record OCR uncertainty.
6. Validate extraction completeness on sampled beginning/middle/end and structured elements.
7. Store raw immutable source plus processed derivative linkage where policy permits.
8. Emit ingestion status: accepted/quarantined/rejected with reason.

## 10. Decision Rules
Unresolved licensing is quarantine, not acceptance. Access permissions propagate downstream.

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
SOURCE-MANIFEST + raw/derived source records + ingestion report.

Every output must also include, when applicable:
- status/version;
- inputs/evidence used;
- assumptions and unresolved questions;
- decisions/gate status;
- risks;
- recommended next skill.

## 13. Quality Checklist
Provenance/version/access/license recorded; extraction sampled; duplicates handled; locators preserved.

Before completion, verify:
- [ ] Required inputs were used or missing inputs were explicitly handled.
- [ ] Output is traceable to evidence and approved decisions.
- [ ] No unresolved contradiction is hidden.
- [ ] Fatal/Quality Gate classification is respected.
- [ ] Next action is unambiguous.

## 14. Quality / Fatal Gates
FATAL: unresolved licensing/copyright, prohibited sensitive-data use, or unauthorized access.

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
document-processing.

Do not invoke optional complexity automatically. Route to the smallest next skill that resolves the demonstrated need.

## 18. Minimal Execution Example
**Input:** a valid project request plus its authoritative upstream artifacts.  
**Execution:** follow Sections 5–15 in order; do not skip gates.  
**Result:** produce the declared artifact, quality-check it, record decisions, then route using Section 17.

## 19. Deep Audit Addendum — v0.5.0
- **Personas:** primary `ingestion engineer`; reviewer `data steward / rights owner`.
- **Mandatory schema:** input `{source_uri, owner, license, classification, permitted_uses, update_policy}`; output `SOURCE-MANIFEST` in the Cross-Skill envelope with `source_id`, raw checksum, immutable locator, acquisition time, and `accepted|quarantined|rejected`.
- **Execution loop:** discover → authorize → fetch idempotently → hash/deduplicate → preserve raw source → sample integrity → emit manifest. Stop on unsafe payload, checksum drift, denied use, or unknown rights. Pass only when identity, ownership, license, access, and locator are resolved.
- **Metrics:** authorized-source rate; checksum match **100%**; duplicate rate; quarantine rate; sampled extraction coverage.
- **Failure modes:** partial fetch → retry/quarantine; mutable URI → snapshot/version; unknown license → human rights review; duplicate → canonical relationship.
- **Example:** ingest `policy.pdf`, issue `src_policy_<hash>`, preserve URI/license/checksum, and route the accepted manifest.
- **Gates:** `F-ING-01` rights/access unresolved; `F-ING-02` integrity mismatch; `Q-ING-01` locator and owner complete; `Q-ING-02` sampling accepted.
- **Route:** pass → `document-processing`; fail → `human-review` or retry ingestion.
