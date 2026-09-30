# Design brief — questions to ask before designing a UI

A short conversation with the owner before any screen is designed saves rounds of "that's not what I meant". Ask only what the repository, `DESIGN-DIRECTION.md`, the change proposal and earlier decisions do not already answer.

## How to ask
- In the owner's language, grouped, **at most 7 questions per round**, most important first.
- Each question offers 2–4 concrete options and a recommended default, so the owner can answer with a number.
- Offer to show examples (a screenshot of the current screen, a quick sketch) when a choice is visual.
- Record every answer in the UX spec's "Design brief" section; an unanswered question becomes a labelled ASSUMPTION.
- Skip the brief for a change that only adds a field or a state, and say so.

## Question bank (pick what the change needs)

**People and context**
1. Who uses this screen most, and on what? (phone / desktop / both equally)
2. When and where do they use it? (quick glances during the day / focused sessions / on the move)
3. How often? (many times a day / daily / occasionally) — decides density and shortcuts.

**Goal**
4. What is the one thing a person must be able to do fastest here?
5. What does "this worked" look like for you? (fewer taps / everything visible at once / less clutter / faster to find things)
6. What annoys you most in the current version? (show the screen and ask them to point)

**Content**
7. What information must be visible without tapping? What can hide behind a tap?
8. How much content is typical, and at most? (5 items / 50 / 500) — decides list versus table, grouping, search.

**Look and feel** (skip what `DESIGN-DIRECTION.md` already fixes)
9. Two or three apps whose look you like, and one you dislike? What exactly do you like?
10. Denser or more spacious than today? (denser / same / more spacious)
11. Any colors, fonts or styles that must stay, or must go?
12. Light, dark or both? Should it follow the phone's setting?

**Behavior**
13. Which actions are risky or hard to undo (delete, share, send)? Confirm, or undo afterwards?
14. Should changes save immediately, or only after a "Save" press?
15. Anything that must work offline or on a slow connection?

**Constraints**
16. Accessibility needs among the users (large text, colour blindness, one-handed use)?
17. Languages and calendars (Persian with Jalali dates, mixed English names)?
18. Anything this change must **not** touch (other screens, the navigation, the brand)?

## Choosing questions
| Change type | Ask at least |
|---|---|
| New product or first design direction | 1, 2, 4, 5, 9, 10, 12 |
| Redesign of an existing screen or the whole app | 1, 4, 5, 6, 7, 10, 18 |
| New screen or flow | 1, 3, 4, 7, 8, 13, 14 |
| Small visual tweak | 6, 11, 18 |
