<div dir="rtl">

# راهنمای نصب — AI Product Delivery Kit v0.13.4

سازنده: m.s.maheri ([LinkedIn](https://www.linkedin.com/in/sadegh-maheri))

این راهنما کیت را روی **Claude Code** یا **Codex** نصب می‌کند. نصب حدود دو دقیقه طول می‌کشد.


## نصب به‌صورت plugin (پیشنهادی، از v0.12.0)

ساده‌ترین راه: یک بار نصب می‌کنید و هر نسخهٔ تازه با یک دستور به همهٔ پروژه‌ها می‌رسد. در Claude Code بنویسید:

```
/plugin marketplace add msmaheri-Biz-Dev/ai-product-delivery-kit
/plugin install aipdk@aipdk-kit --scope user
```

نصب را با `--scope user` انجام دهید: در یک مورد VS Code نصبِ مخصوص پروژه را برای همان پوشه بارگذاری نکرد. اگر در نشستی پیام «Unknown skill: aipdk:…» آمد، plugin بارگذاری نشده است؛ نشست را ببندید و پس از نصب با scope user نشست تازه باز کنید.

- دستورها با پیشوند `aipdk:` می‌آیند: `/aipdk:deliver`، `/aipdk:coordinate`.
- hookهای قاعده‌ها و تعریف کارگر همراه plugin نصب می‌شوند؛ لازم نیست جدا فعالشان کنید.
- برای به‌روزرسانی: `/plugin update aipdk` و بعد Claude Code را دوباره باز کنید.
- برای فعال کردن فقط در یک پروژه، هنگام نصب `--scope project` بدهید.

روش کپی (`install.mjs`) که در بخش‌های بعد آمده، هنوز کار می‌کند. اگر پروژه‌ای از قبل نسخهٔ کپی دارد، اول آن را بردارید تا skillها دو بار دیده نشوند:

```
node C:/Prj/ai-product-delivery-kit/09_TOOLS/install.mjs uninstall-claude <پوشهٔ پروژه>
```

## ۱. پیش‌نیازها

| ابزار | نسخه | بررسی |
|---|---|---|
| Git | هر نسخهٔ جدید | `git --version` |
| Node.js | ۱۸ یا بالاتر | `node --version` |
| Claude Code یا Codex | نصب‌شده و واردشده (signed in) | `claude --version` |

اگر Node.js ندارید، نسخهٔ LTS را از [nodejs.org](https://nodejs.org) نصب کنید. کیت هیچ پکیج npm دیگری لازم ندارد.

## ۲. دریافت کیت

</div>

```bash
git clone https://github.com/msmaheri-Biz-Dev/ai-product-delivery-kit.git
cd ai-product-delivery-kit
```

<div dir="rtl">

## ۳. نصب روی Claude Code

کیت **داخل پروژهٔ شما** نصب می‌شود (در پوشهٔ `.claude/` آن پروژه). مسیر پروژهٔ خودتان را جایگزین کنید.

### ویندوز (PowerShell)

</div>

```powershell
.\08_ADAPTERS\CLAUDE_CODE_LAYER\scripts\install-claude-layer.ps1 -TargetProject "C:\Projects\MyApp"
```

<div dir="rtl">

### مک، لینوکس یا WSL

</div>

```bash
chmod +x 08_ADAPTERS/CLAUDE_CODE_LAYER/scripts/install-claude-layer.sh
./08_ADAPTERS/CLAUDE_CODE_LAYER/scripts/install-claude-layer.sh /path/to/my-project
```

<div dir="rtl">

### چه چیزی نصب می‌شود

</div>

```text
MyApp/
└── .claude/
    ├── skills/<26 skill>/SKILL.md      ← دستورهایی مثل /deliver (+ references/)
    └── aipdk/                          ← قواعد، workflowها، templateها و ابزار aipdk
        ├── 09_TOOLS/aipdk.mjs
        └── LAYER-RECEIPT.json          ← رسید نصب (نسخه و فهرست skillها)
```

<div dir="rtl">

نصب‌کننده **هیچ فایلی را بدون اجازه بازنویسی نمی‌کند**. اگر skill هم‌نامی از قبل وجود داشته باشد، متوقف می‌شود. skillهای شخصی خودتان در `.claude/skills/` دست نمی‌خورند.

## ۴. نصب روی Codex

در Codex، کیت یک بار برای همهٔ پروژه‌ها نصب می‌شود (در `CODEX_HOME`، که پیش‌فرضش `‎%USERPROFILE%\.codex` است).

</div>

```powershell
.\09_TOOLS\install-codex-layer.ps1
```

<div dir="rtl">

برای مسیر دیگر: `-TargetCodexHome "D:\CodexData"`. روی مک و لینوکس:

</div>

```bash
node 09_TOOLS/install.mjs codex
```

<div dir="rtl">

بعد از نصب، Codex را یک بار ببندید و باز کنید.

## ۵. بررسی نصب

1. پروژه را در Claude Code باز کنید و بنویسید `/deliver وضعیت پروژه را بگو`. (در Codex: `$deliver`.)
2. در ترمینال پروژه:

</div>

```bash
node .claude/aipdk/09_TOOLS/aipdk.mjs init
node .claude/aipdk/09_TOOLS/aipdk.mjs list
```

<div dir="rtl">

دستور اول پوشهٔ `delivery/` را می‌سازد و دستور دوم باید بنویسد `no active changes`.

## ۶. به‌روزرسانی

</div>

```bash
cd ai-product-delivery-kit
git pull
```

<div dir="rtl">

سپس همان دستور نصب را با `-Force` (ویندوز) یا `--force` (مک و لینوکس) اجرا کنید. به‌روزرسانی skillهایی را که در نسخهٔ جدید حذف یا تغییر نام داده شده‌اند هم پاک می‌کند. فایل‌های پروژهٔ شما (`delivery/`، HANDOFF و…) دست نمی‌خورند.

## ۷. حذف

- **Claude Code:** پوشهٔ `.claude/aipdk/` و پوشه‌های skillهایی را که در `LAYER-RECEIPT.json` فهرست شده‌اند از `.claude/skills/` پاک کنید.
- **Codex:** همین کار در `CODEX_HOME/skills/` و `CODEX_HOME/aipdk/`.

پوشهٔ `delivery/` پروژه متعلق به خود پروژه است و با حذف کیت پاک نمی‌شود.

## ۸. رفع اشکال

| پیام | علت و راه‌حل |
|---|---|
| `Node.js 18+ is required` | Node نصب نیست یا در PATH نیست. نصب کنید و ترمینال را دوباره باز کنید. |
| `existing AIPDK content … use --force` | کیت قبلاً نصب شده. برای به‌روزرسانی از `-Force` یا `--force` استفاده کنید. |
| `target project does not exist` | مسیر پروژه اشتباه است. مسیر کامل پوشه را بدهید. |
| `install failed (EPERM …); nothing was changed` | برنامهٔ دیگری (VS Code یا جلسهٔ دیگری از Claude) پوشهٔ `.claude` را باز نگه داشته است. نصب قبلی دست نخورده. آن پنجره را ببندید و دوباره نصب کنید. |
| اجرای اسکریپت در PowerShell مجاز نیست | یک بار اجرا کنید: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` |
| `/deliver` در Claude Code دیده نمی‌شود | Claude Code را در **همان پوشهٔ پروژه** باز کنید و `/skills` را بزنید. |

## ۹. برای نگه‌دارندگان کیت

</div>

```bash
node 09_TOOLS/build.mjs       # بعد از هر تغییر در 02_SKILLS: ساخت دوبارهٔ لایهٔ Claude
node 09_TOOLS/validate.mjs    # همهٔ بررسی‌های انتشار
```

<div dir="rtl">

قدم بعدی: [راهنمای استفاده (فارسی)](GUIDE.fa.md)

</div>
