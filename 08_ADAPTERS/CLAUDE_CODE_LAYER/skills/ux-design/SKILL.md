---
name: ux-design
description: "AIPDK DEFINE skill. Turn approved requirements or stories into user flows, a screen/state inventory, interaction and content rules, and accessibility criteria that are concrete enough to implement and test — before code fixes the experience by accident. Use when: A feature or change adds or alters a user-facing flow, screen, form or message."
---

## Claude Layer Runtime
AIPDK v0.7.0. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs`.

# Skill: ux-design

**Family:** DEFINE  
**Status:** Agent-Executable v0.6.0 (new; pending field audit)  
**Source of truth:** `02_SKILLS/DEFINE/ux-design/SKILL.md`

## 1. Purpose
Turn approved requirements or stories into user flows, a screen/state inventory, interaction and content rules, and accessibility criteria that are concrete enough to implement and test — before code fixes the experience by accident.

## 2. When to Use
- A feature or change adds or alters a user-facing flow, screen, form or message.
- A product needs its first UI structure after the PRD (`idea-to-product`).
- Users report confusion, errors or drop-off in an existing flow.

## 3. When NOT to Use
- Pure backend, data or infrastructure changes with no user-visible effect.
- Pixel-level visual design or branding (produce references for a designer instead of inventing a visual identity).
- When the problem is not yet framed — route to `discovery` first.

## 4. Required Inputs
Requirements or stories with acceptance criteria; target users and their context (device, language, reading direction, accessibility needs); the existing design system or UI conventions (tokens, components); existing screens if changing a flow.

## 5. Missing-Input Protocol
Before execution, classify missing information as:
- **BLOCKING:** execution would be unsafe, invalid, or would cross a Fatal Gate. Stop and ask the human owner.
- **MATERIAL:** it can change scope, architecture, evaluation, or output quality. Ask if it cannot be resolved from authoritative project evidence.
- **NON-BLOCKING:** proceed with an explicitly labeled assumption and record it in the output.

Never silently convert missing information into fact. Specific to this skill: unknown primary device or language/direction is MATERIAL; an unknown design system is NON-BLOCKING when existing screens can be inspected.

## 6. Preconditions
- Load the active project `CONTEXT.md`, applicable `DECISIONS.md`, and current `HANDOFF.md`.
- Create/update task tracking before executing the skill.
- Read upstream artifacts (requirements, stories, change proposal and deltas).
- Inspect the existing UI and design system in the repository before proposing new components.
- Check for unresolved Fatal Gates relevant to the work (e.g. exposing personal data on screen).

## 7. Roles / Persona
Primary: UX Designer. Reviewers: Business Analyst (every requirement is reachable in a flow), QA Engineer (every state is testable), Security Reviewer when screens show personal/sensitive data or change who can see what.

## 8. Tools / Capabilities
Repository read (existing components, tokens, routes); a running app or screenshots when available; text-based wireframes (ASCII or Mermaid) as the default output. Never claim usability evidence that was not gathered.

## 9. Step-by-Step Execution Protocol
1. **Users and tasks.** For each actor, list the top tasks this work serves, with context (device, frequency, language, reading direction).
2. **Flows.** For each task draw the happy path, then alternatives and failure paths (invalid input, no permission, network/dependency failure, timeout). Mark the entry points and the success state.
3. **Screen and state inventory.** For every screen, enumerate the states: empty, loading, partial, success, error, permission-denied, offline/stale. A screen without its states is not designed.
4. **Information architecture.** Where each screen lives in navigation, what is primary vs secondary, what persists across screens.
5. **Interaction and content.** Controls, validation timing, confirmation of destructive actions, undo, focus movement; microcopy for every error and empty state in the product's language; RTL/LTR mirroring rules and mixed-direction text (numbers, Latin names inside RTL).
6. **Accessibility.** Apply WCAG 2.2 AA as acceptance criteria: contrast, keyboard path, focus visibility, labels, target size, not relying on colour alone, reduced motion.
7. **Design-system reuse.** Map every element to an existing component/token; list genuinely new components with justification.
8. **Validation plan.** The riskiest usability assumptions and the cheapest test for each (5-user task test, hallway test, analytics event).
9. **Traceability.** Each flow step and state maps to a requirement id; each state becomes a WHEN/THEN scenario for the change delta.

## 10. Decision Rules
- Reuse before invention: a new component needs a reason the existing ones cannot serve.
- Destructive or irreversible actions always get confirmation or undo; choose undo when the action is frequent.
- Error messages say what happened and what the user can do next; never expose internal codes or other users' data.
- When two designs are equally valid, prefer the one with fewer states and fewer steps.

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
- Never fabricate test results, user research, metrics, approvals, citations, or tool execution. Usability claims without a test are ASSUMPTION.

## 12. Output Contract
`UX-SPEC.md` following `04_TEMPLATES/UX-SPEC.md`: tasks, flows, screen/state inventory, IA, interaction and content rules, accessibility criteria, component mapping, validation plan, traceability table. Inside a change, the states become scenarios in the delta and the spec is linked from `context.md`.

Every output must also include, when applicable:
- status/version;
- inputs/evidence used;
- assumptions and unresolved questions;
- decisions/gate status;
- risks;
- recommended next skill.

## 13. Quality Checklist
Before completion, verify:
- [ ] Every requirement in scope is reachable in a flow.
- [ ] Every screen lists all seven states or says why a state cannot occur.
- [ ] Every error and empty state has final microcopy.
- [ ] Accessibility criteria are written as testable checks.
- [ ] Every element maps to an existing component or a justified new one.
- [ ] Next action is unambiguous.

## 14. Quality / Fatal Gates
QUALITY: owner approval of flows and state inventory before implementation planning. FATAL: a screen that exposes personal/sensitive data to a new audience, or removes a confirmation from an irreversible action — Security Reviewer and Owner must resolve before approval.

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
Upstream: `requirements`, `backlog` or `requirements`; in a change, `change-proposal` / `change-proposal`. Template: `04_TEMPLATES/UX-SPEC.md`.

## 17. Next-Skill Routing
`implementation-planning` (UI tasks and state tests); `change-proposal` when a flow exposes an undecided rule; `testing` for accessibility and state coverage.

Do not invoke optional complexity automatically. Route to the smallest next skill that resolves the demonstrated need.

## 18. Minimal Execution Example
See §19 Worked Example.

## 19. Agent Execution Addendum — v0.6.0

### Primary / Reviewer Personas
- **Primary:** UX Designer
- **Reviewer:** Business Analyst (requirement coverage); QA Engineer (state testability); Security Reviewer when on-screen data exposure changes.

### State Inventory Rubric (per screen)
| State | Must define |
|---|---|
| empty | what the user sees first time + the one action to take |
| loading | skeleton or indicator; what stays interactive |
| partial | some data missing or still arriving |
| success | the normal view |
| error | message + recovery action; retained user input |
| permission-denied | what is hidden vs explained; no data leak |
| offline / stale | whether cached data is shown and how staleness is signalled |

### Mandatory Output Schema
See `04_TEMPLATES/UX-SPEC.md` (all sections; "n/a — reason" allowed, silence is not).

### Exit Criteria
READY when every in-scope requirement maps to a flow step, every screen has its state inventory, all error/empty microcopy is final, accessibility checks are testable, new components are justified, and every FATAL gate raised by the design is resolved or blocked.

### Anti-patterns
- Designing only the happy path.
- "Something went wrong" as the universal error.
- Inventing new components when the design system has one.
- Mirroring an LTR layout for RTL without handling numbers, icons with direction, and mixed-script text.
- Claiming "users will find this intuitive" without a test.

### Worked Example
Story: "Owner shares a trip with a read-only link." Flow: trip page → Share → dialog (expiry select, default 7 days) → Create → link shown with Copy → toast "Link copied". Alternatives: revoke existing link (confirmation, because it breaks links already sent); expired link opened by a guest → dedicated page "This link has expired — ask the trip owner for a new one". States for the share dialog: loading (button disabled, spinner), error (network — "Couldn't create the link. Check your connection and try again", input retained), permission-denied (non-owner never sees the Share button). RTL: the link itself is rendered LTR inside the RTL dialog. Accessibility: dialog traps focus, Escape closes, Copy button has an accessible name. Components: existing Dialog, Select, Button, Toast — no new component. Traceability: each state → one scenario in `specs/trips` delta.
