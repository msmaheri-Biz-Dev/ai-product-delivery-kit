# Design system — tokens and components that screens compose from

Agents copy whatever already exists. A design system with real tokens and components is the strongest lever for a consistent, modern look; without it, every screen invents its own buttons.

## 1. Tokens are the single source of visual values
- One tokens file (CSS custom properties, or the framework's theme object) holds: spacing scale, type scale (size, weight, line height per role), color (neutral ramp, accent, semantic, surfaces, text), radius, border, elevation, motion durations, breakpoints, and z-index layers.
- Light and dark values are defined for every color token.
- Components and screens reference tokens only. A literal color, size or radius in a component is a defect, except inside the tokens file.

## 2. Core component inventory
A product UI needs about a dozen components before screens can be composed without invention:

| Component | Must support |
|---|---|
| Button | primary / secondary / tertiary / destructive; sizes; loading; disabled; icon + text; icon-only with accessible name |
| Text field, textarea | label, help, error, disabled, prefix/suffix, RTL and mixed-direction input |
| Select / combobox | keyboard, search when long, empty result |
| Checkbox, switch, radio | label, disabled, focus ring |
| List row | title, meta, leading icon or check, trailing actions (hover and focus on desktop, tap on phone), selected, done |
| Card | only for side-by-side objects |
| Tabs / segmented control | overflow on phone |
| Chips (filters) | selected, count, horizontal scroll on phone |
| Navigation | phone bottom bar, desktop sidebar, active state |
| Dialog / sheet / popover | focus trap, Escape, sheet on phone |
| Toast | success, error, undo action |
| Empty state, skeleton, error block | one line, one action, retry |
| Icon | one stroke set, sizes 20/24, RTL mirroring flag |

Each component documents: when to use it, when not, its states (default, hover, focus, active, disabled, loading, error), and one example.

## 3. Growing the system
- A component moves into the shared design system when a second screen or a second app needs it.
- New components are built from tokens and existing primitives; no new visual values.
- Old screens migrate as ordinary changes, most-used first; do not rewrite everything at once.
- For a monorepo with several apps, the design system lives in one shared package; only the owner of that package changes it, and apps consume it.

## 4. Verifying the system
- A component gallery page (or story file) shows every component in every state, light and dark, phone and desktop width.
- The visual review (`visual-review.md`) screenshots the gallery after any token or component change; differences are either intended (recorded) or bugs.

## 5. Output
`DESIGN-SYSTEM.md` (`04_TEMPLATES/DESIGN-SYSTEM.md`): token table, component inventory with status (exists / missing / to migrate), location of the tokens file and components, gallery location.
