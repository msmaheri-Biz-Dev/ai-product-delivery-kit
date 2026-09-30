# Release Manifest — v0.9.0

## Lineage
- Current release: `v0.9.0`
- Direct parent: `v0.8.2` (commit `39255ff`)

## Scope
Implements corrections CN-001 to CN-005 (published as owner-facing proposal pages) plus the tool findings of the first UI field change. The skill set stays at 25.

### UI and UX design (CN-005, emphasised)
- `ux-design` rewritten with three modes: **direction** (turn the owner's references into measurable decisions, `DESIGN-DIRECTION.md`), **system** (tokens and core components, `DESIGN-SYSTEM.md`), **change** (every UI change).
- **Design brief:** before designing, the agent asks the owner up to 7 targeted questions (people, goal, content, look, behavior, constraints) chosen from a question bank by change type; answers go into the UX spec.
- **Prototype before code** at phone and desktop width, approved by the owner; **visual review after code** with screenshots at 390 and 1440px, light and dark, checked against a rubric.
- New references: `visual-minimal.md` (the default modern-minimal standard: tokens, layout, components, Persian/RTL rules, the AI-default looks to avoid, review rubric), `design-brief.md`, `design-direction.md`, `design-system.md`, `visual-review.md`.
- Templates: `UX-SPEC.md` (with design brief and a lite form), `DESIGN-DIRECTION.md`, `DESIGN-SYSTEM.md`.
- Wired into `project-bootstrap` (design direction for UI products), `deliver` (direction mode first when missing), `implementation-planning` (visual-review task), `code-review` (tokens only, visual evidence), `release` (visual gate).

### System review (CN-001)
- New workflow `system-review`; modes: `architecture-design` assess, `security-review` system, `code-review` codebase, `testing` coverage-map; template `SYSTEM-REVIEW.md`; `deliver` routes review requests to it.
- `idea-to-product`: the first change is a walking skeleton.

### Spec-driven evidence (CN-002)
- `aipdk trace` (requirements without a test naming them; `test-exemptions.md`), `aipdk check-commit` and an optional `commit-msg` hook, `spec-baseline` recheck mode for drift; contract §13.

### Security (CN-003)
- Security baseline level (OWASP ASVS L1/L2/L3) chosen in `project-bootstrap`; a compact per-chapter checklist with CWE ids; fixed triggers for a full review; automated dependency, secret and static-analysis scans as evidence (only critical and high block); privacy checklist; `aipdk validate` warns when a security impact has no security gate.

### Architecture (CN-004)
- Measurable quality scenarios; `ARCHITECTURE.md` with C4 diagrams in Mermaid; pattern catalog; capacity and cost estimation; architecture rules enforced as automated checks (ADR "Automated check" section); a full worked example.

### Tool and protocol fixes (field test 01, Planner)
- `aipdk archive` moves the folder first, so a locked folder (Windows editor) changes nothing and can be retried.
- `$AIPDK_ROOT` for monorepos; a clear error for a wrong `--root`.
- `aipdk advance --next`; warning when a light change looks large.
- `deliver`: a fresh session per change (a long session's re-reads were about 95% of tokens).
- `project-bootstrap`: code-only graphs exclude `delivery/`, docs and generated HTML.

## Tests
aipdk CLI: 18 tests (5 new).

## Truthfulness boundary
The new modes and references are written to the authoring standard but, except for `ux-design` change mode, not yet exercised in the field. Security scans and architecture checks are tool-agnostic instructions; no scanner is bundled.
