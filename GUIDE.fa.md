<div dir="rtl">

# راهنمای استفاده — AI Product Delivery Kit v0.6.0

این کیت به ایجنت‌های کدنویسی (Claude Code و Codex) یک **روش کار منظم** می‌دهد: از ایده تا انتشار، با توقف اجباری در تصمیم‌های پرریسک. نصب: [راهنمای نصب](INSTALL.fa.md).

## ۱. در یک نگاه

- **فقط یک دستور لازم است:** `/deliver` در Claude Code، یا `$deliver` در Codex.
- هر کاری که کد را تغییر می‌دهد یک **change** است، با پوشهٔ خودش در `delivery/changes/`.
- **specها** در `delivery/specs/` می‌گویند سیستم **الان** دقیقاً چه رفتاری دارد.
- کیت در **gateها** می‌ایستد و بدون تأیید شما از تصمیم پرریسک عبور نمی‌کند.

## ۲. مفاهیم اصلی

| مفهوم | یعنی | کجاست |
|---|---|---|
| **Skill** | روش اجرایی یک کار مشخص، مثل `coding` یا `api-design`. ۴۶ skill در ۵ خانواده | `02_SKILLS/` |
| **Workflow** | ترتیب skillها برای یک نوع کار | `03_WORKFLOWS/` |
| **Change** | یک واحد کار مستقل، مثل «افزودن اشتراک سفر» | `delivery/changes/<id>/` |
| **Spec** | رفتار فعلی یک قابلیت، به شکل requirement و سناریو | `delivery/specs/<capability>/spec.md` |
| **Gate** | نقطهٔ توقف برای تصمیم انسانی | `gates.md` هر change |
| **Persona** | دیدگاه نقش، مثل معمار یا تحلیل‌گر | `01_PERSONAS/` |

### دو نوع Gate

- **QUALITY:** یک مصالحه یا تأیید معمولی. یک «تأیید» یا «رد» ساده کافی است.
- **FATAL:** ریسک جدی، مثل نوشتن روی دادهٔ تولید، مرز امنیتی، یا داده‌های شخصی. کیت ریسک را **با نام** می‌گوید و تأییدی می‌خواهد که **همان ریسک را نام ببرد**. «باشه» یا «ادامه بده» کافی نیست. تصمیم هم در لاگ تصمیم‌ها ثبت می‌شود.

### پرسوناها (نقش‌ها)

هر skill با یک **پرسونای اصلی** اجرا می‌شود و در صورت لزوم یک یا چند **بازبین** دارد. پرسونا «از چه زاویه‌ای نگاه کنیم» را تعیین می‌کند و skill «چه روشی را اجرا کنیم». تعریف هر پرسونا در `01_PERSONAS/` است.

| پرسونا | مأموریت | نقش **اصلی** در skillهای | **بازبین** در skillهای |
|---|---|---|---|
| **مدیر محصول**<br>`product-manager` | تصمیم دربارهٔ مسئله، ارزش و دامنه؛ به چالش کشیدن فرض‌های ضعیف | `product-discovery`، `problem-framing`، `prd-generation`، `backlog-prioritization`، `product-metrics`، `change-proposal`، `release-management` (تصمیم GO/NO-GO)، `project-bootstrap` (محصول جدید)، `decision-management` (تصمیم‌های دامنه و محصول) | `requirement-analysis` |
| **تحلیل‌گر کسب‌وکار**<br>`business-analyst` | تبدیل نیاز به requirement، قاعده، استثنا و معیار پذیرش دقیق | `requirement-analysis`، `user-story-generation`، `clarify`، `spec-baseline`، `documentation` (مستند رفتار) | `problem-framing`، `change-proposal`، `change-archive` |
| **معمار راه‌حل**<br>`solution-architect` | مرزهای سیستم، یکپارچه‌سازی، نیازمندی‌های غیرکارکردی و تصمیم‌های معماری | `architecture-design`، `api-design` (قرارداد جدید)، `database-design` (مدل دادهٔ جدید)، `decision-management` (تصمیم فنی)، `project-bootstrap` (پذیرش پروژهٔ موجود)، `documentation` (مستند معماری) | `requirement-analysis`، `backlog-prioritization`، `change-proposal` |
| **مهندس نرم‌افزار**<br>`software-engineer` | پیاده‌سازی قابل‌نگهداری از طراحی تأییدشده؛ اعلام ابهام به‌جای ساختن requirement | `coding`، `code-review` (بازبین مستقل)، `implementation-planning`، `deployment`، `change-archive`، `api-design` (تغییر قرارداد موجود)، `database-design` (تغییر schema)، `documentation` (راهنمای اجرا)، `release-management` (ارائهٔ شواهد) | `architecture-design`، `user-story-generation`، `product-metrics`، `spec-baseline` |
| **مهندس تضمین کیفیت**<br>`qa-engineer` | تست مبتنی بر ریسک، پوشش تست و شواهد انتشار | `testing` | `user-story-generation`، `api-design`، `release-management`، `clarify`، `spec-baseline` |
| **بازبین امنیت**<br>`security-reviewer` | سطح تهدید، افشای داده، دسترسی، secretها و کنترل‌های امنیتی | `security-review` | هر جا امنیت، داده‌های شخصی یا دادهٔ تولید درگیر باشد: `coding`، `architecture-design`، `api-design`، `database-design`، `deployment`، `decision-management`، `requirement-analysis`، `problem-framing`، `product-metrics`، `backlog-prioritization`، `release-management`، `change-proposal`، `clarify` |
| **طراح تجربهٔ کاربری**<br>`ux-designer` | تبدیل هدف کاربر به جریان، حالت‌ها و الگوهای تعامل قابل‌استفاده | — | `problem-framing` (وقتی مسئله تجربهٔ کاربری است)، `user-story-generation` (جریان‌های پر از UI) |
| **مهندس هوش مصنوعی**<br>`ai-engineer` | طراحی pipelineهای بازیابی و LLM، آزمایش، ارزیابی و مشاهده‌پذیری | `rag-architecture` و کل خانوادهٔ RAG (۱۹ skill) | `architecture-design` (اجزای AI و RAG)، `product-metrics` |
| **مالک (انسان)** | تصمیم‌گیرندهٔ نهایی | تأیید proposal هر change، همهٔ gateهای FATAL، هر قدم روی دادهٔ تولید | `project-bootstrap`، `deployment`، `lessons-learned` |

**نکته‌ها:**
- **skillهای RAG** برای هر مرحله عنوان تخصصی‌تری دارند، مثلاً «مهندس بازیابی»، «دانشمند ارزیابی RAG» یا «مهندس ارتباط نتایج». همهٔ این‌ها زیرمجموعهٔ دیدگاه **مهندس هوش مصنوعی** هستند. بازبین‌های تخصصی‌شان (ویراستار دامنه، مالک حقوق داده، متخصص حریم خصوصی و…) در متن هر skill آمده است.
- **`deliver`** پرسونای خودش را ندارد. هر skill که `deliver` فراخوانی می‌کند، پرسونای خودش را فعال می‌کند.
- **`handoff`** را همان ایجنتی اجرا می‌کند که جلسه را تمام می‌کند. بازبینش یک «خوانندهٔ تازه‌وارد» فرضی است: آیا بدون هیچ سؤالی می‌تواند کار را ادامه دهد؟
- **بازبین امنیت** فقط وقتی فعال می‌شود که شرطش برقرار باشد، نه در هر اجرا. کیت عمداً بازبینی اضافه نمی‌سازد.

## ۳. استفادهٔ روزمره

</div>

```text
/deliver اشتراک‌گذاری سفر با لینک را اضافه کن
/deliver ادامه بده
/deliver وضعیت کارها را بگو
/deliver باگ حذف سفر با مسیر اشتباه را درست کن
```

<div dir="rtl">

کیت خودش تشخیص می‌دهد درخواست فیچر است یا باگ یا refactor، workflow مناسب را انتخاب می‌کند و قدم‌به‌قدم جلو می‌رود. هر جا تصمیم شما لازم باشد، می‌ایستد و در ۲ تا ۴ خط می‌گوید چه چیزی منتظر شماست.

اگر خواستید یک skill را مستقیم اجرا کنید، مثلاً فقط PRD بنویسید: `/prd-generation`.

## ۴. چرخهٔ عمر یک change

</div>

```text
proposed → clarified → [تأیید شما] → approved → planned → implementing → verifying → shipped → archived
```

<div dir="rtl">

| مرحله | چه اتفاقی می‌افتد | skill |
|---|---|---|
| proposed | «چرا» و «چه چیزی تغییر می‌کند» نوشته می‌شود، به شکل **delta** روی spec | `change-proposal` |
| clarified | ابهام‌ها با کمترین تعداد سؤال رفع می‌شوند | `clarify` |
| approved | **شما** proposal را تأیید می‌کنید و برای هر gate راه‌حل مشخص می‌شود | — |
| planned | فهرست taskها و «بستهٔ زمینه» (`context.md`) برای ایجنت کدنویس | `implementation-planning` |
| implementing | کدنویسی و بازبینی، task به task | `coding` ↔ `code-review` |
| verifying | تست، و بررسی امنیت اگر لازم باشد | `testing`, `security-review` |
| shipped | انتشار طبق قواعد پروژهٔ شما | `release-management`, `deployment` |
| archived | delta در spec ادغام می‌شود. حالا spec رفتار جدید را نشان می‌دهد | `change-archive` |

### محتوای پوشهٔ هر change

</div>

```text
delivery/changes/add-trip-sharing/
├── STATUS.md          ← مرحله، ریسک، قدم بعدی، لاگ
├── proposal.md        ← چرا، چه چیزی، غیرهدف‌ها، اثرها
├── specs/trips/spec.md← delta: ADDED / MODIFIED / REMOVED / RENAMED
├── clarifications.md  ← سؤال‌ها و پاسخ‌ها
├── gates.md           ← gateهای FATAL و QUALITY
├── tasks.md           ← taskها و شواهد اجرا (Evidence)
└── context.md         ← هر چیزی که ایجنت کدنویس باید بداند
```

<div dir="rtl">

### شکل یک requirement

</div>

```markdown
### REQ-TRIP-004: Delete trip
The system SHALL delete a trip only when the requester owns it.
Source: FACT — src/routes/trips.js:88

#### Scenario: Owner deletes own trip
- WHEN the owner sends DELETE /api/trips/12
- THEN the trip is removed and the response is 204
```

<div dir="rtl">

`Source` مشخص می‌کند این رفتار **دیده‌شده** است (FACT)، **تصمیم** است (DECISION)، یا فقط **حدس** است (INFERRED یا ASSUMPTION). کیت حدس را جای واقعیت جا نمی‌زند.

## ۵. پروژهٔ موجود یا پروژهٔ جدید؟

| وضعیت | workflow | نکته |
|---|---|---|
| کدبیس موجود، تغییر رفتار یا refactor | `change-to-production` | spec فقط برای قابلیتی نوشته می‌شود که تغییر به آن دست می‌زند (`spec-baseline`)، نه کل سیستم |
| فیچر بزرگ‌تر | `feature-to-production` | اول requirement و story. هر story بعداً یک change می‌شود |
| باگ | `bug-to-fix` | رفتار درست **قبل از** اصلاح به‌صورت سناریو نوشته می‌شود |
| محصول جدید | `idea-to-product` | discovery ← PRD ← معماری، سپس هر بخش به‌عنوان یک change |
| پایگاه دانش یا RAG | `knowledge-base-to-rag` | ۱۹ skill تخصصی RAG |

**اگر پروژه‌تان از قبل HANDOFF، ROADMAP یا CLAUDE.md دارد:** کیت آن‌ها را کپی نمی‌کند، بلکه **از همان‌ها استفاده می‌کند** (skill `project-bootstrap`). قواعد git و deploy که در CLAUDE.md پروژه نوشته‌اید همیشه مقدم‌اند. کیت فقط gateها را به آن‌ها اضافه می‌کند.

## ۶. ابزار خط فرمان `aipdk`

در پروژه‌ای که کیت نصب شده، مسیر ابزار `.claude/aipdk/09_TOOLS/aipdk.mjs` است.

</div>

| دستور | کار |
|---|---|
| `node <kit>/09_TOOLS/aipdk.mjs init` | ساخت `delivery/` |
| `… new add-2fa --capability auth` | ساخت change جدید از روی template |
| `… list` | کارهای فعال، مرحله و پیشرفت taskها |
| `… show add-2fa` | جزئیات یک change |
| `… validate --all` | بررسی قرارداد، ارجاع‌ها و شرط‌های هر مرحله |
| `… archive add-2fa` | پیش‌نمایش ادغام delta در spec (با `--apply` اجرا می‌شود) |

<div dir="rtl">

`validate` مثلاً اجازه نمی‌دهد:
- change با یک سؤال BLOCKING باز وارد مرحلهٔ `clarified` شود؛
- با یک gate باز `approved` شود؛
- taskای بدون ارجاع به requirement وجود داشته باشد؛
- change بدون شواهد تست `shipped` شود.

## ۷. قواعد طلایی

1. **ساختن شواهد ممنوع است.** نتیجهٔ تست، تأیید یا اجرای ابزار که واقعاً اتفاق نیفتاده، هرگز گزارش نمی‌شود.
2. **FACT از ASSUMPTION جداست.** هر ادعای مهم منبع دارد یا صریحاً فرض اعلام می‌شود.
3. **FATAL با سکوت یا «باشه» رد نمی‌شود.**
4. **specها فقط رفتار منتشرشده را توصیف می‌کنند.** چیزی که هنوز منتشر نشده در delta می‌ماند.
5. **اطلاعات پروژه در skillها نوشته نمی‌شود.** هر پروژه اطلاعات خودش را دارد.

## ۸. سطح بلوغ (صادقانه)

- **۴۱ از ۴۶ skill** بعد از audit عمیق «Agent-Executable» هستند.
- **۵ skill جدید** (`deliver`، `spec-baseline`، `clarify`، `change-proposal`، `change-archive`) هنوز روی پروژهٔ واقعی آزموده نشده‌اند.
- گذشتن از validate یعنی ساختار درست است، نه اینکه نتیجهٔ کار در دنیای واقعی تضمین شده باشد. جزئیات در `SKILL-COVERAGE-v0.6.0.md`.

## ۹. سؤال‌های رایج

**آیا برای هر تغییر کوچکی باید change بسازم؟**
نه. اصلاح تایپو، فرمت، ارتقای وابستگی بدون تغییر رفتار، یا تغییر فقط در مستندات را در پیام commit ثبت کنید. change برای تغییر **رفتار** است.

**کیت خیلی سنگین نیست؟**
تغییر کم‌ریسک بدون gate FATAL مسیر سبک دارد: انتشار «light»، تصمیم در حد «یک خط لاگ»، و بدون سند اضافه. سنگینی فقط وقتی اضافه می‌شود که ریسک واقعی وجود داشته باشد.

**چند ایجنت موازی کار کنند؟**
هر ایجنت روی change خودش. در monorepo هر اپ `delivery/` جدا دارد، و change یک اپ هرگز در پوشهٔ اپ دیگر ساخته نمی‌شود.

**skillها را چطور تغییر دهم؟**
فقط فایل‌های `02_SKILLS/` را ویرایش کنید، سپس `node 09_TOOLS/build.mjs` و `node 09_TOOLS/validate.mjs` را اجرا کنید. فایل‌های `08_ADAPTERS/CLAUDE_CODE_LAYER/` خودکار ساخته می‌شوند. دستی ویرایششان نکنید.

</div>
