---
name: ux-design
description: "AIPDK DEFINE skill. Design how a product works **and how it looks**: user flows, screen states, interaction, content and accessibility, plus a modern, restrained visual design that follows the product's agreed design direction and design system, proven by an approved prototype before code and by screenshots after code. Use when: **direction mode:** a product with a user interface has no agreed visual direction (`DESIGN-DIRECTION.md`), or the owner dislikes how the product looks."
---

## Claude Layer Runtime
AIPDK v0.15.0. **First skill of the session: read `05_RULES/COMMON-PROTOCOL.md` once** — sections saying "Common protocol §N applies" depend on it. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs` in an installed project; in plugin mode the session-start message gives the runtime folder and the exact CLI path (`<plugin>/runtime/09_TOOLS/aipdk.mjs`); when that message is missing (some hosts do not run plugin hooks), the runtime is the `installPath` of `aipdk@aipdk-kit` in `~/.claude/plugins/installed_plugins.json` plus `/runtime`, never the `plugins/marketplaces/` clone.

# Skill: ux-design

**Family:** DEFINE  
**Status:** Agent-Executable v0.9.0 (field-tested once: whole-app redesign)  
**Source of truth:** `02_SKILLS/DEFINE/ux-design/SKILL.md`

## 1. Purpose
Design how a product works **and how it looks**: user flows, screen states, interaction, content and accessibility, plus a modern, restrained visual design that follows the product's agreed design direction and design system, proven by an approved prototype before code and by screenshots after code.

## 2. When to Use
- **direction mode:** a product with a user interface has no agreed visual direction (`DESIGN-DIRECTION.md`), or the owner dislikes how the product looks.
- **system mode:** the design system lacks tokens or components that screens keep reinventing, or two apps should share a look.
- **change mode:** a change adds or alters a user-facing flow, screen, form, message or visual style.

## 3. When NOT to Use
- Backend, data or infrastructure changes with no user-visible effect.
- Brand identity creation (logo, naming, illustration style): record the need and ask the owner for a designer or references.
- The problem is not framed yet: `discovery` first.

## 4. Required Inputs
Requirements or change deltas; users and context (device mix, language, reading direction, accessibility needs); the project's `DESIGN-DIRECTION.md` and design system (tokens, components) if they exist; the current screens (code, running app or screenshots).

## 5. Missing-Input Protocol
Common protocol §1 applies, plus:

No design direction is MATERIAL for direction mode and for any change that restyles screens; for a change that only adds a state or a field, proceed with the existing look and the default standard (`references/visual-minimal.md`). Unknown primary device or reading direction is MATERIAL.

## 6. Preconditions
Common protocol §2 applies, plus:

- Look at the current screens before designing: run the app or take screenshots at phone and desktop width (`references/visual-review.md` §1).
- Read `DESIGN-DIRECTION.md` and the design system tokens; list which components already exist.

## 7. Roles / Persona
Common protocol §3 applies, plus:

- **Primary:** UX Designer
- **Reviewer:** Business Analyst (every requirement is reachable in a flow); QA Engineer (every state is testable); Security Reviewer when a screen shows personal data to a new audience; Owner approves the design direction and every prototype.

## 8. Tools / Capabilities
Common protocol §4 applies, plus:

A running app or dev server; a browser automation tool (Playwright or the host's browser) for screenshots; single-file HTML prototypes, or the host's artifact / design canvas when available. Never claim a usability or visual check that was not performed.

## 9. Step-by-Step Execution Protocol
Choose the mode first; a change may need direction or system mode before it can be designed.

**Design brief (before designing, in direction and change modes):** ask the owner the questions from `references/design-brief.md` that the repository, `DESIGN-DIRECTION.md`, the proposal and earlier decisions do not answer: at most 7 per round, grouped, each with 2–4 options and a recommended default, in the owner's language. Record the answers in the UX spec's "Design brief" section; an unanswered question becomes a labelled ASSUMPTION. Skip it only for a change that adds a single field or state, and say so.

**Direction mode** (once per product; details: `references/design-direction.md`)
1. Ask the owner for 2–3 products whose look they like and 1–2 they dislike; screenshot or describe each.
2. Translate taste into measurable decisions: density, color restraint, type scale, radius, borders versus shadows, icon style, motion.
3. Write `DESIGN-DIRECTION.md` (`04_TEMPLATES/DESIGN-DIRECTION.md`) and one sample screen prototype in that direction; QUALITY gate: owner approval. Without a direction, `references/visual-minimal.md` is the default.

**System mode** (details: `references/design-system.md`)
4. Put every visual decision in tokens (spacing, type, color, radius, border, elevation, motion durations and easings per `references/motion.md` §8); inventory the core components with all their states; add a component to the shared design system when a second screen or app needs it. Output: `DESIGN-SYSTEM.md` (`04_TEMPLATES/DESIGN-SYSTEM.md`) plus the token and component code.

**Change mode** (every UI change)
5. **Tasks and flows:** top tasks per actor; happy path, alternatives and failures (invalid input, no permission, network failure, timeout).
6. **States:** for every screen: empty, loading, partial, success, error, permission-denied, offline/stale, plus long content and many items.
7. **Interaction and content:** controls, validation timing, confirmation or undo for destructive actions, focus movement; how each interaction moves and answers touch, from `references/motion.md` (every animation has a job, durations and easing from motion tokens, press feedback at once, optimistic update or undo where safe, skeletons for loading); final microcopy for every error and empty state in the product's language; RTL rules and mixed-direction text.
8. **Visual design:** compose from the design system and direction; apply `references/visual-minimal.md` (spacing and type scales, one accent, borders over shadows, flat surfaces, one icon set, mobile and desktop layouts, dark mode designed rather than inverted).
9. **Prototype before code:** for any change that alters layout or visual style, build a clickable single-file prototype (or a design-canvas mockup) at phone and desktop width, in the product's language and direction, with the key states; link it in the UX spec. QUALITY gate: owner approval of the prototype. A change that only adds a field or state may skip the prototype and state why.
10. **Accessibility:** WCAG 2.2 AA as testable checks: contrast, keyboard path, visible focus, labels, touch target at least 44px, not colour alone, reduced motion.
11. **Visual review after code:** screenshots at 390px, 1280px and 1440px (desktop widths only when the product is used on desktop), light and dark, of every changed screen and state, plus a short recording or frame sequence of every changed interaction on a phone viewport, also with reduced motion on (`references/motion.md` §9); check against `references/visual-review.md` and fix defects before `verifying`; record in Evidence. For a large visual change, show the screenshots to the owner (QUALITY).
12. **Traceability:** each flow step and state maps to a requirement id and becomes a scenario in the delta.

## 10. Decision Rules
Common protocol §5 applies, plus:

- Reuse before invention: a new component needs a reason the existing ones cannot serve.
- The owner's direction wins over the default standard; the default wins over the agent's taste.
- Hierarchy comes from type, spacing and alignment before color, borders or boxes.
- One primary action per view; destructive actions get confirmation or undo (undo when frequent).
- When two designs are equally valid, prefer fewer states, fewer steps and fewer visual devices.

## 11. Evidence & Assumption Rules
Common protocol §6 applies, plus:

- Usability claims without a test are ASSUMPTION; visual claims without screenshots are ASSUMPTION.

## 12. Output Contract
Common protocol §7 applies, plus:

- Direction mode: `DESIGN-DIRECTION.md` + approved sample prototype.
- System mode: `DESIGN-SYSTEM.md` + tokens and components in code.
- Change mode: `UX-SPEC.md` (`04_TEMPLATES/UX-SPEC.md`; the lite form for small changes), the approved prototype link, and the post-code screenshot review in `tasks.md` → Evidence.

## 13. Quality Checklist
Common protocol §8 applies, plus:

- [ ] The design brief was asked (or its skip justified) and its answers are recorded.
- [ ] Every requirement in scope is reachable in a flow; every screen lists its states.
- [ ] Every error and empty state has final microcopy.
- [ ] Every value in the design comes from a token; no one-off colors, sizes or radii.
- [ ] The prototype was approved before code, or its omission is justified.
- [ ] The visual review ran on every changed screen in both widths and both themes.
- [ ] Accessibility criteria are testable checks.

## 14. Quality / Fatal Gates
Common protocol §9 applies, plus:

QUALITY: owner approval of the design direction, of each prototype, and of screenshots for large visual changes. FATAL: a screen that exposes personal data to a new audience, or removes confirmation from an irreversible action.

## 15. Failure & Escalation Rules
Common protocol §10 applies.

## 16. Dependencies
Common protocol §11 applies, plus:

Upstream: `requirements` or `backlog`; inside a change, `change-proposal` (after its clarify step). References: `references/design-brief.md`, `references/visual-minimal.md`, `references/motion.md`, `references/design-direction.md`, `references/design-system.md`, `references/visual-review.md`. Templates: `UX-SPEC.md`, `DESIGN-DIRECTION.md`, `DESIGN-SYSTEM.md`.

## 17. Next-Skill Routing
Common protocol §11 applies, plus:

`implementation-planning` (UI tasks, state tests, visual-review task); `change-proposal` when a flow exposes an undecided rule; `testing` for accessibility and state coverage.

## 18. Minimal Execution Example
See §19 Worked Example.

## 19. Field Audit Addendum — v0.9.0
Exercised on one whole-app redesign of a production couple app (list filters, mobile bottom bar and desktop sidebar, 40 files). The owner approved a design-canvas mockup before code; screenshots at 390px and 1440px in both themes found and fixed three defects (misaligned meta columns, a separator that read as the Persian digit zero, truncated side text).

### State Inventory Rubric (per screen)
| State | Must define |
|---|---|
| empty | what the user sees first time + the one action to take |
| loading | skeleton or indicator; what stays interactive |
| partial | some data missing or still arriving |
| success | the normal view, including long text and many items |
| error | message + recovery action; retained user input |
| permission-denied | what is hidden versus explained; no data leak |
| offline / stale | whether cached data is shown and how staleness is signalled |

### Exit Criteria
READY for planning when flows, states, microcopy and accessibility checks are complete and the prototype is approved (or its omission justified). DONE when the post-code visual review found no open defect.

### Anti-patterns
- Designing only the happy path; "Something went wrong" as the universal error.
- The AI-default looks listed in `references/visual-minimal.md` §6 (cream and terracotta, gradient heroes, cards inside cards, emoji icons, a shadow on everything).
- A full UX spec for a one-field change; no prototype for a redesign.
- Designing before asking the owner what the screen is for and what bothers them today.
- Claiming "it looks good" without screenshots.

### Worked Example
Owner: "categories feel like separate pages and the app wastes space." Clarify: scope is the whole app; projects stay a separate section. Change mode: flows for capture, filter, row actions and done items; states per list including "empty filter" with its own line of copy. Visual: filter chips on phone, a sidebar with nested filters on desktop, borderless rows with actions on hover or tap, one accent, stroke icons instead of emoji. Prototype at phone and desktop width approved by the owner; after code, screenshots in both themes found three defects, fixed before release.
