# AI Product Delivery Kit v0.15.0

Created by **m.s.maheri** · [LinkedIn](https://www.linkedin.com/in/sadegh-maheri)

**فارسی:** [راهنمای استفاده](GUIDE.fa.md) · [راهنمای نصب](INSTALL.fa.md) · [مقایسه با OpenSpec، Spec Kit، Kiro، Tessl و BMAD](COMPARISON.fa.md)

Reusable operating kit for building software and AI/RAG products with coding agents (Claude Code and Codex): 26 executable skills organised by the product lifecycle, dependency-aware workflows, human gates for risk, and an on-disk spec/change layer so every piece of work has a place, a state and a verified behavior baseline.

## Architecture
- `00_CORE`: orchestration, project context, decisions, handoff.
- `01_PERSONAS`: eight personas and the human roles (`human-roles.md`) referenced by skills.
- `02_SKILLS`: executable protocols — the single source of truth — in lifecycle families. Consolidated skills keep the detailed methods of their former parts in `references/`, loaded only when needed.
- `03_WORKFLOWS`: dependency-aware end-to-end flows.
- `04_TEMPLATES`: reusable artifacts, including `change/` (work-unit files), `SPEC.md` and `UX-SPEC.md`.
- `05_RULES`: `COMMON-PROTOCOL.md` (rules every skill applies, code discovery, token budgets — read once per session) and contracts (`SPEC-CHANGE-CONTRACT.md`, `RAG-CROSS-SKILL-CONTRACT.md`).
- `06_PLUGINS-TOOLS`: adapters and usage boundaries.
- `07_MEMORY-KNOWLEDGE`: reusable decisions, patterns and lessons.
- `08_ADAPTERS`: runtime layers. `CLAUDE_CODE_LAYER/` is **generated** by `09_TOOLS/build.mjs`; `CLAUDE_CODE/` is the frozen v0.4.2 baseline.
- `09_TOOLS`: `aipdk.mjs` (spec/change CLI for projects), `build.mjs`, `install.mjs`, `validate.mjs`, `personas.mjs`, packaging.
- `PROJECTS`: project template (`CONTEXT.md`, `DECISIONS.md`, `HANDOFF.md`, `delivery/`); do not copy product facts into skills.

## Skills by lifecycle
| Family | Station | Skills |
|---|---|---|
| INITIATE | Start and orchestrate | `deliver`, `coordinate`, `project-bootstrap` |
| DEFINE | Discover and define | `discovery`, `requirements`, `ux-design`, `backlog` |
| DESIGN | Design | `architecture-design`, `api-design`, `database-design` |
| SPECIFY | Specify the change | `spec-baseline`, `change-proposal` |
| BUILD | Build | `implementation-planning`, `coding`, `code-review` |
| VERIFY | Verify | `testing`, `security-review` |
| RELEASE | Release | `release` |
| GOVERN | Govern and learn | `decision-management`, `knowledge` |
| RAG | RAG track | `rag-architecture`, `rag-ingestion`, `rag-indexing`, `rag-retrieval`, `rag-generation`, `rag-evaluation` |

Full list with purposes: `SKILL-MAP.md` (includes the v0.6.0 → v0.7.0 mapping of former skills).

## How work flows
1. Invoke **`deliver`** (`/deliver` in Claude Code, `$deliver` in Codex) with a request or "continue".
2. It finds or creates a **change** — `delivery/changes/<id>/` with `STATUS.md`, `proposal.md`, spec deltas, `clarifications.md`, `gates.md`, then `tasks.md` + `context.md`.
3. It advances one stage at a time — proposed → clarified → *owner approval* → planned → implementing → verifying → shipped → archived — routing to the right skill and stopping at every FATAL/QUALITY gate.
4. `release` decides, deploys per project rules, verifies and archives: deltas are merged into `delivery/specs/`, which always describes shipped behavior.
5. At session end `deliver` writes the handoff.

Existing codebase? Use `change-to-production`; `spec-baseline` captures a capability's current behavior only when a change first touches it. New product? `idea-to-product` runs discovery → requirements (PRD) → UX → architecture → backlog, and each story then runs as a change; the first change is a walking skeleton. Want an assessment of an existing system? `system-review` runs architecture, security, code and test-coverage reviews and returns a prioritized list of changes.

**Several apps, one agent:** with an `aipdk-workspace.json` above the worktrees, run `coordinate` and give it all requests. You can also drop requests into `INBOX.md` at any time; the coordinator picks them up as soon as a worker is free. It splits them per app, orders them by dependency (shared code first), runs one worker per change in parallel, brings every question back in one queue, and ships one app at a time on your order. `aipdk board` shows where everything stands.

**UI work:** `ux-design` asks the owner a short design brief first, fixes a design direction and token-based design system once per product, prototypes each screen change before code, and reviews screenshots (phone and desktop, light and dark) after code. Default look: modern minimal (`references/visual-minimal.md`).

## Personas
Each skill runs with one **primary** persona and, when triggered, **reviewer** personas. The persona sets the perspective; the skill sets the method. Definitions: `01_PERSONAS/`. This table is generated from the skills and checked by `validate.mjs`.

| Persona | Mission | Primary in | Reviewer in |
|---|---|---|---|
| Product Manager | problem, value and scope decisions | backlog, change-proposal, coordinate, decision-management, discovery, knowledge, project-bootstrap, release, requirements | implementation-planning, rag-architecture |
| Business Analyst | precise requirements, rules, exceptions, acceptance criteria | backlog, change-proposal, knowledge, requirements, spec-baseline | discovery, rag-retrieval, ux-design |
| Solution Architect | boundaries, integrations, NFRs, architectural decisions | api-design, architecture-design, database-design, decision-management, knowledge, project-bootstrap | backlog, change-proposal, coordinate, implementation-planning, rag-architecture, rag-indexing, requirements, security-review |
| Software Engineer | maintainable implementation from approved design | api-design, code-review, coding, database-design, implementation-planning, knowledge, release | architecture-design, backlog, coding, rag-indexing, requirements, security-review, spec-baseline, testing |
| QA Engineer | risk-based verification and release evidence | knowledge, testing | api-design, backlog, change-proposal, rag-evaluation, rag-generation, rag-retrieval, release, spec-baseline, ux-design |
| Security Reviewer | threats, data exposure, access, secrets, controls | security-review | api-design, architecture-design, backlog, change-proposal, code-review, coding, database-design, decision-management, discovery, rag-architecture, rag-evaluation, rag-indexing, rag-ingestion, rag-retrieval, release, requirements, testing, ux-design |
| UX Designer | usable flows, states, interaction and accessibility | ux-design | backlog, discovery |
| AI Engineer | retrieval/LLM pipelines, evaluation, observability | rag-architecture, rag-evaluation, rag-generation, rag-indexing, rag-ingestion, rag-retrieval | architecture-design, rag-retrieval, requirements |

Human roles — **Owner**, **Domain Expert**, **Data Steward**, **Consumer Owner**, **Kit Maintainer** — decide or supply knowledge where agents may not; see `01_PERSONAS/human-roles.md`. `deliver` has no persona of its own; each skill it routes to activates its own.

## Execution contract
1. Start with `00_CORE/ORCHESTRATOR.md` (or simply `deliver`).
2. Persist work state in the change's `STATUS.md`; validate with `aipdk validate`.
3. Load project context, classify intent, select workflow and skills.
4. Activate referenced personas and only the tools required by the skill.
5. Produce declared artifacts and evaluate the quality gate.
6. Stop at human gates; never silently approve scope, architecture, security or release decisions.
7. Record material decisions in `DECISIONS.md` and finish sessions with `HANDOFF.md`.

## The `aipdk` CLI (projects)
```bash
node <kit>/09_TOOLS/aipdk.mjs init                                   # create delivery/
node <kit>/09_TOOLS/aipdk.mjs new add-2fa --capability auth          # scaffold a change
node <kit>/09_TOOLS/aipdk.mjs list                                   # active changes, stage, task progress
node <kit>/09_TOOLS/aipdk.mjs validate --all                         # contract + traceability checks
node <kit>/09_TOOLS/aipdk.mjs advance add-2fa planned                # change stage only if its conditions hold
node <kit>/09_TOOLS/aipdk.mjs archive add-2fa [--apply]              # merge deltas into specs
node <kit>/09_TOOLS/aipdk.mjs trace --change add-2fa                 # requirements of the change with no test naming them
node <kit>/09_TOOLS/aipdk.mjs board --questions                      # all apps of a workspace: changes, blocks, git state, what waits on you
node <kit>/09_TOOLS/aipdk.mjs check-commit --message "..."           # commit names its change (optional hook: 09_TOOLS/hooks/commit-msg)
```
In a monorepo, set `AIPDK_ROOT` to the folder that holds `delivery/`.
In an installed Claude Code project, `<kit>` is `.claude/aipdk`. Zero dependencies; Node.js 18+.

## Install as a Claude Code plugin (recommended)

### English

**Requirements:** Claude Code (CLI, desktop app or VS Code extension), signed in; Node.js 18+ (the `aipdk` CLI and the hooks run on Node); Git.

**Install** (once per computer). Inside Claude Code:
```
/plugin marketplace add msmaheri-Biz-Dev/ai-product-delivery-kit
/plugin install aipdk@aipdk-kit --scope user
```
Or from a terminal:
```bash
claude plugin marketplace add msmaheri-Biz-Dev/ai-product-delivery-kit
claude plugin install aipdk@aipdk-kit --scope user
```
Then open a new session. Prefer `--scope user`: one host (VS Code) did not load a project-scope install for the same folder. `--scope project` enables it for one project only.

**Check it works:** a new session starts with "AIPDK vX is installed as a plugin" and the runtime path; `/aipdk:deliver` is listed under `/skills`; `claude plugin list` shows `aipdk@aipdk-kit`. If a session says `Unknown skill: aipdk:…`, the plugin is not loaded: close it, install with `--scope user`, open a new session.

**Use:**
- `/aipdk:deliver <request>`: the main entry for one app — "add 2FA to login", "fix the save button", "continue", "what's next?". It finds or creates the change, runs the right skills stage by stage and stops at every human gate.
- `/aipdk:coordinate`: for a product of several apps, each in its own worktree (needs `aipdk-workspace.json`, template in `04_TEMPLATES/`). One agent splits requests per app, runs one worker per change and brings every question back to you.
- Any single skill: `/aipdk:<name>` (`/aipdk:code-review`, `/aipdk:security-review`, `/aipdk:spec-baseline`, …). Full list: [SKILL-MAP.md](SKILL-MAP.md).
- The `aipdk` CLI: the session-start message prints its path (`node "<runtime>/09_TOOLS/aipdk.mjs" …`); commands are in the section below. Start a project with `aipdk init`.
- Comes with the plugin, nothing to enable: the rule hooks (production D1 asks, no force-push, `INBOX.md` only through `aipdk inbox`, validation before a turn ends) and the `aipdk:aipdk-worker` agent.

**Update:** `/plugin update aipdk` (or `claude plugin marketplace update aipdk-kit` then `claude plugin update aipdk@aipdk-kit --scope user`), then restart Claude Code.

**Remove:** `claude plugin uninstall aipdk@aipdk-kit`. Your project's `delivery/` folder stays. A project that still has the old copied install: run `node 09_TOOLS/install.mjs uninstall-claude <project>` first, so skills are not listed twice.

**Optional — phone inbox on Telegram:** set `AIPDK_TELEGRAM_TOKEN` and `AIPDK_TELEGRAM_CHAT` (from `aipdk notify whoami`) as user environment variables, and run `aipdk watch --listen 540` from a scheduled task every minute. Text and `/new` become inbox requests; `/status`, `/progress`, `/questions`, `/limits` and `/go` answer from the phone. Voice requests also need `AIPDK_CF_ACCOUNT_ID` and `AIPDK_CF_AI_TOKEN` (an API token limited to Workers AI): the voice is transcribed with Whisper and shaped into `[kind] app: title` (give each workspace member a one-line `about`). Agents never read or print these tokens; you set them yourself. Details: [GUIDE.fa.md](GUIDE.fa.md).

### فارسی

<div dir="rtl">

**پیش‌نیازها:** Claude Code (خط فرمان، برنامهٔ دسکتاپ یا افزونهٔ VS Code) که وارد حساب شده باشد، Node.js نسخهٔ ۱۸ یا بالاتر (ابزار `aipdk` و hookها با Node اجرا می‌شوند) و Git.

**نصب** (یک بار برای هر کامپیوتر). داخل Claude Code بنویسید:

</div>

```
/plugin marketplace add msmaheri-Biz-Dev/ai-product-delivery-kit
/plugin install aipdk@aipdk-kit --scope user
```

<div dir="rtl">

یا در ترمینال:

</div>

```bash
claude plugin marketplace add msmaheri-Biz-Dev/ai-product-delivery-kit
claude plugin install aipdk@aipdk-kit --scope user
```

<div dir="rtl">

بعد یک نشست تازه باز کنید. نصب را با `--scope user` انجام دهید، چون در یک مورد VS Code نصبِ مخصوص پروژه را برای همان پوشه بارگذاری نکرد. با `--scope project` فقط برای یک پروژه فعال می‌شود.

**بررسی نصب:**
- **پیام شروع نشست:** نشست تازه با پیام «AIPDK vX is installed as a plugin» و مسیر runtime شروع می‌شود.
- **فهرست skillها:** در `/skills` گزینهٔ `/aipdk:deliver` دیده می‌شود.
- **فهرست پلاگین‌ها:** خروجی `claude plugin list` شامل `aipdk@aipdk-kit` است.
- **اگر بارگذاری نشد:** اگر نشستی گفت `Unknown skill: aipdk:…`، پلاگین بارگذاری نشده است. نشست را ببندید، با `--scope user` نصب کنید و نشست تازه باز کنید.

**استفاده:**
- **دستور اصلی `/aipdk:deliver <درخواست>`:** ورودی اصلی برای یک اپ؛ مثلاً «ورود دومرحله‌ای اضافه کن»، «دکمهٔ ذخیره کار نمی‌کند»، «ادامه بده» یا «قدم بعدی چیست؟». تغییر مربوط را پیدا می‌کند یا می‌سازد، skillهای لازم را مرحله‌به‌مرحله اجرا می‌کند و در هر دروازهٔ تأیید منتظر شما می‌ماند.
- **دستور `/aipdk:coordinate`:** برای محصولی با چند اپ که هر کدام worktree خودش را دارد (فایل `aipdk-workspace.json` لازم است؛ قالبش در `04_TEMPLATES/` است). یک ایجنت درخواست‌ها را بین اپ‌ها تقسیم می‌کند، برای هر تغییر یک کارگر اجرا می‌کند و همهٔ سؤال‌ها را یک‌جا پیش شما می‌آورد.
- **هر skill جداگانه:** با `/aipdk:<نام>`، مثل `/aipdk:code-review`، `/aipdk:security-review` یا `/aipdk:spec-baseline`. فهرست کامل در [SKILL-MAP.md](SKILL-MAP.md) است.
- **ابزار خط فرمان `aipdk`:** پیام شروع نشست مسیرش را نشان می‌دهد (`node "<runtime>/09_TOOLS/aipdk.mjs" …`). دستورها در بخش بعدی آمده‌اند. هر پروژه را با `aipdk init` شروع کنید.
- **همراه پلاگین، بدون تنظیم جدا:** hookهای قاعده‌ها (پرسیدن پیش از کار روی D1 تولید، منع force-push، تغییر `INBOX.md` فقط با `aipdk inbox`، اعتبارسنجی پیش از پایان هر نوبت) و ایجنت `aipdk:aipdk-worker`.

**به‌روزرسانی:** `/plugin update aipdk` (یا `claude plugin marketplace update aipdk-kit` و بعد `claude plugin update aipdk@aipdk-kit --scope user`)، سپس Claude Code را دوباره باز کنید.

**حذف:** `claude plugin uninstall aipdk@aipdk-kit`. پوشهٔ `delivery/` پروژه سر جایش می‌ماند. اگر پروژه‌ای هنوز نصب قدیمیِ کپی‌شده دارد، اول `node 09_TOOLS/install.mjs uninstall-claude <پروژه>` را اجرا کنید تا skillها دو بار دیده نشوند.

**اختیاری — صندوق درخواست روی تلگرام:**
- **متغیرهای ربات:** `AIPDK_TELEGRAM_TOKEN` و `AIPDK_TELEGRAM_CHAT` (شناسه را از `aipdk notify whoami` بگیرید) را در متغیرهای محیطی کاربر بگذارید.
- **اجرای مداوم:** `aipdk watch --listen 540` را با یک کار زمان‌بندی‌شده هر دقیقه اجرا کنید.
- **کارهایی که از گوشی می‌شود:** متن و `/new` در صندوق درخواست‌ها ثبت می‌شوند. `/status`، `/progress`، `/questions`، `/limits` و `/go` از گوشی جواب می‌دهند.
- **درخواست با ویس:** متغیرهای `AIPDK_CF_ACCOUNT_ID` و `AIPDK_CF_AI_TOKEN` (توکن محدود به Workers AI) هم لازم است. ویس با Whisper به متن تبدیل می‌شود و به قالب `[نوع] اپ: عنوان` درمی‌آید. برای هر عضو workspace یک خط `about` بنویسید تا اپ درست تشخیص داده شود.
- **توکن‌ها:** این توکن‌ها را خودتان می‌گذارید و ایجنت‌ها هیچ‌وقت آن‌ها را نمی‌خوانند یا چاپ نمی‌کنند.
- **جزئیات بیشتر:** در [GUIDE.fa.md](GUIDE.fa.md).

</div>

## Easy installation
You need Git, Node.js 18+, and the selected application installed and signed in.

### Claude Code — Windows
```powershell
git clone https://github.com/msmaheri-Biz-Dev/ai-product-delivery-kit.git
cd ai-product-delivery-kit
.\08_ADAPTERS\CLAUDE_CODE_LAYER\scripts\install-claude-layer.ps1 -TargetProject "C:\Projects\MyApp"
cd "C:\Projects\MyApp"
claude
```
Inside Claude Code, run `/deliver`. To update an existing installation, run the installer again with `-Force`.

### Claude Code — Linux, macOS, or WSL
```bash
git clone https://github.com/msmaheri-Biz-Dev/ai-product-delivery-kit.git
cd ai-product-delivery-kit
chmod +x 08_ADAPTERS/CLAUDE_CODE_LAYER/scripts/install-claude-layer.sh
./08_ADAPTERS/CLAUDE_CODE_LAYER/scripts/install-claude-layer.sh /path/to/my-project
```
Use `--force` as the second argument only when intentionally updating an existing installation.

### Codex — Windows
```powershell
git clone https://github.com/msmaheri-Biz-Dev/ai-product-delivery-kit.git
cd ai-product-delivery-kit
.\09_TOOLS\install-codex-layer.ps1
```
Installs under `CODEX_HOME` (default `%USERPROFILE%\.codex`). Restart Codex and invoke `$deliver`. Update with `git pull` then `-Force`; use `-TargetCodexHome "D:\CodexData"` for a non-default home. On other platforms: `node 09_TOOLS/install.mjs codex [--home <dir>] [--force]`.

The installers never claim that external MCP servers, connectors, credentials, or deployment environments are available. Configure those separately when a selected skill requires them.

## Maintaining the Kit
```bash
node 09_TOOLS/build.mjs          # regenerate the Claude layer after editing 02_SKILLS or core folders
node 09_TOOLS/validate.mjs       # all release checks (sections, SKILL-MAP, RAG, CLI tests, frozen baseline, layer drift)
```
`09_TOOLS/validate.ps1` and `09_TOOLS/package.ps1` wrap these on Windows.

## v0.15.0 — Release queue
- `aipdk deploy wait`: sessions that share a site queue for it and are woken when it is their turn, so the owner orders a release once and never carries messages between sessions. The hook accepts only a deploy started from the same worktree.

## v0.14.0 — One deploy at a time per site
- `aipdk deploy start|done|abort|status`: a deploy lock shared by all worktrees, and a refusal when the candidate lacks the commit that is live. It works without a coordinator; the hook refuses known deploy commands without it. A shipped commit goes to main at once.

## v0.13.7 — Parallel tests and recorded reviews
- `aipdk` warns from `verifying` on when no code review is recorded; worktrees that test at the same time use their own port and server.

## v0.13.6 — Lessons from the field projects
- A due lessons review reaches the owner at archive time; lessons in another format are no longer read as zero; migrate, list and deploy are separate commands; a check on zero files is a failure; 1280px screenshots.

## v0.13.5 — Owner's acts and coding too early
- A gate that waits for the owner's export or backup is not closed by his release order; a hook warns when code changes before the change is at `implementing`.

## v0.13.4 — Gates need the owner's words
- `advance` refuses a stage while an owner gate is closed without his words or a decision id; gate lines with notes are no longer skipped.

## v0.13.3 — Test budget
- Only the affected tests while working, the full suite once before release, a cap on repeating flaky tests; the handoff carries the last full run.

## v0.13.2 — Field fixes
- `known add`, `unknown resolve` and `lessons add` read `--evidence` and their other values again; a hook warns the agent when code changes with no open change.

## v0.13.1 — Evidence gate finds files cited by name
Fix: the evidence gate resolved a cited path only from the app folder, so a spec citing `admin.js:101` (its full path named once under `## Scope`) was reported as missing, and `aipdk evidence --apply` would have demoted correct FACTs (94 in one field project). A path not found as written is now looked up in the app's files by its ending (dependencies and build output skipped); when several files share the name, the paths the spec names decide, and a still-ambiguous citation is reported, never demoted. A bare file name the app has (`CalendarView.tsx`) and a test named in quotes now count as evidence. The file index is checked on disk, so a deleted file is never taken as present.

## v0.13.0 — Rollback plans, evidence gate, project memory
- **Rollback plan per change:** `proposal.md` has `## Rollback plan` (Trigger, Code, Data, Check after rollback); required to enter `approved` for risk medium/high (warning for low). Entering `implementing` records the git `Restore point` in STATUS. `aipdk rollback <id>` prints the plan, the restore point and the git commands; it runs nothing (contract §5a).
- **Evidence gate:** a `Source: FACT` must cite something checkable; `aipdk validate` warns when it names nothing or a file/line that does not exist, and `aipdk evidence --apply` demotes it to INFERRED (COMMON-PROTOCOL §6).
- **Knowledge register:** `KNOWLEDGE-REGISTER.md` with Known (evidence required: `aipdk known add`) and Unknown (`aipdk unknown add`, `unknown resolve` once evidence exists).
- **Lessons learned:** `LESSONS.md` (do not repeat, improvements, feature ideas, Kit improvements), written by `deliver` after each archived change; every N archived changes `knowledge` review mode proposes a destination per lesson (project rule, new change, Kit proposal via `aipdk lessons --kit`) and the owner approves each one.
- **Docs map:** `DOCS-MAP.md` says where architecture, data design, integrations, ADRs, the decision log and project rules live. `aipdk init` creates the three files and adds missing ones to older roots.
- Creator credit (m.s.maheri) in the plugin manifests, docs, `aipdk version` and `aipdk help`. Guide section 4 rewritten with what each request does.

## v0.12.13 — Telegram status as a board
`/status` is laid out as the «پایش» pane: usage of both windows, what waits on the owner (by member and change), members at work (with the worker), open changes with no progress, the inbox, idle members in one line, the last merge on main. A member is "at work" when a session in its worktree, or a coordinator worker named after it, wrote its transcript in the last 10 minutes (`memberActivity`). Every line starts with a Persian word or a mark, so Latin names do not turn lines left to right.

## v0.12.12 — Voice requests get their app
Fix: `notify pull` and `watch` passed no members to the voice shaping (the workspace was a file path, read as an object), so the app was never filled in.

## v0.12.11 — Voice requests stay in their language
The shaping prompt names the output language (from `AIPDK_STT_LANGUAGE`, default Persian) and asks to keep names as written; in the field test the model answered a Persian voice in English and changed a name.

## v0.12.10 — Voice requests shaped into tasks
A transcribed voice is turned into an inbox request by a text model on the same Workers AI account (`@cf/openai/gpt-oss-120b`): `[kind] app: title «(از پیام صوتی)»`, then the details and the original transcript as description lines. The app comes from the workspace members (optional `about` line per member); a kind chosen with `/new` wins. If the model fails, the bare transcript is filed as before; `AIPDK_SHAPE=off` turns shaping off. Fix: `inbox add` kept CRLF files consistent.

## v0.12.9 — Voice requests
- A Telegram voice is transcribed with Whisper on Cloudflare Workers AI and filed (env `AIPDK_CF_ACCOUNT_ID`, `AIPDK_CF_AI_TOKEN`); the reply shows the transcript.

## v0.12.8 — Voice messages are answered
- A Telegram voice, photo or file without text gets a reply asking for text; a caption is filed as the request.

## v0.12.7 — Stop hook per session
- The validate-on-stop hook blocks only for delivery roots the session changed itself.

## v0.12.6 — Progress on the phone
- Telegram `/progress` (or `aipdk progress`): the last steps of the coordinator and its active workers, read from local transcripts, no model call.

## v0.12.5 — Start a round from the phone
- Telegram `/go` (or `aipdk go`) starts one headless coordinator round on the owner's computer: inbox and workers only; no merge, ship, deploy or production; questions and a report come back to Telegram.

## v0.12.4 — Open questions on the phone
- `aipdk notify questions` and the scheduled `aipdk watch` send each open question and gate to Telegram once; `/questions` lists them all; the bot has a command menu (`/new`, `/questions`, `/status`, `/limits`, `/help`); `/new` files a request by kind; `watch --listen` answers at once.

## v0.12.3 — Plugin field fixes
- Install the plugin with `--scope user` (a host skipped the project-scope install); an unknown `/aipdk:` skill stops the session instead of an improvised workflow; runtime path from `installed_plugins.json` when the session-start message is missing; worker-agent fallback is reported; `install.mjs agents`.

## v0.12.2 — Token usage ledger
- `aipdk usage` (record per worker and change, report per change, member and model; numbers and ids only) and a tokens line in `aipdk board`, moved into the Kit from a project patch.

## v0.12.1 — Moving to the plugin
- `install.mjs uninstall-claude <project>` removes a copied install; `"kit": "plugin"` in the workspace file.

## v0.12.0 — Plugin
- Marketplace `aipdk-kit` with plugin `aipdk`: skills, worker agent, runtime and rule hooks in one install; a session-start hook tells the agent where the Kit is.

## v0.11.2 — Limit reopened reminder
- One Telegram reminder when a hit limit opens again; `aipdk watch` for a scheduled task outside Claude Code.

## v0.11.1 — Telegram and usage limits
- `aipdk notify` (send, whoami, pull: phone messages become inbox requests, `/status`, `/limits`) and `aipdk limits` (5-hour and weekly usage, real limit hits with reset time, estimated percentage); `coordinate` uses both. Direct Telegram Bot API; token only from the environment.

## v0.11.0 — Rules enforced by hooks
- Claude Code hooks for the non-negotiable rules (production D1 asks, no skipped git hooks or force-push, inbox via CLI, no finishing on validate errors); enable with `install.mjs claude <project> --force --hooks`.
- `aipdk-worker` agent definition for coordinator workers; build-less ladder in `coding`; excess-code check in `code-review`; `aipdk inbox add`.

## v0.10.10 — Inbox done
- `aipdk inbox done` moves finished requests to Done; the coordinator never edits the inbox by hand.

## v0.10.9 — Motion and interaction feel
- `ux-design` motion reference: when something may move, timing, easing, transform-and-opacity only, touch and gestures, optimistic feedback, reduced motion, motion tokens; visual review records changed interactions; `code-review` checks motion tokens.

## v0.10.8 — Stopped work is visible
- `aipdk board` prints `STALLED?` with its age when a member's uncommitted work has not moved for `staleMinutes` (default 60), and `shipped but not archived`; `coordinate` reports both and resumes a worker.

## v0.10.7 — What the owner must see
- `aipdk board` prints `NO COORDINATOR LOCK` when no session has taken over, and `LATER FOR OWNER`: planned gates the owner still approves or checks later.
- `coordinate`: links for a decision go in the message text (clickable) and the artifact is opened; standing ship orders count only when written in the handoff; "verified" before the next ship means the post-deploy smoke passed; ff-only updates and its own handoff entries are allowed to the coordinator.
- `clarified` refuses an open MATERIAL question; validate warns when tasks are done but the stage is still `planned`.

## v0.10.6 — One coordinator at a time
- `aipdk coordinator start/check`: a new coordinator session takes over and an older one still open retires at its next step.

## v0.10.5 — Inbox details
- A line under an inbox item counts as its detail even without indentation.

## v0.10.4 — Request inbox
- `INBOX.md` next to the workspace file: drop bugs, features and changes at any time; `coordinate` picks them up whenever a worker slot is free (`aipdk inbox`, `aipdk inbox take`).

## v0.10.3 — No question left in the background
- `aipdk board` shows what waits on the owner (`--questions` prints each item in full); `coordinate` asks every open item with its text, options and recommendation, on start and "continue" too.
- `aipdk note` updates Next after a deploy without a stage change.

## v0.10.2 — Parallel by default
- `coordinate` starts independent members together; an order needs a named dependency, and a pilot-first order is only a second option with its cost stated.

## v0.10.1 — First coordinator run
- Workers stop at `READY-TO-DEPLOY`; the coordinator deploys in its own session (background deploys were blocked by the runtime).
- Scope questions before approval gates; at most seven owner decisions per round; the coordinator runs only read-only commands, approved worktree creation and deploys.
- `aipdk validate` warns when a STATUS log goes back in stage.

## v0.10.0 — Multi-app coordination
- New skill `coordinate`: one agent for several apps; per-app workers in parallel, one owner question queue, dependency order, one ship at a time.
- `aipdk board`, `Depends on:` in `STATUS.md` (`aipdk new … --depends`), worker brief and workspace templates, contract §14.

## v0.9.2 — Safe install, fresh Next, checkpoints
- `install.mjs --force` is atomic: a locked folder changes nothing, and short Windows locks are retried.
- `aipdk advance` without `--next` writes the usual next step; `validate` warns when `tasks.md` has no `trace --change` step.
- `deliver` checkpoints after every task group and resumes work an interrupted session left behind.

## v0.9.1 — Field fixes after the first v0.9.0 change
- `aipdk trace --change <id>` checks only the capabilities a change touches; `testing` tags the tests a change adds or touches with requirement ids.
- The owner-language rule holds to the final ship report.
- `--root <app>` accepts the app folder and finds `delivery/` inside.

## v0.9.0 — UI/UX design, system review, security and architecture
- **UI/UX:** `ux-design` has direction, system and change modes; a design brief (up to 7 questions to the owner before designing); a default modern-minimal visual standard with Persian/RTL rules and a list of AI-default looks to avoid; prototype before code; visual review with screenshots after code. New templates `DESIGN-DIRECTION.md`, `DESIGN-SYSTEM.md`; `UX-SPEC.md` has a lite form.
- **System review:** workflow `system-review` and assess/system/codebase/coverage-map modes; `SYSTEM-REVIEW.md`.
- **Spec evidence:** `aipdk trace`, `aipdk check-commit` and a commit-msg hook; `spec-baseline` recheck mode.
- **Security:** ASVS level per project, per-chapter checklist with CWE ids, automated scans as evidence, privacy checklist.
- **Architecture:** measurable quality scenarios, `ARCHITECTURE.md` (C4 in Mermaid), patterns, estimation, rules as automated checks.
- **Tool fixes:** archive safe with locked folders, `AIPDK_ROOT`, `advance --next`, light-size warning, fresh session per change. See `RELEASE-MANIFEST-v0.9.0.md`.

## v0.8.2 — Second field change
- FATAL gates: approving a mitigation (`planned`/`resolved`) no longer asks for a named risk acceptance; that is only for `accepted`.
- `testing`: keep a reusable real-engine check when tests use a stand-in database.

## v0.8.1 — Field-test fixes
- Fifteen findings from the first real-project field test fixed (`07_MEMORY-KNOWLEDGE/FIELD-TEST-01-lessons.md`): gate severity table, light changes and a light decision log to cut ceremony; `aipdk advance` for safe stage changes; `--no-spec-impact`, `--risk`, `--light`; release guidance for signed-in checks and restore points; background-process and owner-language rules.
- `deliver`, `change-proposal`, `spec-baseline` promoted to field-tested (24/25).

## v0.8.0 — Token efficiency
- `05_RULES/COMMON-PROTOCOL.md`: rules shared by all skills stated once; skills keep only their specific text (skill bodies −31%). Read once per session.
- Code discovery via the graphify knowledge graph first (common protocol §12), wired into the skills that search code.
- Token budgets for artifacts read at every step, checked by `aipdk validate` (common protocol §13); per-project overrides in `delivery/aipdk.json`.

## v0.7.0 — Lifecycle consolidation
- 47 → 25 skills, grouped by lifecycle station; similar skills merged, every former method preserved verbatim in `references/` (see `RELEASE-MANIFEST-v0.7.0.md`).
- RAG: 19 → 6 skills; the 18 contract stages, their gates and deep audits are unchanged.
- New `ux-design` skill; full persona definitions and formal human roles; persona and human-role tables are validated against the skills.
- Build and install ship `references/`; `validate.mjs` proves no former method, gate or stage was lost.

## v0.6.0 — Spec & Change Layer
- New SPEC family: `spec-baseline`, `clarify`, `change-proposal`, `change-archive`; new `deliver` entrypoint (DELIVERY).
- `05_RULES/SPEC-CHANGE-CONTRACT.md`: requirement/delta syntax, change folder layout, stage machine with exit conditions, gate states (`open | planned | resolved | accepted`).
- `09_TOOLS/aipdk.mjs` with tests: scaffold, list, validate (structure, traceability, stage rules), deterministic delta merge on archive.
- New `change-to-production` workflow; `feature-to-production`, `bug-to-fix`, `idea-to-product(-fast)` now execute code work as changes. Change-unit addenda in `implementation-planning`, `coding`, `testing`.
- Every template is specific: PRD, GATES-LITE, TEST-PLAN, RELEASE-NOTES, ADR, API-SPEC, PRODUCT-BRIEF, RAG-EVAL; new change templates.
- One generator (`build.mjs`) and one installer (`install.mjs`) for Claude Code and Codex; skill descriptions derived from Purpose / When to Use; no hard-coded skill counts. `CLAUDE_CODE_V050/` renamed `CLAUDE_CODE_LAYER/`.
- **Delivery completion audit:** the 13 remaining skills deep-audited (personas, rubrics, schemas, exit criteria, anti-patterns, worked examples) — 41/46 skills now Agent-Executable after audit; see `DELIVERY-COMPLETION-AUDIT-v0.6.0.md`. ADR, API-SPEC, PRODUCT-BRIEF and RAG-EVAL templates rewritten.
- Fixed: the 18 RAG skills audited in v0.5.0 still carried a v0.4 status label.
- Fixed: the frozen-adapter hash check failed on every Git checkout (line-ending conversion); it now hashes LF-normalized content and reproduces the recorded v0.4.2 tree hash.

## v0.4 — Executable Skills
v0.4 upgrades the Skill Library from catalog-level definitions to executable protocols. A skill is considered complete only when another agent can execute it without inventing the method.

Each completed `SKILL.md` now defines: use/non-use conditions, inputs and missing-input protocol, preconditions, step-by-step domain method, decision rules, evidence/assumption rules, output contract, quality checklist, Fatal/Quality gates, failure/escalation behavior, dependencies, routing, and a minimal execution example.

Claude Code adapter development remains frozen for this phase. `02_SKILLS` is the operational source of truth.


## v0.4.1 — Foundational Skill Audit
Four foundational skills received a deep quality audit and agent-execution addenda:
`product-discovery`, `prd-generation`, `architecture-design`, and `rag-architecture`.

Important: v0.4.1 does **not** claim that all 41 skills are production-grade. The remaining 37 are executable-contract skills and must pass the same audit standard in later batches.


## v0.4.2 — Software Delivery Core Audit
Six additional delivery skills passed deep audit: `requirement-analysis`, `implementation-planning`, `coding`, `code-review`, `testing`, `security-review`.

## v0.5.0 — Complete RAG Family Deep Audit

The complete 19-skill RAG family is now Agent-Executable after deep audit. `rag-architecture` retains its previously audited content and was consistency-checked only. The remaining 18 skills add named primary/reviewer personas, domain execution loops, mandatory schemas, metric thresholds, explicit stop/pass decisions, failure handling, worked examples, Fatal/Quality gates, and deterministic routing.

All RAG artifacts conform to `05_RULES/RAG-CROSS-SKILL-CONTRACT.md`, including stable source/document/chunk IDs, corpus/index/config/evaluation versions, provenance and locators, access/license metadata, and immutable artifact handoffs. Claude Code adapter content remains frozen and byte-identical to v0.4.2.

## Claude Layer v0.5.0

`08_ADAPTERS/CLAUDE_CODE_V050/` (renamed `CLAUDE_CODE_LAYER/` in v0.6.0) was the new distributable Claude Code layer. It installs all 41 canonical skills with Claude-compatible frontmatter, vendors runtime support under `.claude/aipdk/`, and makes all 19 RAG wrappers Cross-Skill-Contract-aware. The legacy `08_ADAPTERS/CLAUDE_CODE/` baseline remains byte-identical to v0.4.2 for rollback and comparison.
