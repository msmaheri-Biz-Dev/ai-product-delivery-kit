# Design direction — turning the owner's taste into decisions

"Modern and minimal" means something different to every person. A design direction pins it down once per product so every agent and every change produces the same look. Output: `DESIGN-DIRECTION.md` (template `04_TEMPLATES/DESIGN-DIRECTION.md`), kept in the project's docs and named in its agent rules.

## 1. Collect references (one short conversation)
Ask, in the owner's language, and offer examples if they hesitate:
- 2–3 products whose **look** they like (any platform, any language). For each: "What do you like: the calm, the density, the colors, the type, the shapes?"
- 1–2 products or screens they dislike, and why.
- The current product: which screens feel wrong, and in what way (cluttered, old, childish, cold, cramped)?
Take or ask for a screenshot of each reference when possible. Never scrape or copy a product's assets; references inform decisions, they are not copied.

## 2. Translate taste into measurable decisions
| Owner says | Decide |
|---|---|
| "calm", "clean", "not busy" | one accent, low-saturation neutrals, hairlines instead of shadows, more whitespace between groups |
| "modern" | flat surfaces, stroke icons, small radius (6–10), no gradients, sans-serif, tight type scale |
| "dense", "I see a lot at once" | 14px body on desktop, 36–40px rows, table-like lists, actions on hover |
| "friendly", "warm" | slightly larger radius (10–12), warmer neutral tint, softer accent — still one accent |
| "premium" | more whitespace, fewer elements, restrained color, precise alignment, one weight contrast |
| "old", "cheap" (about the current UI) | usually: heavy borders or shadows, emoji icons, too many colors, inconsistent spacing — list the concrete culprits |

Write each decision as a token value (see `visual-minimal.md` §2), not as an adjective.

## 3. Write the direction
- Three adjectives, each tied to decisions ("calm → one accent, hairlines, 24px group gaps").
- References with what is taken from each.
- Do / Don't lists specific to this product.
- Token decisions: color (neutral tint, accent, semantic), type (family, sizes, weights, line heights), spacing, radius, borders and elevation, icon set, motion, density per screen type.
- Layout decisions for phone and desktop (navigation pattern, list pattern, primary action placement).

## 4. Prove it with one screen
Build one prototype of the product's most-used screen in the new direction, at phone and desktop width, light and dark. Show it with the current screen side by side. QUALITY gate: the owner approves the direction on this screen; iterate at most twice, then ask which reference is closest to what they want.

## 5. Apply it
- Record the approval in the decision log; link `DESIGN-DIRECTION.md` from the project's agent rules so every session reads it.
- Update the design system tokens (system mode) before restyling screens.
- Restyle screens as changes, most-used first; each change gets the post-code visual review.

## Anti-patterns
- Choosing a direction without the owner's references ("I think this looks modern").
- A direction written only as adjectives.
- Restyling screens before the tokens exist, so every screen invents its own values.
