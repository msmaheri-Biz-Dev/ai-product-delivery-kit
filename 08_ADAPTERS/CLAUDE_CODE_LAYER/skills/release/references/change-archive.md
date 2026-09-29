# change-archive — method reference for `release`

> Former standalone skill (v0.6.0 status: Agent-Executable v0.6.0 (new; pending field audit)). Kept verbatim except for boilerplate now stated once in `release/SKILL.md`. Load this file only when `release` routes to this step. Skill names in routing lines below refer to the v0.7.0 skill that now contains that step (see SKILL-MAP.md).

## 1. Purpose
Close a shipped change: merge its spec deltas into `delivery/specs/` so the specs describe the new current behavior, move the change folder to `changes/archive/`, and leave a continuation-safe record.

## 2. When to Use
When a change's `STATUS.md` is `shipped` (or a spec-only change is approved and has nothing to deploy).

## 3. When NOT to Use
- Before the behavior is actually live/merged — archiving early makes specs lie.
- For abandoned changes: set `Stage: abandoned` with a reason and move the folder with `aipdk archive <id> --abandon` (specs untouched).

## 4. Required Inputs
The change folder; base specs; verification evidence in `tasks.md`; deployment/merge confirmation.

## 9. Step-by-Step Execution Protocol
1. Verify preconditions; if any fails, stop and report which.
2. **Reconcile deltas with what shipped.** Compare each delta requirement with the merged code/tests. If implementation deviated (clarified mid-flight, scope cut), update the delta *first* and log the deviation in `STATUS.md` — never archive a delta that the code does not satisfy.
3. **Dry run:** `aipdk archive <id>`. Read the plan: per capability, which IDs are added / replaced / removed / renamed, and whether a new spec is created.
4. **Apply:** `aipdk archive <id> --apply`. The CLI rewrites specs deterministically and moves the folder to `changes/archive/YYYY-MM-DD-<id>/`, setting `Stage: archived`.
5. **Validate specs:** `aipdk validate --specs`.
6. **Coherence pass:** read each touched spec top to bottom; fix wording drift (e.g. now-duplicate requirements) via a follow-up change if behavior is affected, or directly if purely editorial (log it).
7. **Record:** one line in project `HANDOFF.md` (what shipped, change id, archive path); decisions made during the change are already in `DECISIONS.md` — check.

## 10. Decision Rules
- Specs describe shipped behavior only. Partially shipped changes are split: archive the shipped part as its own change, keep the rest active.
- The CLI's merge is authoritative for structure; manual edits to `specs/` outside archive are allowed only for editorial fixes, logged in HANDOFF.

## 12. Output Contract
Updated `delivery/specs/**`, archived change folder, `STATUS.md` at `archived`, HANDOFF line, and a short report of the merge plan that was applied.

## 13. Quality Checklist
Before completion, verify:
- [ ] Deltas match shipped behavior.
- [ ] Dry-run plan reviewed before `--apply`.
- [ ] `aipdk validate --specs` passes after merge.
- [ ] HANDOFF updated.
- [ ] Next action is unambiguous.

## 14. Quality / Fatal Gates
Archiving with an open FATAL gate or without verification evidence is prohibited (FATAL). Editorial spec clean-up is a QUALITY decision.

## 17. Next-Skill Routing
`handoff` at session end; `lessons-learned` when the change surfaced a reusable pattern; next active change from `aipdk list`.

## 18. Minimal Execution Example
**Input:** `fix-trip-delete-path` at `shipped`; evidence: `pnpm check` 212 passed, prod check 404 on `/api/trips/1/Foo`.
**Execution:** reconcile (matches); dry run → `trips: MODIFIED REQ-TRIP-004`; apply; `validate --specs` passes; HANDOFF line added.
**Result:** `delivery/specs/trips/spec.md` updated; folder at `changes/archive/2026-09-30-fix-trip-delete-path/`.
