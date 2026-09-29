# problem-framing — method reference for `discovery`

> Former standalone skill (v0.6.0 status: Agent-Executable v0.6.0 (deep audit: delivery completion)). Kept verbatim except for boilerplate now stated once in `discovery/SKILL.md`. Load this file only when `discovery` routes to this step. Skill names in routing lines below refer to the v0.7.0 skill that now contains that step (see SKILL-MAP.md).

## 1. Purpose
Create an explicit, bounded, testable definition of the problem before solution design.

## 2. When to Use
After discovery or when an existing request needs a clear problem boundary.

## 3. When NOT to Use
Do not turn this skill into solution architecture or backlog decomposition.

## 4. Required Inputs
Discovery evidence or equivalent; strategy/outcome context; constraints; affected actors.

## 9. Step-by-Step Execution Protocol
1. Write the problem in one sentence without naming a solution: actor + unmet need/problem + consequence.
2. Describe current state and desired outcome using observable behavior or measurable business/user effect.
3. Identify root causes versus symptoms. Use causal questioning; keep uncertain causes as hypotheses.
4. Define scope boundaries and non-goals. List adjacent problems intentionally excluded.
5. Define success signals and failure signals before selecting a solution.
6. List constraints and invariants: legal, privacy, security, operational, technical, time, budget, accessibility.
7. Create assumption/risk register and identify which assumptions can invalidate the problem framing.
8. Produce alternative framings when evidence supports materially different interpretations; do not force false consensus.

## 10. Decision Rules
A frame is ready only if a different team could evaluate candidate solutions against it without asking what problem is being solved.

## 12. Output Contract
PROBLEM-FRAME.md: problem statement, actors, current/desired state, causes/hypotheses, scope/non-goals, outcomes, constraints, assumptions, risks.

## 13. Quality Checklist
Solution-neutral; evidence-linked; measurable outcome; explicit non-goals; invalidating assumptions identified.

## 14. Quality / Fatal Gates
QUALITY for problem-frame approval. FATAL if constraints expose legal/privacy/safety/data boundaries.

## 17. Next-Skill Routing
requirement-analysis or prd-generation.

## 19. Agent Execution Addendum — Delivery Completion (v0.6.0)

### Primary / Reviewer Personas
- **Primary:** Product Manager
- **Reviewer:** Business Analyst (testability of the frame); UX Designer when the problem is a user-experience failure; Security Reviewer when a constraint touches personal data or safety.

### Framing Loop
1. Draft the one-sentence problem. Reject it if it contains a solution noun ("we need a dashboard") — rewrite as actor + unmet need + consequence.
2. Run **5-whys to a controllable cause**: stop when the next "why" leaves the team's control or evidence runs out; mark each level FACT / HYPOTHESIS.
3. Write current vs desired state as *observable* statements (what a user/system does, how often, with what result).
4. Stress-test with three probes; if any fails, iterate from step 1:
   - **Solution-swap:** can at least two different solutions be judged against this frame?
   - **Stranger test:** could someone outside the team say whether the problem is solved?
   - **Non-goal test:** are the most tempting adjacent problems explicitly excluded?
5. Rank assumptions by *invalidation power* (if false, is the frame wrong?) × *confidence*; the top items become validation work.
6. If evidence supports materially different framings, present them side by side with what would distinguish them — do not merge.

### Assumption Rubric
| Invalidation power \ Confidence | High | Medium | Low |
|---|---|---|---|
| Frame collapses if false | note | validate before PRD | **BLOCKING** — validate first |
| Scope changes if false | note | note | validate before PRD |
| Minor | — | — | note |

### Mandatory Output Schema
```markdown
# Problem Frame: <name>

## 11. Next skill
```

### Exit Criteria
**READY** only when: all three probes pass; no BLOCKING assumption is open; success and failure signals are observable; FATAL constraint candidates are listed. Otherwise **NOT READY** with the specific failing probe or assumption.

### Anti-patterns
- The frame is a feature request restated ("users need export").
- Root cause asserted without evidence and not marked HYPOTHESIS.
- Non-goals left empty "to keep options open".
- Success defined as delivery ("feature shipped") instead of an outcome.

### Worked Example
Request: "Add reminders to the trip app." Draft 1 names a solution → rejected. Reframed: "Couples miss booking deadlines for planned trips (3 of 5 recent trips had a missed hotel-hold expiry), costing money and causing conflict." Whys: deadlines live in emails (FACT, owner report) → the app has no deadline field (FACT, schema) → nobody enters them (HYPOTHESIS). Probes: solution-swap passes (reminders, shared calendar, booking integration are all judgeable); non-goals: price tracking, booking itself. BLOCKING assumption: "couples would enter deadlines if a field existed" — low confidence → validate with 3 couples before the PRD. Verdict: NOT READY until that check is done.
