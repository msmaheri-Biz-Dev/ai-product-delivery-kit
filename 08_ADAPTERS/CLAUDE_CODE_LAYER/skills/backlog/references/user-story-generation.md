# user-story-generation — method reference for `backlog`

> Former standalone skill (v0.6.0 status: Agent-Executable v0.6.0 (deep audit: delivery completion)). Kept verbatim except for boilerplate now stated once in `backlog/SKILL.md`. Load this file only when `backlog` routes to this step. Skill names in routing lines below refer to the v0.7.0 skill that now contains that step (see SKILL-MAP.md).

## 1. Purpose
Turn approved requirements into independently understandable delivery slices with testable acceptance criteria.

## 2. When to Use
When work must enter a delivery backlog.

## 3. When NOT to Use
Do not force every technical/enabler task into a fake user-story format.

## 4. Required Inputs
Requirements/PRD, domain rules, journeys, architecture constraints.

## 9. Step-by-Step Execution Protocol
1. Group requirements by user outcome and workflow, not by UI screen or technical layer.
2. Slice vertically where possible so each story delivers observable value or learning.
3. Write story intent: actor, capability, outcome; add context when actor format would distort the work.
4. Write acceptance criteria using concrete Given/When/Then or equivalent rules, including negative and permission cases.
5. Link each story to requirement IDs and dependencies.
6. Identify enablers, spikes, migrations, and technical tasks separately.
7. Check INVEST-like properties pragmatically: independent enough, valuable, estimable, small enough, testable.
8. Flag stories too large or coupled and propose split dimensions: workflow step, business rule, data variant, permission, happy/error path.

## 10. Decision Rules
Do not split merely to make tickets smaller if the slices become non-testable or deliver no coherent behavior.

## 12. Output Contract
Backlog-ready stories/enablers with acceptance criteria, traceability, dependencies, and split notes.

## 13. Quality Checklist
Every story testable; no lost requirements; error/permission cases covered; technical work labeled honestly.

## 14. Quality / Fatal Gates
QUALITY for backlog acceptance.

## 17. Next-Skill Routing
backlog-prioritization; implementation-planning.

## 19. Agent Execution Addendum — Delivery Completion (v0.6.0)

### Primary / Reviewer Personas
- **Primary:** Business Analyst
- **Reviewer:** QA Engineer (acceptance criteria are testable); Software Engineer (slices are buildable independently); UX Designer for UI-heavy flows.

### Slicing Loop
1. Map requirements onto the user workflow (steps left→right, variants top→bottom). The first slice is the thinnest end-to-end path through all steps (walking skeleton).
2. For each candidate story, try split dimensions in this order until each story fits one change: **workflow step → business rule → data variant → role/permission → happy vs error path → interface (API before UI)**. Never split by technical layer — a "backend story" and a "frontend story" deliver nothing alone.
3. Write acceptance criteria as GIVEN/WHEN/THEN; each criterion becomes one `#### Scenario` in the change delta, so write them in that shape from the start.
4. Score each story on the readiness rubric; split or send back anything below threshold.

### Readiness Rubric (per story, 0–2 each; READY ≥ 9 of 12 and no zero)
| Criterion | 0 | 1 | 2 |
|---|---|---|---|
| Value | none observable | indirect | user/business-visible |
| Independent | blocked by an unbuilt story | soft dependency | none |
| Testable | vague criteria | some criteria | every criterion is WHEN/THEN with data |
| Small | > 1 change | ≈ 1 large change | ≤ 1 small change |
| Traceable | no requirement id | partial | every criterion → requirement id |
| Negative paths | none | some | permission + invalid input + failure covered |

### Mandatory Output Schema
```markdown
# Stories: <scope>
| ID | Story (actor · capability · outcome) | Requirement ids | Depends on | Score | Status |
|---|---|---|---|---|---|

## ST-<n>: <title>
- Intent: As <actor>, I can <capability>, so that <outcome>.
- Requirement ids:
- Acceptance criteria:
  - Scenario: <name> — GIVEN … WHEN … THEN …
- Enablers / spikes / migrations:
- Split notes:
```

### Exit Criteria
Stories are **backlog-ready** when every MUST requirement is covered by ≥1 story, every story scores READY, and dependencies form no cycle. Spikes carry a time-box and the question they answer.

### Change-Unit Integration
Each READY story becomes one change (`change-proposal`, verb-first id from the story title); its acceptance criteria become delta scenarios; its requirement ids become `REQ-<CODE>-<NNN>` ids.

### Anti-patterns
- Layer slicing ("API for X", "UI for X").
- Criteria that restate the story ("user can share a trip").
- Hidden work: migrations or permission changes buried inside a UI story.
- Splitting purely to hit a size target, producing untestable fragments.

### Worked Example
Requirement: "Members can share a trip read-only with a link that expires." Walking skeleton ST-1: create link + open it signed-out (happy path). ST-2: expiry after 7 days (business-rule split). ST-3: revoke link (role split: owner only). ST-4: signed-out RTL rendering (interface split). ST-1 scores Value 2, Independent 2, Testable 2, Small 2, Traceable 2, Negative 0 → a zero → add "WHEN the link id is unknown THEN 404" → Negative 1 → READY (11/12).
