# Motion and interaction feel — how an interface moves and answers touch

Read with `visual-minimal.md` (the static look) and `design-system.md` (where the values live). Motion is part of the design system: it is decided once, stored in tokens, and reviewed like color and type. A product that looks right but moves wrong still feels cheap.

## 1. Why something moves
Every animation must do one of these jobs; if it does none, remove it.
- **Show what changed:** an item added, removed, reordered or expanded.
- **Show where something came from or went:** a sheet rising from the bottom, a menu opening from its button.
- **Confirm an action:** a press, a toggle, a saved state.
- **Keep the eye while content swaps:** a cross-fade between two states of the same region.

Decorative motion (things that move on their own, bounce for attention, parallax, animated gradients, entrance animations on every scroll) is not allowed; it is one of the AI-default looks.

## 2. Timing
| Interaction | Duration | Notes |
|---|---|---|
| Press feedback (button, row, chip) | instant on press, 100–150ms on release | the press itself must never wait |
| Small state change (toggle, checkbox, hover, focus ring) | 100–160ms | |
| Popover, menu, tooltip | 140–200ms in, ~70% of that out | exits are faster than entrances |
| Sheet, drawer, dialog | 220–320ms in, 180–240ms out | larger surfaces move longer, never above ~400ms |
| Page or tab content swap | 150–220ms cross-fade, no slide on desktop | |
| List insert or remove | 160–240ms height and opacity | |

Frequent actions get shorter durations or none: anything the user does many times a minute (typing, keyboard navigation, ticking items in a list) must feel immediate. When in doubt, shorter.

## 3. Easing
- **Entering or responding:** ease-out (fast start, gentle stop), e.g. `cubic-bezier(0.2, 0, 0, 1)`. The interface answers at once and settles.
- **Leaving:** ease-in, short, or simply fade.
- **Moving on screen (reorder, drag settle):** ease-in-out.
- **Never `linear`** for UI movement (only for progress or spinners), and **no bounce or overshoot** for ordinary UI; a spring with no visible overshoot is acceptable for sheets and drag release on touch devices.

## 4. What may animate
- Animate **`transform` and `opacity`** only. Animating width, height, top, left, margin or box-shadow causes layout work and jank on phones; for height changes, animate a wrapper with `grid-template-rows: 0fr → 1fr` or measure once and transform.
- Scale changes stay small: 0.96–1.0 for appearing surfaces, 0.97–0.98 for press. Never scale from 0.
- Move short distances: 4–12px for small surfaces, the surface's own height only for sheets.
- Origin matters: a menu grows from the corner nearest its trigger (`transform-origin`), not from its center.

## 5. Touch and gestures
- **Press state on pointer-down**, not on click: the element answers within one frame.
- Touch targets at least 44px; spacing so that adjacent targets are not hit by mistake.
- Sheets and drawers follow the finger while dragged and settle with velocity: a quick flick closes even when dragged a short way; a slow drag closes only past about half its height.
- No hover-only affordances on touch screens; anything shown on hover must also be reachable by tap or be visible by default.
- Swipe actions on rows (delete, done) always have a visible alternative.

## 6. Feedback and waiting
- **Optimistic updates** for safe, reversible actions (tick, star, add to list): change the screen at once, roll back with a message if the server refuses.
- **Undo instead of confirm** for reversible destructive actions; confirm only what cannot be undone.
- **Loading:** nothing for under ~300ms; a skeleton in the final layout for content; a spinner only inside the control that is busy. Never block the whole screen for a partial load.
- **Success:** a short in-place change (check mark, color) rather than a toast for small actions; a toast for actions whose result is not visible on the current screen.
- **Toasts** appear in one consistent place, stack without covering primary controls, last 3–5s, and can be dismissed and paused on hover or focus.

## 7. Accessibility
- Honor `prefers-reduced-motion: reduce`: replace movement with an instant change or a short fade; keep feedback that carries meaning.
- No flashing more than three times a second.
- Focus moves with the motion: when a dialog opens, focus goes into it; when it closes, focus returns to the control that opened it.
- Motion never carries information alone (a shake on error also shows the error text).

## 8. Tokens
Store motion in the design system, never as literal values in components:
- Durations: `--motion-fast` (~120ms), `--motion-base` (~180ms), `--motion-slow` (~280ms).
- Easings: `--ease-out`, `--ease-in`, `--ease-in-out`.
- A reduced-motion block that sets the durations to 0 or near 0 under `prefers-reduced-motion`.
Components use only these; `code-review` treats a literal duration or easing outside the tokens file like a literal color.

## 9. Review (part of the visual review)
Screenshots do not show motion, so the visual review adds:
- A short screen recording or a sequence of frames for every changed interaction (open/close, add/remove, press), on a phone-sized viewport.
- A check of the same interactions with reduced motion turned on.
- The checklist: every animation has a job (§1); durations and easing from tokens (§2, §3, §8); only transform and opacity (§4); press answers instantly (§5); no blocking spinners (§6); reduced motion honored (§7).

## 10. Other skills
If design or animation skills are installed in the environment (for example skills on interface animation and interaction detail, or front-end polish and critique), an agent may use them for ideas and review. This reference, the project's `DESIGN-DIRECTION.md` and its tokens decide; where another skill disagrees, follow the project and note the difference.
