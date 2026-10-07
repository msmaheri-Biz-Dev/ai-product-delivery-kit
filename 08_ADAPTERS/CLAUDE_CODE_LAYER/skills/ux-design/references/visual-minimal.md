# Modern minimal UI — the default visual standard

Use this when the product has no `DESIGN-DIRECTION.md`, and as the base a direction refines. It describes a current, restrained product-UI style (the look of well-made productivity and SaaS tools), not a marketing site. Numbers are defaults; a project's direction may change them, but must change them as tokens, consistently.

## 1. Principles
1. **Content first.** Chrome, borders and decoration exist only where they help the user read or act.
2. **Hierarchy through type and space.** Size, weight, color value and spacing separate things before boxes, lines or colors do.
3. **Restraint.** One accent color, one icon set, one family, three or four text sizes per screen, one shadow level.
4. **One primary action per view.** Everything else is secondary or tertiary.
5. **Consistency through tokens.** Every value comes from a token; a one-off value is a defect.
6. **Density fits the task.** Lists people scan daily are compact; forms and reading views breathe.

## 2. Tokens (define them before screens)
| Token | Default |
|---|---|
| Spacing | 4px base: 4, 8, 12, 16, 24, 32, 48, 64. Inside components 8–16; between groups 24–32 |
| Type sizes | 12 (meta), 14 (secondary, desktop body), 16 (mobile body, inputs), 20 (section title), 24–28 (page title). No more than 4 sizes on one screen |
| Weights | 400 body, 500 labels and buttons, 600 titles. Avoid 700+ outside page titles |
| Line height | Latin body 1.5; **Persian body 1.8**, Persian titles 1.4 |
| Color: neutrals | One gray ramp (50–950) slightly tinted toward the accent hue; never pure mid-gray |
| Color: text | Primary ≈ neutral-900, secondary ≈ neutral-600, disabled ≈ neutral-400; body contrast ≥ 4.5:1 |
| Color: accent | One hue, used for the primary action, selection, focus ring and links. Not for decoration |
| Color: semantic | Success, warning, danger only for status and destructive confirmation |
| Surfaces | Page = neutral-50 or white; surfaces = white; no gradients; no textured backgrounds |
| Radius | 6–8 for controls, 10–12 for sheets, dialogs and cards; full radius only for pills and avatars |
| Borders | 1px hairline (neutral-200) to separate; not a thick border around every block |
| Elevation | No shadow on flat content. One soft shadow level for overlays only (menus, dialogs, toasts, sheets) |
| Icons | One stroke set (1.5–2px stroke) at 20px (dense) or 24px (touch); same size in the same context |
| Motion | 120–200ms ease-out for state changes; no decorative animation; honor `prefers-reduced-motion`; full rules in `motion.md` |
| Dark mode | Designed, not inverted: surfaces around #111–#1c, raise with lighter surfaces instead of shadows, accent desaturated slightly, same contrast rules |

## 3. Layout
- **Mobile first.** Breakpoints about 640, 900–1024 and 1280px.
- **Phone:** a bottom tab bar for 3–5 top sections; the primary action within thumb reach (a pinned composer or button); full-width lists; bottom sheets instead of centered dialogs; horizontal chips for filters.
- **Desktop:** a sidebar for sections (with nested filters when needed); readable content width (720–960px for reading, wider for tables); dense rows or tables for lists people scan; row actions on hover **and** keyboard focus.
- Align to a grid; the same gap between the same kinds of things everywhere.

## 4. Components and patterns
- **Buttons:** one filled primary per view; secondary as outline or subtle fill; tertiary as text; destructive red only in the confirmation step.
- **Inputs:** label above, help text below, error below in the danger color with a fix; height 40–44px; never a placeholder as the only label.
- **Lists:** rows separated by spacing or hairlines; no cards inside cards; the whole row is the tap target on phone.
- **Cards:** only for self-contained objects shown side by side; not as the default wrapper of every section.
- **Empty states:** one sentence saying what goes here and one action to add the first item; an illustration is optional, not required.
- **Feedback:** short toasts; undo for destructive actions that are frequent; skeletons for loads longer than about 300ms; inline errors next to their cause.
- **Dialogs:** few. Prefer inline editing, sheets on phone, and popovers on desktop.

## 5. Persian and RTL
- Font: the project's Persian face (Vazirmatn by default) with real weights; never fake bold; never letter-space Persian.
- Direction through `dir="rtl"` on the root and CSS logical properties (`margin-inline-start`, `padding-inline-end`); never hand-mirrored layouts.
- Persian digits in UI text; Latin digits in codes, ids, URLs and versions. Isolate mixed-direction runs (`<bdi>`, `dir="auto"`, `unicode-bidi: isolate`) so numbers and Latin names do not break the line order.
- Mirror icons that point in a direction (back, forward, arrows, send); do not mirror clocks, checkmarks, play or media icons.
- Separators: "·" can read as the Persian digit zero (۰) at small sizes; prefer a thin space plus "،", or spacing.
- Dates in the calendar the product uses (Jalali where the users expect it).

## 6. Anti-patterns: the AI-default looks
Avoid these unless the owner's direction explicitly asks for them:
- Warm cream background with a terracotta or rust accent and a serif display face.
- Purple-to-blue gradient heroes; gradients on buttons.
- Soft shadow **and** large radius on every card; cards inside cards.
- Emoji as icons or section markers; a decorative icon beside every heading.
- Everything centered; tiny gray text for primary content.
- More than one accent color; status colors used for decoration.
- A modal for every small edit; "Something went wrong" as the error.
- Thick borders around every region; zebra stripes and borders and shadows at once.

## 7. Review rubric (pass / fail with evidence)
Hierarchy (one clear primary per view) · Spacing (only scale values, same gaps for same relations) · Type (≤ 4 sizes, correct weights, Persian line height) · Color (one accent, semantic colors only for status, contrast) · Alignment (grid, baselines) · Density (fits the task) · States (all designed) · RTL (logical properties, digits, mirrored icons, isolation) · Dark mode (designed, readable) · Accessibility (focus visible, targets ≥ 44px, labels) · No anti-pattern from §6.
