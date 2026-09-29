# Skill Authoring Standard — v0.4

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

## Acceptance rule
A Skill fails review if its execution protocol could be reused unchanged for an unrelated skill. Domain-specific method is mandatory.

## Evidence rule
Never fabricate evidence, tool execution, metrics, approvals, research, citations, or test results.

## Gate rule
FATAL and QUALITY behavior follows `00_CORE/ORCHESTRATOR.md` and the owning ADR. Severity cannot be downgraded ad hoc.

## Maintenance
`02_SKILLS` is the source of truth. Adapters may reference or package these skills but must not become divergent behavioral copies.
