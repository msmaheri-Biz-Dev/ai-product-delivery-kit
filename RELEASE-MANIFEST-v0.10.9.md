# Release Manifest — v0.10.9

## Lineage
- Current release: `v0.10.9`
- Direct parent: `v0.10.8` (commit `6f84db1`)

## Scope
Motion and interaction feel, the gap the owner found when comparing the kit with community skills on interface animation and front-end polish. Written in the kit's own words; no external content copied.

- **New reference `ux-design/references/motion.md`:** why something may move (four jobs; decorative motion is an AI-default look), timing per interaction, easing, what may animate (transform and opacity only; small scale and distance; origin at the trigger), touch and gestures (press on pointer-down, velocity-aware sheets, no hover-only affordances), feedback and waiting (optimistic update, undo over confirm, skeletons, toasts), accessibility (reduced motion, focus follows motion), motion tokens, and a motion review.
- **Wired in:** `ux-design` steps 4 (motion tokens), 7 (interaction feel), 11 (recording of changed interactions, also with reduced motion); `visual-review.md` gains a Motion check; `visual-minimal.md` points to it; `DESIGN-SYSTEM.md` names the motion tokens; `code-review` treats a literal duration or easing like a literal color and flags animated layout properties.
- **Other skills:** if animation or polish skills are installed, agents may use them for ideas and review; the project's direction and tokens and this reference decide.

## Tests
aipdk CLI: unchanged. validate checks the new reference.

## Truthfulness boundary
New guidance, not yet exercised in the field.
