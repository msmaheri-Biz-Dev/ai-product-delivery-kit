# Docs Map
<!--
Where each kind of project knowledge lives — one home per fact (knowledge skill, document mode).
Paths are relative to the project folder. `project-bootstrap` replaces a default with the file the project already uses;
a skill that creates one of these files writes it at the path below and fixes this table if it differs.
-->

| What | Where in this project | Written by |
|---|---|---|
| System and technical architecture (C4 context and containers, components, deployment, quality scenarios) | `docs/ARCHITECTURE.md` | `architecture-design` |
| Architecture rules and their automated checks | `docs/ARCHITECTURE.md` §10 | `architecture-design` |
| Data model, databases, migrations, data classification | `docs/DATA-DESIGN.md` | `database-design` |
| Integrations and contracts between parts (APIs, events, external services) | `docs/API-SPEC.md` (or OpenAPI file) and `docs/ARCHITECTURE.md` §5–6 | `api-design`, `architecture-design` |
| Architectural decisions (hard to reverse, cross-app, technology, auth model) | `docs/adr/ADR-<NNN>-<title>.md` | `decision-management` |
| Small decisions, gate approvals, FATAL acceptances | `DECISIONS.md` | `decision-management`, `deliver` |
| Current behavior of each capability | `delivery/specs/<capability>/spec.md` | `spec-baseline`, `release` (archive) |
| Work in progress (one folder per change) | `delivery/changes/<id>/` | `deliver` |
| Product requirements | `docs/PRD.md` | `requirements` |
| Design direction and design system | `DESIGN-DIRECTION.md`, `docs/DESIGN-SYSTEM.md` | `ux-design` |
| Project rules for agents (git, deploy, security level, lessons promoted to rules) | `CLAUDE.md` / `AGENTS.md` | `project-bootstrap`, `knowledge` |
| What is known with evidence, and what is still unknown | `delivery/KNOWLEDGE-REGISTER.md` | every skill (`aipdk known` / `aipdk unknown`) |
| Lessons, mistakes not to repeat, improvement and feature ideas | `delivery/LESSONS.md` | `deliver`, `knowledge` |
| Session handoff | `HANDOFF.md` | `deliver` |
