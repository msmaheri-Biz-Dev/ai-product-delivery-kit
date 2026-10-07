# Field Test 01 — lessons and the fixes they caused (v0.8.1)

Setting: one existing production monorepo (TypeScript, serverless workers, SQLite-compatible database), one app, kit v0.8.0 installed at the repo root, knowledge graph built for that app only (code-only, zero model tokens). Two changes taken from scaffold to archive: a behavior-preserving ORM migration of three queries (one FATAL gate, owner-approved deploy) and a light version-control change that brought 26 hand-written frontend files under git for the first time.

## What worked
- Human gates: all eight stops held; one FATAL risk accepted by name; nothing touched production without the owner.
- Evidence rules: the agent corrected its own claims before presenting them, and reported "not observed" instead of claiming a production check the owner declined.
- `spec-baseline`: found a real defect and a hidden ordering dependency the migration could have changed silently.
- Impact scan: surfaced three test-versus-production differences before any code.
- `aipdk validate`: caught requirement ids written without their prefix.
- The most valuable outcome was incidental: code review noticed the frontend was not under version control.

## What cost too much
Ceremony relative to size (17 tasks, full release notes) for a three-query refactor, mostly because a regenerable-cache write was graded FATAL. Code discovery via the graph did not help for exact identifiers.

## Findings → v0.8.1 fixes
| # | Finding | Fix |
|---|---|---|
| 1 | Graph-first even for exact identifiers | COMMON-PROTOCOL §12 step 0: grep for identifiers, graph for structure, skip discovery when context.md lists files |
| 2 | Baseline ran before the change existed; nowhere to log it | `deliver` stage "(none)": scaffold first, then baseline, logged in STATUS |
| 3 | markdownlint warnings on specs | Templates and contract use blank lines after headings; parser accepts them (tested) |
| 4 | Empty folders from `init` not kept by git | `aipdk init` writes `.gitkeep` |
| 5 | Empty delta for behavior-preserving work | `aipdk new --no-spec-impact` (also `--risk`) |
| 6 | No home for one-line decisions when DECISIONS maps to ADRs | Contract §12 light decision log; `project-bootstrap` maps two homes |
| 7 | FATAL without grading | Contract §7 severity table: regenerable data, no schema change, characterization tests → QUALITY |
| 8 | validate did not check the stage being entered | `aipdk advance <id> <stage>` and `validate <id> --for <stage>` |
| 9 | Signed-in smoke without passwords | `release` step 4: agree the method with the owner; the agent never handles passwords |
| 10 | "Throwaway record" assumed without checking | `release` step 4: confirm it can be created, else a read plus one reversible write |
| 11 | No explicit light change | Contract §11, `Size: light`, `aipdk new --light`, light release |
| 12 | File comparison broken by line-ending normalisation | `release` step 7: normalise text line endings, compare binaries byte by byte |
| 13 | Restore point on platforms with automatic point-in-time recovery | `release` step 4: record the UTC time; a bookmark lookup is a production command |
| 14 | A forgotten dev server locked a folder | COMMON-PROTOCOL §14 background processes; `deliver` handoff |
| 15 | Owner-facing replies in the wrong language | COMMON-PROTOCOL §7 and `deliver` §9.6 |

## Second change (v0.8.1)
A 22-query migration ran with no backward moves, every stage change through `aipdk advance`, no empty delta (`--no-spec-impact`), grep before the graph, and no markdownlint warnings; about 90 active minutes to `verifying` against about 115 for the 3-query first change. The severity table kept the gate FATAL, correctly (only-copy user data).

| # | Finding | Fix (v0.8.2) |
|---|---|---|
| 16 | The FATAL protocol did not separate agreed handling from risk acceptance, so the owner was asked to accept a risk by name while only approving a mitigation | ORCHESTRATOR step 9, COMMON §9, contract §7, `deliver` §9.4 |
| 17 | A one-off real-engine database check was rebuilt per change | `testing` §20: reusable project script named in `context.md` |

## Not measured
Model token usage (not available inside the agent). Measure on the next change from the account's usage page.

## Second app: whole-app UI redesign (fixed in v0.9.0)
| # | Finding | Fix |
|---|---|---|
| P1 | A whole-app redesign was sized light | `aipdk validate` warns when a light change has more than 8 tasks or 4 changes |
| P2 | `archive --apply` failed half-way on Windows when an editor held the folder | archive moves the folder first; a failed move changes nothing |
| P3 | A wrong `--root` gave a confusing error | clear "not a delivery root" error; `AIPDK_ROOT` for monorepos |
| P4 | `advance` left a stale Next line | `advance --next` |
| P5 | The code graph included delivery files, docs and generated HTML | `project-bootstrap` excludes them |
| P6 | The UX spec template was heavy for one screen family, and the owner judged the result by looking, not by reading | lite UX spec form; the prototype is the approval artifact; visual review with screenshots |
| P7 | Agents' default visual style looked dated to the owner | design brief questions, design direction, modern-minimal default and anti-pattern list |
| P8 | About 95% of tokens were cache re-reads in long sessions | `deliver` recommends a fresh session per change |

## v0.9.0–v0.9.2 field changes (Trip chat migration, Planner theme migration)
Fixed in v0.9.1 / v0.9.2: trace per change, owner language to the last message, app folder as root, atomic install, Next refreshed on advance, trace step warning, checkpoints and resume.

First field run of the UI flow (`migrate-theme-layer`, Planner, 2026-10-02): before/after page approved before code (G2), 48 screenshots at 390/1440 in two themes, light and dark, approved after code (G3). Worked as designed.

### Fixed in v0.10.1 (O1 and the first `coordinate` run, Ma suite, 2026-10-02)
| # | Finding | Evidence | Proposed fix |
|---|---|---|---|
| O1 | STATUS log lines out of order: an agent wrote a manual `verifying — code done` line before running `aipdk advance … implementing` and `… verifying` | `Prj-planner/delivery/changes/archive/2026-10-02-migrate-theme-layer/STATUS.md` | `aipdk validate` warns when the log goes back in stage without "moved back"; `deliver` writes the log line after `advance` |
| F1 | Claude Code's auto mode blocked both production deploys run by background workers ("Production Deploy"); a deploy run in the coordinator's own session after the owner's direct message went through | coordinator transcript 2026-10-02 22:18 and 23:01 | workers stop at READY-TO-DEPLOY; the coordinator deploys in its own session; if blocked, the owner orders it directly or allows the exact commands |
| F2 | The coordinator asked the owner to approve a proposal (G1) before asking whether to split the change | trip round, 22:41 | scope questions go in an earlier round than the approval gate; `change-proposal`: G1 only after scope is settled |
| F3 | One round carried 16 decisions (design brief allows 7) | planner round, 22:52 | at most seven owner decisions per round, each item of an "accept all" table counts |
| F4 | The coordinator ran `git worktree add` and other git commands itself instead of through a worker | 22:12 | the coordinator runs only read-only commands, approved worktree creation and deploys |

| F5 (v0.10.2) | The coordinator recommended "Home first, then Movie and Coach" for three independent theme migrations; two members waited about 20 minutes with no real dependency, and `maxParallel` 3 was partly the cause | coordinator round 2026-10-03 05:59 | parallel is the default; an order needs a named dependency; a pilot-first order is a second option with its cost; slot limits are named as such |
| F6 (v0.10.3) | A resumed coordinator listed "Q1–Q5 and G1/G2 are open" for two apps without asking them; the questions had been written by the previous session, which stopped at its usage limit before asking | coordinator 2026-10-03 10:37 | `aipdk board --questions` lists every open item in full; on start and "continue" every open item goes into the first owner round, asked with the question tool |
| F7 (v0.10.3) | After deploys, the STATUS Next lines of Trip and Planner still said "coordinator deploys" and "owner answers Q1–Q5" | board 2026-10-03 10:35 | `aipdk note <id> --next … --log …` after each deploy; the coordinator trusts open items over Next |
| F8 (v0.10.6) | Two coordinator sessions were open at once; the old one shipped docs to main while the new one prepared a Trip deploy | coordinator 2026-10-03 11:32 | `aipdk coordinator start/check`: the newest session takes over, the older retires at its next check |
| F9 (v0.10.7) | v0.10.6 was installed at 05:19, yet no `.aipdk-coordinator.json` was ever written: the open coordinator session never re-read its instructions and dispatched, merged and deployed without taking over | monitor 2026-10-03 05:19–07:00 | `aipdk board` prints `NO COORDINATOR LOCK`; coordinate step 0 takes over on seeing it, mid-session too |
| F10 (v0.10.7) | The owner could not open the screenshot link of a gate: the question tool shows raw text | owner 2026-10-03 | links go in the message text as Markdown, the artifact is opened for the owner; QUALITY gate |
| F11 (v0.10.7) | A gate moved from open to planned left the owner queue (`board --questions` showed only open items) though the owner still had to approve it after code | monitor 2026-10-03 05:53 | board lists `LATER FOR OWNER`: planned gates naming an owner approval or check |
| F12 (v0.10.7) | A deploy cited "the owner's standing order for migration modules" that was written nowhere | trip deploy 2026-10-03 | standing orders count only when written in the handoff with date; ships cite them; FATAL otherwise |
| F13 (v0.10.7) | "Next ship after the previous deploy is verified" was read two ways (agent smoke or owner check) | trip ship 2026-10-03 06:06 | verified = post-deploy smoke passed and recorded |
| F14 (v0.10.7) | A change advanced to clarified with a MATERIAL question open; another stayed `planned` with 6/8 tasks done | monitor 2026-10-03 | `clarified` refuses an open MATERIAL question; validate warns on done tasks at `planned` |
| F15 (v0.10.7) | The coordinator fast-forwarded an idle member branch and committed handoff/roadmap docs itself, against the letter of its rules | monitor 2026-10-03 06:28 | both are explicitly allowed (ff-only, no active change, no uncommitted files; its own handoff/roadmap entries) |
| F16 (v0.10.8) | Two workers (planner 6/8 tasks, home with the owner's design answers) stopped at 06:52 with uncommitted files; at 13:25 nothing had said so, the inbox item waited too | monitor 2026-10-03 13:25 | board prints `STALLED?` with the age; coordinate reports it and resumes a worker |
| F17 (v0.10.8) | A shipped change stayed unarchived for 7 hours after an EBUSY retry was left to a worker that had stopped | board 2026-10-03 06:19–13:25 | board prints `shipped but not archived`; coordinate sends it to a worker and asks which window to close |
| F18 (v0.10.10) | Five finished inbox items ended up inside the inbox's guide comment, invisible to the tools, because the guide text contained the Done heading and the coordinator moved items by hand | Ma INBOX.md 2026-10-07 | `aipdk inbox done`; the coordinator never edits the inbox by hand; guide text without heading lines |

What worked in the first `coordinate` run: independent work ran in parallel (up to three workers), shared code shipped before its consumers, one question queue with recommendations, ships one at a time and only on the owner's order, no lock was worked around, workers checkpointed with WIP commits.
