# Release Manifest — v0.13.4

## Lineage
- Current release: `v0.13.4`
- Direct parent: `v0.13.3` (commit `d3f5794`)
- Creator: m.s.maheri (https://www.linkedin.com/in/sadegh-maheri)

## Scope
Gates closed without the owner (field: Seminar Accounting, 2026-12-13 — an agent closed G1 with the owner's order "make a change", and turned G2 into `[accepted] G2 QUALITY (still owed before release):`).

- **Fix — gates nobody checked.** A gate line with a note after the state or the severity was skipped by the parser without a word: 31 of 243 distinct gate lines in the field projects, open and planned FATAL ones among them. They are read now, also by `board` and Telegram `/questions`; a line that still cannot be read is an error.
- **The owner's words.** `aipdk advance` refuses `approved` and later stages while a gate that is the owner's decision (his approval, or any `accepted`) is closed without his words or a decision id (contract §7). A closed gate that says it is still owed is an error.
- `deliver`, `coordinate` and the worker brief: an order to start is not an approval; answers are relayed in the owner's own words.

## Limits
The tool sees that words are there, not that they answer the gate. Changes already under way may be stopped once at their next `advance` until the words or the decision id are added.

## Tests
aipdk CLI: 41 (1 new). Other suites unchanged.
