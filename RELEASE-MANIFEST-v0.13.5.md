# Release Manifest — v0.13.5

## Lineage
- Current release: `v0.13.5`
- Direct parent: `v0.13.4` (commit `65940e6`)
- Creator: m.s.maheri (https://www.linkedin.com/in/sadegh-maheri)

## Scope
Two findings of one field run (Seminar Accounting, 2026-12-13; the session ran v0.13.2).

- **A gate closed while its condition was not confirmed.** A FATAL gate asked for an Excel export on both phones before a schema change. The agent released on «publish it», wrote that the exports were not confirmed, and closed the gate; an earlier change had done the same. Both forms are validation errors now: the text admits it, or a FATAL export/backup gate carries only the owner's release order. `release` step 4 and contract §7: the owner's own acts get their own question, before the release question.
- **Code before the plan.** A change was coded for 16 minutes at `approved`; tasks and context were written afterwards and the stages passed within seconds. The code-change hook now also warns, once per session and commit, when the change the branch names (or else every open change) is not at `implementing`. It never blocks.

## Limits
The tool recognises exports and backups named in the gate; other acts of the owner rest on the written rule. It cannot know whether the owner really did it. Hooks run only where they are enabled (the plugin enables them).

## Tests
aipdk CLI: 42 (1 new). Hooks: 13 (1 extended). Other suites unchanged.
