# Knowledge Register
<!--
What this project knows, and what it does not know yet (COMMON-PROTOCOL §6).
- Known: a statement with evidence someone can check: path[:line], a test, a commit, a decision id (D-/ADR-), a URL.
  Type FACT (observed) or DECISION (decided). Add with: aipdk known add "<statement>" --evidence "<where>" [--decision]
- Unknown: anything without evidence yet: a guess, an assumption, an open question. It stays here until evidence is found.
  Add with: aipdk unknown add "<question>" [--why "<what it changes>"] [--how "<how to find out>"]
  Resolve with: aipdk unknown resolve U-001 --evidence "<where>" [--as "<statement>"] (moves it to Known)
A statement without evidence never goes to Known. `aipdk validate` checks that every Known row cites evidence and that a cited file exists;
`aipdk evidence --apply` moves a Known row whose evidence is gone back to Unknown.
-->

## Known

| ID | Statement | Evidence | Type | Date |
|---|---|---|---|---|

## Unknown

| ID | Question | Why it matters | How to get evidence | Opened |
|---|---|---|---|---|
