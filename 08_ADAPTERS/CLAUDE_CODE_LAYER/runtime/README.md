# AI Product Delivery Kit v0.6.0

**فارسی:** [راهنمای استفاده](GUIDE.fa.md) · [راهنمای نصب](INSTALL.fa.md)
Reusable operating kit for building software and AI/RAG products with coding agents (Claude Code and Codex): executable skills, dependency-aware workflows, human gates for risk, and — since v0.6.0 — an on-disk spec/change layer so every piece of work has a place, a state and a verified behavior baseline.

## Architecture
- `00_CORE`: orchestration, project context, decisions, handoff.
- `01_PERSONAS`: stable role definitions referenced by skills.
- `02_SKILLS`: modular executable protocols — the single source of truth. Families: PRODUCT, ENGINEERING, SPEC, RAG, DELIVERY.
- `03_WORKFLOWS`: dependency-aware end-to-end flows.
- `04_TEMPLATES`: reusable artifacts, including `change/` (work-unit files) and `SPEC.md`.
- `05_RULES`: cross-cutting rules and contracts (`SPEC-CHANGE-CONTRACT.md`, `RAG-CROSS-SKILL-CONTRACT.md`).
- `06_PLUGINS-TOOLS`: adapters and usage boundaries.
- `07_MEMORY-KNOWLEDGE`: reusable decisions, patterns and lessons.
- `08_ADAPTERS`: runtime layers. `CLAUDE_CODE_LAYER/` is **generated** by `09_TOOLS/build.mjs`; `CLAUDE_CODE/` is the frozen v0.4.2 baseline.
- `09_TOOLS`: `aipdk.mjs` (spec/change CLI for projects), `build.mjs`, `install.mjs`, `validate.mjs`, packaging.
- `PROJECTS`: project template (`CONTEXT.md`, `DECISIONS.md`, `HANDOFF.md`, `delivery/`); do not copy product facts into skills.

## How work flows
1. Invoke **`deliver`** (`/deliver` in Claude Code, `$deliver` in Codex) with a request or "continue".
2. It finds or creates a **change** — `delivery/changes/<id>/` with `STATUS.md`, `proposal.md`, spec deltas, `clarifications.md`, `gates.md`, then `tasks.md` + `context.md`.
3. It advances one stage at a time — proposed → clarified → *owner approval* → planned → implementing → verifying → shipped → archived — routing to the right skill and stopping at every FATAL/QUALITY gate.
4. On archive, the deltas are merged into `delivery/specs/`, which always describes shipped behavior.

Existing codebase? Use `change-to-production`; `spec-baseline` captures a capability's current behavior only when a change first touches it. New product? `idea-to-product` still runs discovery → PRD → architecture, and each increment then runs as a change.

## Personas
Each skill runs with one **primary** persona and, when triggered, **reviewer** personas. The persona sets the perspective; the skill sets the method. Definitions: `01_PERSONAS/`.

| Persona | Mission | Primary in | Reviewer in |
|---|---|---|---|
| Product Manager | problem, value and scope decisions | product-discovery, problem-framing, prd-generation, backlog-prioritization, product-metrics, change-proposal, release-management (go/no-go), project-bootstrap (new product), decision-management (scope) | requirement-analysis |
| Business Analyst | precise requirements, rules, exceptions, acceptance criteria | requirement-analysis, user-story-generation, clarify, spec-baseline, documentation (behavior) | problem-framing, change-proposal, change-archive |
| Solution Architect | boundaries, integrations, NFRs, architectural decisions | architecture-design, api-design (new contract), database-design (new model), decision-management (technical), project-bootstrap (existing codebase), documentation (architecture) | requirement-analysis, backlog-prioritization, change-proposal |
| Software Engineer | maintainable implementation from approved design | coding, code-review (independent), implementation-planning, deployment, change-archive, api-design (existing contract), database-design (schema change), documentation (runbooks), release-management (evidence) | architecture-design, user-story-generation, product-metrics, spec-baseline |
| QA Engineer | risk-based verification and release evidence | testing | user-story-generation, api-design, release-management, clarify, spec-baseline |
| Security Reviewer | threats, data exposure, access, secrets, controls | security-review | whenever security, personal or production data is involved: coding, architecture-design, api-design, database-design, deployment, decision-management, requirement-analysis, problem-framing, product-metrics, backlog-prioritization, release-management, change-proposal, clarify |
| UX Designer | usable flows, states and interaction patterns | — | problem-framing (UX problems), user-story-generation (UI-heavy flows) |
| AI Engineer | retrieval/LLM pipelines, evaluation, observability | rag-architecture and the RAG family (19 skills, with specialised role titles per step) | architecture-design (AI/RAG parts), product-metrics |
| Owner (human) | final decision-maker | approves every change proposal, every FATAL gate, every production-data step | project-bootstrap, deployment, lessons-learned |

`deliver` has no persona of its own; each skill it routes to activates its own.

## Execution contract
1. Start with `00_CORE/ORCHESTRATOR.md` (or simply `deliver`).
2. Persist work state in the change's `STATUS.md`; validate with `aipdk validate`.
3. Load project context, classify intent, select workflow and skills.
4. Activate referenced personas and only the tools required by the skill.
5. Produce declared artifacts and evaluate the quality gate.
6. Stop at human gates; never silently approve scope, architecture, security or release decisions.
7. Record material decisions in `DECISIONS.md` and finish sessions with `HANDOFF.md`.

## The `aipdk` CLI (projects)
```bash
node <kit>/09_TOOLS/aipdk.mjs init                                   # create delivery/
node <kit>/09_TOOLS/aipdk.mjs new add-2fa --capability auth          # scaffold a change
node <kit>/09_TOOLS/aipdk.mjs list                                   # active changes, stage, task progress
node <kit>/09_TOOLS/aipdk.mjs validate --all                         # contract + traceability checks
node <kit>/09_TOOLS/aipdk.mjs archive add-2fa [--apply]              # merge deltas into specs
```
In an installed Claude Code project, `<kit>` is `.claude/aipdk`. Zero dependencies; Node.js 18+.

## Easy installation
You need Git, Node.js 18+, and the selected application installed and signed in.

### Claude Code — Windows
```powershell
git clone https://github.com/msmaheri-Biz-Dev/ai-product-delivery-kit.git
cd ai-product-delivery-kit
.\08_ADAPTERS\CLAUDE_CODE_LAYER\scripts\install-claude-layer.ps1 -TargetProject "C:\Projects\MyApp"
cd "C:\Projects\MyApp"
claude
```
Inside Claude Code, run `/deliver`. To update an existing installation, run the installer again with `-Force`.

### Claude Code — Linux, macOS, or WSL
```bash
git clone https://github.com/msmaheri-Biz-Dev/ai-product-delivery-kit.git
cd ai-product-delivery-kit
chmod +x 08_ADAPTERS/CLAUDE_CODE_LAYER/scripts/install-claude-layer.sh
./08_ADAPTERS/CLAUDE_CODE_LAYER/scripts/install-claude-layer.sh /path/to/my-project
```
Use `--force` as the second argument only when intentionally updating an existing installation.

### Codex — Windows
```powershell
git clone https://github.com/msmaheri-Biz-Dev/ai-product-delivery-kit.git
cd ai-product-delivery-kit
.\09_TOOLS\install-codex-layer.ps1
```
Installs under `CODEX_HOME` (default `%USERPROFILE%\.codex`). Restart Codex and invoke `$deliver`. Update with `git pull` then `-Force`; use `-TargetCodexHome "D:\CodexData"` for a non-default home. On other platforms: `node 09_TOOLS/install.mjs codex [--home <dir>] [--force]`.

The installers never claim that external MCP servers, connectors, credentials, or deployment environments are available. Configure those separately when a selected skill requires them.

## Maintaining the Kit
```bash
node 09_TOOLS/build.mjs          # regenerate the Claude layer after editing 02_SKILLS or core folders
node 09_TOOLS/validate.mjs       # all release checks (sections, SKILL-MAP, RAG, CLI tests, frozen baseline, layer drift)
```
`09_TOOLS/validate.ps1` and `09_TOOLS/package.ps1` wrap these on Windows.

## v0.6.0 — Spec & Change Layer
- New SPEC family: `spec-baseline`, `clarify`, `change-proposal`, `change-archive`; new `deliver` entrypoint (DELIVERY).
- `05_RULES/SPEC-CHANGE-CONTRACT.md`: requirement/delta syntax, change folder layout, stage machine with exit conditions, gate states (`open | planned | resolved | accepted`).
- `09_TOOLS/aipdk.mjs` with tests: scaffold, list, validate (structure, traceability, stage rules), deterministic delta merge on archive.
- New `change-to-production` workflow; `feature-to-production`, `bug-to-fix`, `idea-to-product(-fast)` now execute code work as changes. Change-unit addenda in `implementation-planning`, `coding`, `testing`.
- Every template is specific: PRD, GATES-LITE, TEST-PLAN, RELEASE-NOTES, ADR, API-SPEC, PRODUCT-BRIEF, RAG-EVAL; new change templates.
- One generator (`build.mjs`) and one installer (`install.mjs`) for Claude Code and Codex; skill descriptions derived from Purpose / When to Use; no hard-coded skill counts. `CLAUDE_CODE_V050/` renamed `CLAUDE_CODE_LAYER/`.
- **Delivery completion audit:** the 13 remaining skills deep-audited (personas, rubrics, schemas, exit criteria, anti-patterns, worked examples) — 41/46 skills now Agent-Executable after audit; see `DELIVERY-COMPLETION-AUDIT-v0.6.0.md`. ADR, API-SPEC, PRODUCT-BRIEF and RAG-EVAL templates rewritten.
- Fixed: the 18 RAG skills audited in v0.5.0 still carried a v0.4 status label.
- Fixed: the frozen-adapter hash check failed on every Git checkout (line-ending conversion); it now hashes LF-normalized content and reproduces the recorded v0.4.2 tree hash.

## v0.4 — Executable Skills
v0.4 upgrades the Skill Library from catalog-level definitions to executable protocols. A skill is considered complete only when another agent can execute it without inventing the method.

Each completed `SKILL.md` now defines: use/non-use conditions, inputs and missing-input protocol, preconditions, step-by-step domain method, decision rules, evidence/assumption rules, output contract, quality checklist, Fatal/Quality gates, failure/escalation behavior, dependencies, routing, and a minimal execution example.

Claude Code adapter development remains frozen for this phase. `02_SKILLS` is the operational source of truth.


## v0.4.1 — Foundational Skill Audit
Four foundational skills received a deep quality audit and agent-execution addenda:
`product-discovery`, `prd-generation`, `architecture-design`, and `rag-architecture`.

Important: v0.4.1 does **not** claim that all 41 skills are production-grade. The remaining 37 are executable-contract skills and must pass the same audit standard in later batches.


## v0.4.2 — Software Delivery Core Audit
Six additional delivery skills passed deep audit: `requirement-analysis`, `implementation-planning`, `coding`, `code-review`, `testing`, `security-review`.

## v0.5.0 — Complete RAG Family Deep Audit

The complete 19-skill RAG family is now Agent-Executable after deep audit. `rag-architecture` retains its previously audited content and was consistency-checked only. The remaining 18 skills add named primary/reviewer personas, domain execution loops, mandatory schemas, metric thresholds, explicit stop/pass decisions, failure handling, worked examples, Fatal/Quality gates, and deterministic routing.

All RAG artifacts conform to `05_RULES/RAG-CROSS-SKILL-CONTRACT.md`, including stable source/document/chunk IDs, corpus/index/config/evaluation versions, provenance and locators, access/license metadata, and immutable artifact handoffs. Claude Code adapter content remains frozen and byte-identical to v0.4.2.

## Claude Layer v0.5.0

`08_ADAPTERS/CLAUDE_CODE_V050/` (renamed `CLAUDE_CODE_LAYER/` in v0.6.0) was the new distributable Claude Code layer. It installs all 41 canonical skills with Claude-compatible frontmatter, vendors runtime support under `.claude/aipdk/`, and makes all 19 RAG wrappers Cross-Skill-Contract-aware. The legacy `08_ADAPTERS/CLAUDE_CODE/` baseline remains byte-identical to v0.4.2 for rollback and comparison.
