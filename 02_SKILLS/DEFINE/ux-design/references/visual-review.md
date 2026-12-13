# Visual review — proving how it looks

A visual claim without a screenshot is an assumption. This review runs before designing (to see the current state) and after coding (to prove the result), and it is cheap enough to run on every UI change when it is limited to the changed screens.

## 1. Capture
- Tool: Playwright, the host's browser, or any headless browser against the dev server or preview deploy. Mock the API when real data or a session is not available, and say so in Evidence.
- Widths: **390px** (phone) and **1440px** (desktop); on desktop also **1280px** (a 1920px screen at 150% scaling) or the owner's own width when known, with side panels open; add 768px when tablets matter.
- Themes: light and dark. Direction: the product's (RTL for Persian products).
- States: every changed screen in its normal state plus empty, loading, error, long text, and many items; interactive states (hover, focus, open menu) when the change touches them.
- Budget: only changed screens and states; scale screenshots down; reuse a saved capture script so later changes rerun it instead of rebuilding it.

## 2. Check (each is pass or fail, with the screenshot as evidence)
- **Layout:** nothing overflows horizontally; no clipped or truncated text that hides meaning; alignment on a grid; same gaps for same relations.
- **Hierarchy:** one clear primary action; titles, body and meta distinguishable at a glance.
- **Tokens:** no off-scale spacing, no stray colors, radius and borders consistent.
- **Type:** Persian line height; no letter-spaced Persian; numbers in the right digit set and direction; mixed Latin runs isolated.
- **RTL:** layout mirrored by direction, directional icons mirrored, others not.
- **Dark mode:** every surface and text readable; no light-only colors left behind.
- **States:** empty, loading, error look designed, not default.
- **Accessibility:** focus ring visible; touch targets ≥ 44px on phone; contrast; icon-only buttons have names.
- **Motion:** every changed interaction recorded on a phone viewport; each animation has a job; durations and easing from tokens; only transform and opacity animate; press answers at once; reduced motion honored (`motion.md` §9).
- **Anti-patterns:** none from `visual-minimal.md` §6.

## 3. Record
In `tasks.md` → Evidence: tool, widths, themes, screens and states captured, defects found and fixed, anything not captured and why. Example:
`2026-09-30 Playwright vs dev server (API mocked): 390×844 and 1440×900, light+dark, list/empty/error/long text; fixed: misaligned meta column, "·" read as "۰", truncated side text. Not captured: real phone (owner, after deploy).`

## 4. Owner approval
For a change that restyles screens or changes layout, show the owner the before/after screenshots (or the deployed preview) and record the QUALITY approval in the decision log. For small changes, the recorded review is enough.

## Anti-patterns
- "Looks good" without screenshots.
- Only the happy state, only light mode, or only desktop.
- Capturing every screen of the app on every change (token waste).
