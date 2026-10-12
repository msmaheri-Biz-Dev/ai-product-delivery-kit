---
name: discovery
description: "AIPDK DEFINE skill. Establish, with evidence, whether a problem is worth solving and frame it precisely enough that solutions can be judged against it — from a raw idea or request to a bounded, testable problem frame. Use when: A new product idea, opportunity or stakeholder request with unclear evidence."
---

## Claude Layer Runtime
AIPDK v0.12.13. **First skill of the session: read `05_RULES/COMMON-PROTOCOL.md` once** — sections saying "Common protocol §N applies" depend on it. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs` in an installed project; in plugin mode the session-start message gives the runtime folder and the exact CLI path (`<plugin>/runtime/09_TOOLS/aipdk.mjs`); when that message is missing (some hosts do not run plugin hooks), the runtime is the `installPath` of `aipdk@aipdk-kit` in `~/.claude/plugins/installed_plugins.json` plus `/runtime`, never the `plugins/marketplaces/` clone.

# Skill: discovery

**Family:** DEFINE  
**Status:** Agent-Executable v0.7.0 (consolidated from audited skills)  
**Source of truth:** `02_SKILLS/DEFINE/discovery/SKILL.md`

## 1. Purpose
Establish, with evidence, whether a problem is worth solving and frame it precisely enough that solutions can be judged against it — from a raw idea or request to a bounded, testable problem frame.

## 2. When to Use
- A new product idea, opportunity or stakeholder request with unclear evidence.
- A request that names a solution ("add X") before the problem is understood.
- Before `requirements` when the problem, users or outcomes are not yet explicit.

## 3. When NOT to Use
- The problem is already framed and approved — go to `requirements` or `change-proposal`.
- A defect with a clear expected behavior — use `bug-to-fix`.

## 4. Required Inputs
The idea or request; any evidence (user feedback, data, incidents, interviews); known constraints; stakeholder goals.

## 5. Missing-Input Protocol
Common protocol §1 applies.

## 6. Preconditions
Common protocol §2 applies.

## 7. Roles / Persona
Common protocol §3 applies, plus:

- **Primary:** Product Manager
- **Reviewer:** Business Analyst (testability of the frame); UX Designer when the problem is a user-experience failure; Security Reviewer or Domain Expert only when evidence touches privacy, safety or domain rules.

## 8. Tools / Capabilities
Common protocol §4 applies, plus:

Use only tools required to obtain authoritative evidence. Never claim research, interviews or data that were not actually gathered.

## 9. Step-by-Step Execution Protocol
Choose the depth first:

| Mode | When | Steps |
|---|---|---|
| **frame** | evidence exists; the request needs a clear problem boundary | 4–8 |
| **full** | new product or weak evidence | 1–8 |

1. **Decision context:** what decision will this discovery inform, by when? (details: `references/product-discovery.md`)
2. **Signals and evidence register:** collect problem signals; rate each with the evidence-confidence rubric; separate FACT / EVIDENCE / ASSUMPTION.
3. **Actors and jobs:** who has the problem, in what situation, with what current workaround.
4. **Problem statement:** one sentence, actor + unmet need + consequence, no solution noun. (details: `references/problem-framing.md`)
5. **Causes:** 5-whys to a controllable cause, each level FACT or HYPOTHESIS.
6. **Probes:** solution-swap, stranger test, non-goal test — iterate until all pass.
7. **Scope, non-goals, success and failure signals, constraints** (FATAL candidates marked).
8. **Assumption register** ranked by invalidation power × confidence; BLOCKING assumptions become validation work before `requirements`.

## 10. Decision Rules
Common protocol §5 applies, plus:

- A frame is ready only when someone outside the team could judge whether a solution solves it.
- Present materially different framings side by side; do not force consensus.
- Low-confidence, high-impact assumptions are validated before PRD work, not after.

## 11. Evidence & Assumption Rules
Common protocol §6 applies.

## 12. Output Contract
Common protocol §7 applies, plus:

`DISCOVERY.md` (full mode, schema in `references/product-discovery.md`) and/or a Problem Frame (schema in `references/problem-framing.md`), ending with READY / NOT READY and the next skill. `04_TEMPLATES/PRODUCT-BRIEF.md` for a stakeholder-facing summary.

## 13. Quality Checklist
Common protocol §8 applies, plus:

- [ ] Problem statement contains no solution.
- [ ] All three probes pass.
- [ ] Every claim has an evidence label.
- [ ] No BLOCKING assumption is open (or the verdict is NOT READY).

## 14. Quality / Fatal Gates
Common protocol §9 applies, plus:

QUALITY: owner approval of the problem frame and scope. FATAL: a constraint exposing legal, privacy, safety or data boundaries.

## 15. Failure & Escalation Rules
Common protocol §10 applies.

## 16. Dependencies
Common protocol §11 applies, plus:

Upstream: `project-bootstrap`. References: `references/product-discovery.md` (discovery loop, evidence-confidence rubric, DISCOVERY.md schema), `references/problem-framing.md` (framing loop, probes, assumption rubric, schema).

## 17. Next-Skill Routing
Common protocol §11 applies, plus:

READY → `requirements`. NOT READY → the validation work named in the assumption register, then back to step 8.

## 18. Minimal Execution Example
Request: "Add reminders to the trip app." Mode: frame. Statement rewritten without the solution: couples miss booking deadlines (3 of 5 recent trips), costing money. Causes: deadlines live in emails (FACT), no deadline field (FACT), nobody would enter them (HYPOTHESIS, BLOCKING). Probes pass. Verdict: NOT READY — validate with 3 couples before `requirements`.

## 19. Agent Execution Addendum — v0.7.0
Consolidates `product-discovery` (v0.4.1 audit) and `problem-framing` (v0.6.0 audit). Their full loops, rubrics, schemas, exit criteria, anti-patterns and worked examples are preserved in `references/`; load the one matching the current step.

### Exit Criteria
READY when the frame passes all probes, evidence is labelled, success/failure signals are observable, FATAL candidates are listed and no BLOCKING assumption is open.

### Anti-patterns
Solution in the problem statement; research claimed but not done; success defined as "shipped"; empty non-goals.
