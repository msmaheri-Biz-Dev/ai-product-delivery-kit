# Common Protocol — v0.8.2

Every skill applies this protocol. Read it **once per session, before the first skill runs**; skills then state only what is specific to them. A skill section that says "Common protocol §N applies" inherits the section below in full; text that follows it in the skill adds to it and never weakens it.

## §1 Missing inputs
Before execution, classify missing information as:
- **BLOCKING:** execution would be unsafe, invalid, or would cross a Fatal Gate. Stop and ask the human owner.
- **MATERIAL:** it can change scope, architecture, evaluation, or output quality. Ask if it cannot be resolved from authoritative project evidence.
- **NON-BLOCKING:** proceed with an explicitly labeled assumption and record it in the output.

Never silently convert missing information into fact.

## §2 Preconditions
- Load the active project `CONTEXT.md`, applicable `DECISIONS.md`, and current `HANDOFF.md` (or the files the project maps to these roles).
- Create/update task tracking before executing the skill; inside a change, `STATUS.md` is the tracking.
- Read upstream artifacts referenced by the skill.
- Check for unresolved Fatal Gates relevant to the work.
- Preserve existing approved decisions unless new evidence requires an explicit decision change.
- Before planning or coding, read `<delivery-root>/LESSONS.md` → `## Do not repeat` (entries `approved`, `applied` or `validated`) and the `## Unknown` table of `KNOWLEDGE-REGISTER.md` for the area you touch; `DOCS-MAP.md` says where each kind of project document lives.

## §3 Personas
A skill's primary and reviewer personas are named in its §7 (or its §19 "Primary / Reviewer Personas"). Only formal personas (`01_PERSONAS/`) and defined human roles (`01_PERSONAS/human-roles.md`) may be named. Persona controls perspective; the skill controls method.

## §4 Tools
Use only tools required to obtain authoritative evidence or perform the declared work. Tool availability is environment-specific. Never claim a connector, repository, source, test, or deployment was accessed unless it actually was. For finding code, follow §12.

## §5 Decision rules (all skills)
- Separate **FACT / EVIDENCE / ASSUMPTION / DECISION / UNKNOWN**.
- Prefer authoritative, current evidence over recollection or convention.
- Do not optimize a local metric by violating an approved constraint or Fatal Gate.
- When alternatives are materially different, make the trade-off explicit rather than hiding it in implementation.

## §6 Evidence and assumptions
- Every consequential claim must be traceable to project evidence, source material, measurement, or an explicit assumption.
- Conflicting evidence remains visible until resolved.
- Inferred/generated metadata or conclusions must be labeled as inferred.
- If freshness matters, record source/version/date.
- Never fabricate test results, user research, metrics, approvals, citations, or tool execution.
- **Evidence gate.** A FACT names where it can be checked: `path[:line]`, a test, a commit, a decision or record id, a URL. `aipdk validate` warns when a FACT names nothing, or a file or line that does not exist; `aipdk evidence --apply` demotes such a FACT to INFERRED. A demotion is not a rejection: the claim may be right, but nobody has shown it.
- **Known and unknown.** A project finding with evidence goes to `KNOWLEDGE-REGISTER.md` → Known (`aipdk known add "<statement>" --evidence "<where>"`, refused without evidence). A finding without evidence goes to Unknown (`aipdk unknown add "<question>" --how "<how to find out>"`) and stays there until evidence is found (`aipdk unknown resolve`). Report what could not be established as UNKNOWN; never fill the gap with a confident sentence, and never report "not checked" as "no problems".

## §7 Output fields
Everything addressed to the owner (questions, reports, handoffs) is written in the owner's language, the language they write to you in, even when the artifacts are in English. This holds to the last message of the session, including the ship report.

Every output also includes, when applicable: status/version; inputs/evidence used; assumptions and unresolved questions; decisions/gate status; risks; recommended next skill.

## §8 Quality checks (all skills)
Before completion, verify:
- [ ] Required inputs were used or missing inputs were explicitly handled.
- [ ] Output is traceable to evidence and approved decisions.
- [ ] No unresolved contradiction is hidden.
- [ ] Fatal/Quality Gate classification is respected.
- [ ] Token budgets (§13) are respected.
- [ ] Background processes you started are stopped or listed (§14).
- [ ] Next action is unambiguous.

## §9 Gates
**FATAL protocol:** stop; state the specific risk; then either get explicit approval of a concrete mitigation (gate `planned`/`resolved`, one decision line) or, only if the owner chooses to proceed without full mitigation, an explicit second confirmation naming the accepted risk (gate `accepted`; record reason and decision-maker). Do not ask for a named risk acceptance when the owner is approving a mitigation.
**QUALITY protocol:** state the trade-off; accept simple approval/revision/rejection; record one decision line.

Decision lines and FATAL acceptances go to the project's light decision log (`SPEC-CHANGE-CONTRACT.md` §12); gate severity follows its §7 table. A gate's severity cannot be downgraded without updating the owning ADR first. Silence or a generic "ok" never satisfies a FATAL gate.

## §10 Failure and escalation
Stop or escalate when:
- a required authoritative source is unavailable and guessing would materially affect the result;
- evidence contradicts an approved decision;
- the requested action would bypass a Fatal Gate;
- tool output is incomplete/unverifiable for a consequential claim;
- the skill discovers that an upstream artifact is invalid.

When failing, return: **what failed → evidence → impact → safest next action**.

## §11 Dependencies and routing
Dependencies are defined by the owning workflow and `SKILL-MAP.md`. Upstream approved artifacts remain authoritative unless explicitly superseded. Do not invoke optional complexity automatically; route to the smallest next skill that resolves the demonstrated need. A skill's `references/` files are loaded only when the skill routes to that step.

## §12 Code discovery (read less, find first)
Reading whole files and directories is the largest token cost in agent work. Find before you read:
0. **Choose the tool by the question.** An exact identifier or string (a function name, `prepare(`, a table name, an error code) → targeted search (grep) directly; it is exact and cheaper. A structural question (what calls X, how A reaches B, what a module is for) → the graph. When the change's `context.md` already lists the files, read those and skip discovery.
1. **Knowledge graph first.** If `graphify-out/graph.json` exists in the project (or the app's folder in a monorepo), ask the graph before opening files:
   - `graphify query "<question>" --budget 1500` — where does X happen, what touches Y;
   - `graphify path "<A>" "<B>"` — how two parts connect (blast radius, callers);
   - `graphify explain "<node>"` — what a module is for.
   Then open only the files the answer names, and only the relevant ranges.
2. **No graph:** use targeted search (file-name glob, then content search for identifiers, routes, table names) and read excerpts around the hits, not whole files.
3. **Never** read an entire directory, generated/vendor code or lockfiles to "get context".
4. **Graph freshness:** the graph describes the code at its build time. If files changed since (see `git log`), prefer search for those files. After a release, `graphify <path> --update` refreshes changed code incrementally (code extraction needs no LLM; documents do).
5. **Building a graph is the owner's choice** (first build of documents costs tokens). `project-bootstrap` recommends it for codebases where agents will work repeatedly; it is never built silently.

## §13 Token budgets
Artifacts that are written once but read many times carry a size budget. Approximate tokens = characters ÷ 4. Exceeding a budget is fixed by **linking instead of copying, splitting the change, or moving detail to a file read only on demand** — never by silently dropping information.

| Artifact | Read | Budget | Checked by |
|---|---|---|---|
| change `context.md` | before every task | ≤ 1,500 tokens | `aipdk validate` |
| change `proposal.md` | at every stage | ≤ 1,200 tokens | `aipdk validate` |
| `STATUS.md` log | at every step | ≤ 12 log lines (older lines move to `STATUS-HISTORY.md`) | `aipdk validate` |
| spec per capability | on every change to it | ≤ 25 requirements | `aipdk validate` |
| handoff entry | at every session start | ≤ 300 tokens; prune resolved entries | `deliver` handoff step |
| clarify round | per round | ≤ 5 questions | `change-proposal` clarify step |
| code discovery answer | per question | `graphify … --budget 1500` or ≤ 5 excerpts | §12 |

A project may override the checked budgets in `delivery/aipdk.json` (`{"budgets": {"contextTokens": 2000}}`); overrides are recorded as a QUALITY decision.

## §14 Background processes
Stop every background process you started (dev servers, watchers, tunnels) before the session ends, or list each one still running (command, port, PID) in the handoff. Never stop a process you did not start without the owner's agreement; report it instead, with what it holds (a port, a folder) and what stopping it would affect.
