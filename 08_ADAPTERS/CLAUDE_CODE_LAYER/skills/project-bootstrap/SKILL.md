---
name: project-bootstrap
description: "AIPDK INITIATE skill. Initialize a project so subsequent skills operate from one explicit context, decision log, ownership model, and workflow. Use when: At the start of a project or when adopting the Kit into an existing project."
---

## Claude Layer Runtime
AIPDK v0.13.5. **First skill of the session: read `05_RULES/COMMON-PROTOCOL.md` once** — sections saying "Common protocol §N applies" depend on it. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs` in an installed project; in plugin mode the session-start message gives the runtime folder and the exact CLI path (`<plugin>/runtime/09_TOOLS/aipdk.mjs`); when that message is missing (some hosts do not run plugin hooks), the runtime is the `installPath` of `aipdk@aipdk-kit` in `~/.claude/plugins/installed_plugins.json` plus `/runtime`, never the `plugins/marketplaces/` clone.

# Skill: project-bootstrap

**Family:** INITIATE  
**Status:** Agent-Executable v0.6.0 (deep audit: delivery completion)  
**Source of truth:** `02_SKILLS/INITIATE/project-bootstrap/SKILL.md`

## 1. Purpose
Initialize a project so subsequent skills operate from one explicit context, decision log, ownership model, and workflow.

## 2. When to Use
At the start of a project or when adopting the Kit into an existing project.

## 3. When NOT to Use
Do not fabricate missing project facts just to complete the template.

## 4. Required Inputs
Project idea/charter, owner, goals, known constraints, repositories/docs, current stage.

## 5. Missing-Input Protocol
Common protocol §1 applies.

## 6. Preconditions
Common protocol §2 applies.

## 7. Roles / Persona
Common protocol §3 applies.

## 8. Tools / Capabilities
Common protocol §4 applies.

## 9. Step-by-Step Execution Protocol
1. Create project folder from PROJECTS/_template and assign stable project name/identifier.
2. Populate CONTEXT.md: problem/goal, users, scope status, constraints, systems, data sensitivity, current stage, source links.
3. Initialize DECISIONS.md and HANDOFF.md; preserve existing decisions from README/docs if adopting an existing project.
4. Inventory authoritative sources and tools; mark inaccessible or unverified sources.
5. Select workflow manually when required (especially idea-to-product-fast); otherwise route by explicit current goal.
6. Create initial task tracking for workflow steps and identify first human/Fatal Gate.
7. Record unknowns that block safe execution and ask only necessary questions.

## 10. Decision Rules
Common protocol §5 applies, plus:

Context is authoritative only for explicitly recorded facts/decisions; stale or conflicting sources must be surfaced.

## 11. Evidence & Assumption Rules
Common protocol §6 applies.

## 12. Output Contract
Common protocol §7 applies, plus:

Initialized project context, decisions, handoff, workflow selection, task plan.

## 13. Quality Checklist
Common protocol §8 applies, plus:

Owner/current stage clear; sources identified; constraints/data sensitivity captured; no fabricated facts.

## 14. Quality / Fatal Gates
Common protocol §9 applies, plus:

FATAL when fast-track eligibility or data/legal/safety boundary requires explicit confirmation; QUALITY for normal workflow choice.

## 15. Failure & Escalation Rules
Common protocol §10 applies.

## 16. Dependencies
Common protocol §11 applies.

## 17. Next-Skill Routing
Common protocol §11 applies, plus:

discovery/discovery/rag-architecture according to selected workflow.

## 18. Minimal Execution Example
See §19 Worked Example.

## 19. Agent Execution Addendum — Delivery Completion (v0.6.0)
### Primary / Reviewer Personas
- **Primary:** Product Manager (new product) or Solution Architect (adopting an existing codebase)
- **Reviewer:** Owner — bootstrap ends with their confirmation of context and workflow.

### Mode Selection
| Situation | Mode |
|---|---|
| No code, idea or brief only | **greenfield** — copy `PROJECTS/_template/`, run `aipdk init` |
| Existing repository, with or without docs | **adoption** — map, don't copy (below) |

### Adoption Loop (existing project)
1. **Inventory what already plays each Kit role** before creating anything:
   | Kit role | Look for | If found |
   |---|---|---|
   | CONTEXT | README, CLAUDE.md, AGENTS.md, architecture docs | reference it; create `CONTEXT.md` only for missing facts |
   | DECISIONS | `docs/adr/`, `decisions/`, DECISIONS.md | map **two** homes: architectural decisions → the ADR folder; one-line QUALITY decisions and FATAL acceptances → a light decision log (an existing decisions file, else `<delivery-root>/DECISIONS.md`). Never map both to ADRs |
   | HANDOFF | HANDOFF.md, STATUS, NOTES | keep it; Kit handoff lines go there |
   | Backlog / plan | ROADMAP.md, issues, TODO | keep it; changes link to its items |
   | Agent rules | CLAUDE.md, AGENTS.md, CONTRIBUTING | authoritative for git/deploy; Kit adds gates only |
2. **Decide delivery roots:** one per independently owned/deployed unit (monorepo: per app), recorded in CONTEXT → `## Delivery Root`. Run `aipdk init` in each; besides `specs/` and `changes/` it creates `LESSONS.md`, `KNOWLEDGE-REGISTER.md` and `DOCS-MAP.md` (contract §5b). Fill `DOCS-MAP.md` with the files found in step 1 (where architecture, data design, integrations, ADRs and the decision log already live); put facts learned during adoption into the register: with evidence → `aipdk known add`, without → `aipdk unknown add`.
3. **Recommend a knowledge graph** (common protocol §12; for a code-only graph, exclude `delivery/`, docs and generated HTML in `.graphifyignore`) when agents will work repeatedly in this codebase: `graphify <path>` per delivery root (or `--watch` to keep code in sync without LLM cost). State the one-time cost for document-heavy repositories and build only with the owner's agreement; record the decision.
4. **Do not baseline specs yet.** Specs are captured per capability when a change first touches it (`spec-baseline`).
5. Write a **mapping note** (≤ 20 lines) into the existing agent rules file or CONTEXT: where Kit artifacts live, which existing files play which role, first command (`/deliver`).
6. Record open unknowns that block safe work (production data locations, deploy ownership) and ask only for those.
7. **Security baseline.** Agree the OWASP ASVS level with the owner (L1 small internal tools; L2 anything with accounts, personal data or a public API; L3 highly sensitive data or money) and which scanners the project will run; record both in the project's agent rules.
8. **Design direction.** For a product with a user interface, run `ux-design` direction mode, or record that the owner chose the default standard (the `ux-design` visual-minimal reference). Link `DESIGN-DIRECTION.md` from the agent rules.
9. **Rule hooks (Claude Code).** Offer the owner the Kit hooks (`04_TEMPLATES/claude-hooks.json`): production database commands always ask, skipped git hooks and force-push are refused, the inbox is changed only through `aipdk inbox`, and a turn does not end while a changed delivery root fails `aipdk validate`. The owner enables them (`install.mjs claude <project> --force --hooks`, then restart); an agent cannot change its own permission settings.

### Mandatory Output Schema
```markdown
# Bootstrap: <project> (<greenfield | adoption>)

## 1. Role mapping        (Kit role → existing file or new file)

## 2. Delivery roots       (path → owned app/unit)

## 3. Agent rules that override Kit defaults

## 4. First workflow and first change candidate

## 5. Blocking unknowns / owner questions
Common protocol §1 applies.

## 6. Owner confirmation   (who, date)
Common protocol §2 applies, plus:

```

### Exit Criteria
READY when every Kit role maps to exactly one file, delivery roots exist and `aipdk validate --all` passes, the mapping note is in place, and the owner confirmed. Creating a second file for a role that an existing file already fills is a defect.

### Anti-patterns
- Copying the whole template into a mature repo and leaving empty duplicates beside the real HANDOFF/ROADMAP.
- Baselining every capability on day one.
- Letting Kit defaults override the project's deploy/confirmation rules.

### Worked Example
Adopting a pnpm monorepo with five apps, `HANDOFF.md`, `ROADMAP.md`, `CLAUDE.md` (worktree + ship rules) and `docs/adr/`. Mapping: CONTEXT → CLAUDE.md + ADR-001 (no new file); DECISIONS → `docs/adr/`; HANDOFF → existing HANDOFF.md; plan → ROADMAP.md; agent rules → CLAUDE.md (authoritative for git/deploy). Delivery roots: `apps/trip/delivery/`, `apps/coach/delivery/`, … (each app is its own worker and branch prefix). Mapping note: 12 lines appended to CLAUDE.md. First change candidate: the next ROADMAP item for the trip app. No specs baselined yet.
