---
name: release
description: "AIPDK RELEASE skill. Take verified changes to production safely and close them: decide GO / NO-GO on real evidence, deploy with declared checks and rollback, verify, and archive each change so specs describe the new shipped behavior. Use when: When one or more changes are at `verifying` with all tasks checked and evidence recorded."
---

## Claude Layer Runtime
AIPDK v0.15.0. **First skill of the session: read `05_RULES/COMMON-PROTOCOL.md` once** — sections saying "Common protocol §N applies" depend on it. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs` in an installed project; in plugin mode the session-start message gives the runtime folder and the exact CLI path (`<plugin>/runtime/09_TOOLS/aipdk.mjs`); when that message is missing (some hosts do not run plugin hooks), the runtime is the `installPath` of `aipdk@aipdk-kit` in `~/.claude/plugins/installed_plugins.json` plus `/runtime`, never the `plugins/marketplaces/` clone.

# Skill: release

**Family:** RELEASE  
**Status:** Agent-Executable v0.7.0 (consolidated from audited skills)  
**Source of truth:** `02_SKILLS/RELEASE/release/SKILL.md`

## 1. Purpose
Take verified changes to production safely and close them: decide GO / NO-GO on real evidence, deploy with declared checks and rollback, verify, and archive each change so specs describe the new shipped behavior.

## 2. When to Use
When one or more changes are at `verifying` with all tasks checked and evidence recorded.

## 3. When NOT to Use
- Evidence is missing or any gate is `open` — go back to `testing` or the gate owner.
- Docs/tests-only changes that project rules say need no deploy: archive only (step 7).

## 4. Required Inputs
Included change ids and their `tasks.md` Evidence and `gates.md`; the candidate commit; project agent rules (deploy commands, confirmations, targets); rollback options; restore points for data changes.

## 5. Missing-Input Protocol
Common protocol §1 applies, plus:

Missing verification evidence or an unknown rollback path is BLOCKING.

## 6. Preconditions
Common protocol §2 applies, plus:

- Read the project's agent rules (CLAUDE.md / AGENTS.md / runbooks); they govern git, merge and deploy mechanics.
- `aipdk validate <id>` passes for every included change.

## 7. Roles / Persona
Common protocol §3 applies, plus:

- **Primary:** Product Manager (GO / NO-GO) with Software Engineer (evidence, deployment run, archive)
- **Reviewer:** QA Engineer for evidence sufficiency; Security Reviewer when an included change has a security gate or changes secrets/exposure; Owner for every production-data step and any step project rules reserve for them.

## 8. Tools / Capabilities
Common protocol §4 applies, plus:

Git, the project's deploy command, HTTP checks, `node <kit>/09_TOOLS/aipdk.mjs archive`. Secrets are checked by name only, never printed.

## 9. Step-by-Step Execution Protocol
1. **Weigh the release:** *light* (single low-risk change, no migration, no FATAL gate, reversible by redeploy) or *full* (anything else). Light keeps the record in the change's Evidence; full adds `RELEASE-NOTES.md`. (details: `references/release-management.md`)
2. **Freeze the candidate:** exact commit + included change ids; every change at `verifying`, all tasks checked.
3. **Decide:** evidence per change, gates (no `open`; every `planned` gate names its in-deployment resolution), cross-change risks, rollout order, rollback per target → GO / NO-GO / CONDITIONAL.
   **Take your turn (Claude Code: in the background).** Several sessions may share one site, and the owner is not their messenger. After his release order run `aipdk deploy wait <production host> --change <id>` with `run_in_background`, tell him in one line what you wait for, and end the turn: its exit wakes you. Never ask him to watch another session, to say when it is done, or to pass a message. On `YOUR TURN`: merge the live commit it names, only now choose the version number (the one after the live version), and run the full checks on that result. His order covers this. Go back to him only for a merge conflict whose resolution changes behavior, a failing check you cannot fix within the change, an open gate or a production-data step; then give the turn back first (`deploy abort`) and queue again after his answer. Exit 4: run it again. Exit 5: a stuck deploy, his decision.
4. **Pre-flight and thresholds:** every act a gate leaves to the owner (export, backup, device check) asked as its own question and answered before the release question — a release order does not answer it, so without the answer do not deploy (contract §7); clean tree on the candidate, checks green, secrets present by name, restore point recorded if a data gate exists (where the platform keeps automatic point-in-time recovery, record the UTC time just before deploy; looking up a bookmark is itself a production command and follows project rules); declare smoke checks with their **exact** expected results (a signed-out visitor may correctly get a redirect, not 200), error limits, observation window and rollback trigger *before* deploying. Agree the signed-in check with the owner: the agent never handles passwords, so the owner signs in and runs the listed checks, or provides a test account or short-lived token. Before planning a check on a "throwaway record", confirm the product lets you create one through an allowed path; if not, split the check into a read plus one ordinary, reversible write and ask the owner. (details: `references/deployment.md`)
5. **Deploy** only affected targets in dependency order, following project rules exactly. **For each target, `aipdk deploy start <production host> --token <turn>` right before its first production command (a migration counts)**: exit 3 means stop and do what it says, usually merge the live commit, test and start again (contract §18). Deploy the commit it names. First compare its record with what the site really reports, and pass `--live <commit>` when they differ. With a schema change: apply the migration, then list migrations and see that none is pending, and only then deploy, as three separate commands. Never pipe a production command through `tail` or `grep` in a `&&` chain: the pipe hides its failure and the next command runs (in the field a Worker went live before its migration).
6. **Verify:** for UI changes the visual-review evidence exists, and a large visual change has the owner's screenshot approval; security scans at the project's baseline level show no open critical or high finding. Run each smoke check (signed-out *and* signed-in paths; destructive checks only on throwaway records), observe the window, roll back on a declared trigger. Record the deployment: `aipdk deploy done <host> <token>`, or `deploy abort` when nothing new is live. **When it prints `MERGE NOW`, merge the shipped commit into main before any other work**, within the project's merge rules; if those need the owner, ask him now. Move changes to `shipped` only on SUCCESS.
7. **Archive each change:** when comparing files (for example a folder brought under version control), normalise line endings for text files and compare binaries byte by byte.
    reconcile deltas with what shipped, `aipdk archive <id>` dry run, then `--apply`, then `aipdk validate --specs`. (details: `references/change-archive.md`)
   If the project keeps a knowledge graph, refresh it after archiving: `graphify <path> --update` (incremental; code needs no LLM).
   A failed deploy or post-deploy check: `aipdk rollback <id>` gives the change's plan and restore point; execute only the pre-declared plan, after the owner's approval, and record a `mistake` lesson (`aipdk lessons add`).
8. **Report** to the owner in their language, 2–4 lines: what shipped, where to check, anything they must do. Check the language before sending: after a long session of English artifacts and tool output, the final report is where agents slip back into English.

## 10. Decision Rules
Common protocol §5 applies, plus:

- No GO while any gate is `open` or evidence is missing.
- Success means every smoke check's actual result matched the expected one — not "deploy exited 0".
- Specs describe shipped behavior only: archive after SUCCESS, never before.
- Project agent rules override Kit defaults on mechanics; Kit gates still apply.

## 11. Evidence & Assumption Rules
Common protocol §6 applies.

## 12. Output Contract
Common protocol §7 applies, plus:

Release decision (schema in `references/release-management.md`); deployment record (schema in `references/deployment.md`) in `tasks.md` → Evidence; archived change folders with updated `delivery/specs/`; `RELEASE-NOTES.md` for full releases; the owner report.

## 13. Quality Checklist
Common protocol §8 applies, plus:

- [ ] Decision rests on recorded evidence, not memory.
- [ ] Thresholds and rollback were declared before deploying.
- [ ] The deploy lock was held, the live version was in the candidate, and the shipped commit is on main.
- [ ] Every smoke check has an actual result.
- [ ] Changes archived only after SUCCESS; `validate --specs` passes.

## 14. Quality / Fatal Gates
Common protocol §9 applies, plus:

FATAL: any production-data step, irreversible action, or unresolved security issue — Owner confirmation naming the risk, restore point recorded first. QUALITY: rollout strategy trade-offs and conditional GO.

## 15. Failure & Escalation Rules
Common protocol §10 applies.

## 16. Dependencies
Common protocol §11 applies, plus:

Upstream: `testing` (and `security-review` when required). Contract: `05_RULES/SPEC-CHANGE-CONTRACT.md`. References: `references/release-management.md`, `references/deployment.md`, `references/change-archive.md`. Template: `RELEASE-NOTES.md`.

## 17. Next-Skill Routing
Common protocol §11 applies, plus:

`deliver` (session-end handoff); `knowledge` when the release surfaced a lesson; ROLLED BACK or PARTIAL → back to `coding` or `testing` with the recorded failure.

## 18. Minimal Execution Example
`fix-trip-delete-path`, medium risk, G2 FATAL `planned` ("wrong path deletes production trip — proven by a throwaway-trip smoke check"). Light release is not allowed (FATAL gate) → full decision: 212 tests passed on `3f2a…`, reviewed, rollback = redeploy previous build → GO. Deploy the trip app only per project rules; smoke: `/` 200, `/api/...` 401 signed out, signed-in page 200, `DELETE /api/trips/<throwaway>/Foo` 404 → SUCCESS; G2 → `resolved`; archive merges MODIFIED REQ-TRIP-004. Owner report: "The fix is live; nothing for you to do."

## 19. Agent Execution Addendum — v0.7.0
Consolidates `release-management` and `deployment` (v0.6.0 audit) and `change-archive` (v0.6.0). Release-weight table, readiness loop, deployment run loop, record schemas and archive reconciliation are preserved in `references/`.

### Exit Criteria
Done when the decision is recorded, every smoke check matched, changes are `archived` with valid specs, and the owner has the report — or the release is explicitly ROLLED BACK / PARTIAL with follow-ups.

### Anti-patterns
Deploying a dirty or unreviewed tree; success from exit codes; signed-out-only smoke checks; destructive checks on real data; archiving before SUCCESS.
