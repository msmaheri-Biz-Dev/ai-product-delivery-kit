# Skill Authoring Standard — v0.8

A Skill is not complete because it has a name, purpose, or generic checklist. It is complete only when an independent agent can execute the domain method without guessing the missing methodology.

## Mandatory sections
1. Purpose
2. When to Use
3. When NOT to Use
4. Required Inputs
5. Missing-Input Protocol
6. Preconditions
7. Roles / Persona
8. Tools / Capabilities
9. Step-by-Step Execution Protocol
10. Decision Rules
11. Evidence & Assumption Rules
12. Output Contract
13. Quality Checklist
14. Quality / Fatal Gates
15. Failure & Escalation Rules
16. Dependencies
17. Next-Skill Routing
18. Minimal Execution Example

## Common protocol (v0.8.0)
Rules that apply to every skill live once in `05_RULES/COMMON-PROTOCOL.md`. Sections 5, 6, 7, 8, 10, 11, 12, 13, 14, 15, 16 and 17 start with `Common protocol §N applies.` (or `…applies, plus:` followed by skill-specific text). A skill never restates protocol text; it may only add to or tighten it. Section 18 may point to the §19 worked example. Long, step-specific methods go to `references/<step>.md` and are named in the skill so they load only when needed. `validate.mjs` rejects restated protocol text.

## Acceptance rule
A Skill fails review if its execution protocol could be reused unchanged for an unrelated skill. Domain-specific method is mandatory.

## Evidence rule
Never fabricate evidence, tool execution, metrics, approvals, research, citations, or test results.

## Gate rule
FATAL and QUALITY behavior follows `00_CORE/ORCHESTRATOR.md` and the owning ADR. Severity cannot be downgraded ad hoc.

## Maintenance
`02_SKILLS` is the source of truth. Adapters may reference or package these skills but must not become divergent behavioral copies.
