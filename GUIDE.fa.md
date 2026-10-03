<div dir="rtl">

# راهنمای استفاده — AI Product Delivery Kit v0.10.4

این کیت به ایجنت‌های کدنویسی (Claude Code و Codex) یک **روش کار منظم** می‌دهد: از ایده تا انتشار، با توقف اجباری در تصمیم‌های پرریسک. نصب: [راهنمای نصب](INSTALL.fa.md).

## ۱. در یک نگاه

- **فقط یک دستور لازم است:** `/deliver` در Claude Code، یا `$deliver` در Codex.
- **۲۶ skill** بر اساس **چرخهٔ تولید محصول** در ۹ ایستگاه دسته‌بندی شده‌اند.
- هر کاری که کد را تغییر می‌دهد یک **change** است، با پوشهٔ خودش در `delivery/changes/`.
- **specها** در `delivery/specs/` می‌گویند سیستم **الان** دقیقاً چه رفتاری دارد.
- کیت در **gateها** می‌ایستد و بدون تأیید شما از تصمیم پرریسک عبور نمی‌کند.

## ۲. skillها بر اساس چرخهٔ تولید محصول

| ایستگاه | خانواده | چه کاری | skillها |
|---|---|---|---|
| 1. شروع و هماهنگی | `INITIATE` | ورودی اصلی، هماهنگی چند اپ و راه‌اندازی پروژه | `deliver`، `coordinate`، `project-bootstrap` |
| 2. کشف و تعریف | `DEFINE` | مسئله، requirement و PRD، تجربهٔ کاربری، story و اولویت | `discovery`، `requirements`، `ux-design`، `backlog` |
| 3. طراحی | `DESIGN` | معماری، قرارداد API، مدل داده | `architecture-design`، `api-design`، `database-design` |
| 4. مشخصات تغییر | `SPECIFY` | رفتار فعلی و تعریف و شفاف‌سازی هر change | `spec-baseline`، `change-proposal` |
| 5. ساخت | `BUILD` | برنامهٔ task، کدنویسی، بازبینی مستقل | `implementation-planning`، `coding`، `code-review` |
| 6. تضمین کیفیت | `VERIFY` | تست و بررسی امنیت | `testing`، `security-review` |
| 7. انتشار | `RELEASE` | تصمیم، deploy، بررسی و آرشیو | `release` |
| 8. حاکمیت و یادگیری | `GOVERN` | تصمیم‌ها، مستندات و درس‌ها | `decision-management`، `knowledge` |
| 9. مسیر تخصصی RAG | `RAG` | معماری، ورود داده، ایندکس، بازیابی، تولید پاسخ، ارزیابی | `rag-architecture`، `rag-ingestion`، `rag-indexing`، `rag-retrieval`، `rag-generation`، `rag-evaluation` |

**روش‌های جزئی در `references/`:** skillهای ادغام‌شده، مثل `requirements` که سه skill قبلی را در خود دارد، یک فایل اصلی کوتاه دارند. روش کامل هر بخش در پوشهٔ `references/` همان skill است و فقط وقتی لازم باشد خوانده می‌شود. این هم عمق روش را حفظ می‌کند و هم توکن کمتری مصرف می‌کند. نگاشت skillهای قدیمی به جدید در `SKILL-MAP.md` آمده است.

## ۳. مفاهیم اصلی

| مفهوم | یعنی | کجاست |
|---|---|---|
| **Skill** | روش اجرایی یک کار مشخص، مثل `coding` یا `api-design` | `02_SKILLS/` |
| **Workflow** | ترتیب skillها برای یک نوع کار | `03_WORKFLOWS/` |
| **Change** | یک واحد کار مستقل، مثل «افزودن اشتراک سفر» | `delivery/changes/<id>/` |
| **Spec** | رفتار فعلی یک قابلیت، به شکل requirement و سناریو | `delivery/specs/<capability>/spec.md` |
| **Gate** | نقطهٔ توقف برای تصمیم انسانی | `gates.md` هر change |
| **Persona** | دیدگاه نقش، مثل معمار یا تحلیل‌گر | `01_PERSONAS/` |

### دو نوع Gate

- **QUALITY:** یک مصالحه یا تأیید معمولی. یک «تأیید» یا «رد» ساده کافی است.
- **FATAL:** ریسک جدی، مثل نوشتن روی دادهٔ تولید، مرز امنیتی، یا داده‌های شخصی. کیت ریسک را **با نام** می‌گوید و یکی از دو تصمیم را می‌خواهد:
  - **تأیید راه‌حل:** شما یک راه‌حل مشخص را تأیید می‌کنید، مثلاً تست قبل از تغییر یا نقطهٔ بازگشت. تأیید صریح کافی است.
  - **پذیرش ریسک:** اگر بدون راه‌حل کامل جلو می‌روید، باید **همان ریسک را نام ببرید**.
  - «باشه» یا «ادامه بده» برای هیچ‌کدام کافی نیست. تصمیم در لاگ تصمیم‌ها ثبت می‌شود.

### پرسوناها (نقش‌ها)

هر skill با یک **پرسونای اصلی** اجرا می‌شود و در صورت لزوم یک یا چند **بازبین** دارد. پرسونا «از چه زاویه‌ای نگاه کنیم» را تعیین می‌کند و skill «چه روشی را اجرا کنیم». تعریف کامل هر پرسونا (مسئولیت‌ها، اختیار تصمیم، سؤال‌های همیشگی و ضدالگوها) در `01_PERSONAS/` است. این جدول از روی خود skillها ساخته و با validator بررسی می‌شود.

| پرسونا | مأموریت | نقش **اصلی** در | **بازبین** در |
|---|---|---|---|
| **مدیر محصول**<br>`product-manager` | تصمیم دربارهٔ مسئله، ارزش و دامنه | `backlog`، `change-proposal`، `coordinate`، `decision-management`، `discovery`، `knowledge`، `project-bootstrap`، `release`، `requirements` | `implementation-planning`، `rag-architecture` |
| **تحلیل‌گر کسب‌وکار**<br>`business-analyst` | requirement، قاعده و معیار پذیرش دقیق | `backlog`، `change-proposal`، `knowledge`، `requirements`، `spec-baseline` | `discovery`، `rag-retrieval`، `ux-design` |
| **معمار راه‌حل**<br>`solution-architect` | مرزهای سیستم، یکپارچه‌سازی و تصمیم‌های معماری | `api-design`، `architecture-design`، `database-design`، `decision-management`، `knowledge`، `project-bootstrap` | `backlog`، `change-proposal`، `implementation-planning`، `rag-architecture`، `rag-indexing`، `requirements`، `security-review` |
| **مهندس نرم‌افزار**<br>`software-engineer` | پیاده‌سازی قابل‌نگهداری از طراحی تأییدشده | `api-design`، `code-review`، `coding`، `database-design`، `implementation-planning`، `knowledge`، `release` | `architecture-design`، `backlog`، `coding`، `rag-indexing`، `requirements`، `security-review`، `spec-baseline`، `testing` |
| **مهندس تضمین کیفیت**<br>`qa-engineer` | تست مبتنی بر ریسک و شواهد انتشار | `knowledge`، `testing` | `api-design`، `backlog`، `change-proposal`، `rag-evaluation`، `rag-generation`، `rag-retrieval`، `release`، `spec-baseline`، `ux-design` |
| **بازبین امنیت**<br>`security-reviewer` | تهدید، افشای داده، دسترسی و secretها | `security-review` | `api-design`، `architecture-design`، `backlog`، `change-proposal`، `code-review`، `coding`، `database-design`، `decision-management`، `discovery`، `rag-architecture`، `rag-evaluation`، `rag-indexing`، `rag-ingestion`، `rag-retrieval`، `release`، `requirements`، `testing`، `ux-design` |
| **طراح تجربهٔ کاربری**<br>`ux-designer` | جریان‌ها، حالت‌های صفحه، تعامل و دسترس‌پذیری | `ux-design` | `backlog`، `discovery` |
| **مهندس هوش مصنوعی**<br>`ai-engineer` | pipelineهای بازیابی و LLM، ارزیابی و مشاهده‌پذیری | `rag-architecture`، `rag-evaluation`، `rag-generation`، `rag-indexing`، `rag-ingestion`، `rag-retrieval` | `architecture-design`، `rag-retrieval`، `requirements` |

**نقش‌های انسانی** که ایجنت هرگز جایشان تصمیم نمی‌گیرد (`01_PERSONAS/human-roles.md`):

| نقش | چه تصمیمی می‌گیرد |
|---|---|
| **مالک (Owner)** | تأیید proposal هر change، همهٔ gateهای FATAL، هر قدم روی دادهٔ تولید، حرف آخر دربارهٔ دامنه |
| **متخصص دامنه (Domain Expert)** | درستی محتوا در دامنه، اعتبار منابع، پاسخ‌های مرجع برای ارزیابی |
| **متولی داده (Data Steward)** | اجازهٔ استفاده، کپی، مهاجرت یا حذف داده؛ نقطهٔ بازگشت قبل از migration پرریسک |
| **مالک مصرف‌کننده (Consumer Owner)** | تأیید تغییرات شکننده در API یا پکیجی که اپ او استفاده می‌کند |
| **نگه‌دارندهٔ کیت (Kit Maintainer)** | پذیرش یا رد تغییرات پیشنهادی در خود کیت |

- **`deliver`** پرسونای خودش را ندارد. هر skill که `deliver` فراخوانی می‌کند، پرسونای خودش را فعال می‌کند.
- **بازبین امنیت** فقط وقتی فعال می‌شود که شرطش برقرار باشد، نه در هر اجرا.

## ۴. استفادهٔ روزمره

</div>

```text
/deliver اشتراک‌گذاری سفر با لینک را اضافه کن
/deliver ادامه بده
/deliver وضعیت کارها را بگو
/deliver باگ حذف سفر با مسیر اشتباه را درست کن
```

<div dir="rtl">

کیت خودش تشخیص می‌دهد درخواست فیچر است یا باگ یا refactor، workflow مناسب را انتخاب می‌کند و قدم‌به‌قدم جلو می‌رود. هر جا تصمیم شما لازم باشد، می‌ایستد و در ۲ تا ۴ خط می‌گوید چه چیزی منتظر شماست. در پایان هر جلسه، `deliver` خودش handoff را می‌نویسد.

اگر خواستید یک skill را مستقیم اجرا کنید، مثلاً فقط PRD بنویسید: `/requirements`.

## ۵. چرخهٔ عمر یک change

</div>

```text
proposed → clarified → [تأیید شما] → approved → planned → implementing → verifying → shipped → archived
```

<div dir="rtl">

| مرحله | چه اتفاقی می‌افتد | skill |
|---|---|---|
| proposed | «چرا» و «چه چیزی تغییر می‌کند» نوشته می‌شود، به شکل **delta** روی spec | `change-proposal` |
| clarified | ابهام‌ها با کمترین تعداد سؤال رفع می‌شوند (گام clarify) | `change-proposal` |
| — | اگر تغییر رابط کاربری دارد: جریان‌ها، حالت‌های صفحه و دسترس‌پذیری | `ux-design` |
| approved | **شما** proposal را تأیید می‌کنید و برای هر gate راه‌حل مشخص می‌شود | — |
| planned | فهرست taskها و «بستهٔ زمینه» (`context.md`) برای ایجنت کدنویس | `implementation-planning` |
| implementing | کدنویسی و بازبینی مستقل، task به task | `coding` ↔ `code-review` |
| verifying | تست، و بررسی امنیت اگر لازم باشد | `testing`، `security-review` |
| shipped | تصمیم انتشار، deploy طبق قواعد پروژهٔ شما، و بررسی بعد از انتشار | `release` |
| archived | delta در spec ادغام می‌شود. حالا spec رفتار جدید را نشان می‌دهد | `release` (گام archive) |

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

## ۶. پروژهٔ موجود یا پروژهٔ جدید؟

| وضعیت | workflow | نکته |
|---|---|---|
| کدبیس موجود، تغییر رفتار یا refactor | `change-to-production` | spec فقط برای قابلیتی نوشته می‌شود که تغییر به آن دست می‌زند (`spec-baseline`)، نه کل سیستم |
| فیچر بزرگ‌تر | `feature-to-production` | `requirements` ← `ux-design` ← `backlog`؛ هر story بعداً یک change می‌شود |
| باگ | `bug-to-fix` | رفتار درست **قبل از** اصلاح به‌صورت سناریو نوشته می‌شود |
| محصول جدید | `idea-to-product` | `discovery` ← `requirements` (PRD) ← `ux-design` ← معماری ← `backlog`، سپس هر story به‌عنوان یک change؛ اولین change یک «اسکلت قابل اجرا»ی کامل از سر تا ته است |
| بازبینی و ارزیابی سیستم موجود | `system-review` | معماری، امنیت، کد و پوشش تست بررسی می‌شود و خروجی، فهرست اولویت‌دار changeهاست |
| پایگاه دانش یا RAG | `knowledge-base-to-rag` | ۶ skill تخصصی RAG که ۱۸ مرحلهٔ pipeline را پوشش می‌دهند |

**اگر پروژه‌تان از قبل HANDOFF، ROADMAP یا CLAUDE.md دارد:** کیت آن‌ها را کپی نمی‌کند، بلکه **از همان‌ها استفاده می‌کند** (skill `project-bootstrap`). قواعد git و deploy که در CLAUDE.md پروژه نوشته‌اید همیشه مقدم‌اند. کیت فقط gateها را به آن‌ها اضافه می‌کند.

## ۶-۱. چند اپ با یک ایجنت (`coordinate`)

اگر محصول چند اپ دارد و هر اپ در worktree جداگانه توسعه می‌یابد، لازم نیست برای هر اپ یک پنجره و یک ایجنت جدا نگه دارید و دستورها را دستی پخش کنید.

**راه‌اندازی:** یک فایل `aipdk-workspace.json` بالای worktreeها بگذارید (قالب: `04_TEMPLATES/aipdk-workspace.json`). در آن فهرست اپ‌ها، مسیر worktree، مسیر `delivery` و پوشه‌هایی که هر اپ مالک آن است آمده است. کیت را هم در همان پوشه نصب کنید و Claude Code را آنجا باز کنید.

**کار روزانه:** درخواست‌ها را فقط به `/coordinate` بگویید. ایجنت هماهنگ‌کننده:
1. **تقسیم:** درخواست را بین اپ‌ها تقسیم می‌کند.
2. **ترتیب:** پیش‌نیازها را مشخص می‌کند. کد مشترک اول، اپ‌هایی که از آن استفاده می‌کنند بعد. پیش‌نیاز در STATUS هر change با `Depends on:` ثبت می‌شود.
3. **نمایش برنامه:** جدول کار هر اپ و ترتیب اجرا را نشان می‌دهد و منتظر تأیید شما می‌ماند.
4. **اجرای موازی:** برای هر change یک ایجنت کارگر در worktree همان اپ در پس‌زمینه اجرا می‌کند، در هر worktree فقط یکی. کارهای بدون پیش‌نیاز همیشه با هم شروع می‌شوند و ترتیب فقط برای پیش‌نیاز واقعی پیشنهاد می‌شود. سقف کارگرهای هم‌زمان با `maxParallel` در فایل workspace تعیین می‌شود (پیش‌فرض ۳).
5. **یک صف سؤال:** همهٔ سؤال‌ها و دروازه‌ها را جمع می‌کند و در یک پیام، دسته‌بندی‌شده بر اساس اپ، با متن کامل، گزینه‌ها و پیشنهاد خودش از شما می‌پرسد. جواب هر سؤال به همان کارگری می‌رسد که پرسیده بود. سؤالی که جلسهٔ قبلی نوشته ولی نپرسیده، در شروع جلسهٔ بعد پرسیده می‌شود.
6. **ارسال یکی‌یکی:** فقط وقتی شما برای یک اپ مشخص بگویید «تمومش کن و بفرست»، ادغام و deploy می‌کند، آن هم یک اپ در هر بار. کارگر تا ادغام و push پیش می‌رود و deploy را خود هماهنگ‌کننده در جلسهٔ اصلی انجام می‌دهد. اگر Claude Code باز هم deploy را بست، در چت مستقیم بنویسید «deploy کن».

**صندوق درخواست‌ها (INBOX.md):** لازم نیست منتظر بمانید تا کار فعلی تمام شود. هر وقت خواستید، در فایل `INBOX.md` کنار فایل workspace زیر «## New» یک خط بنویسید، مثلاً `- [bug] trip: رأی وتو موقع ساختن سفر ذخیره نمی‌شود`. نوع (bug، feature یا change) و نام اپ اختیاری‌اند. هماهنگ‌کننده هر بار که یک کارگر کارش را تمام می‌کند و در پایان هر دور، این فایل را می‌خواند، درخواست‌های تازه را به change تبدیل می‌کند و آن‌ها را به بخش Taken می‌برد. وقتی هیچ کاری در جریان نیست، با `/loop /coordinate continue` هماهنگ‌کننده خودش گاه‌به‌گاه صندوق را نگاه می‌کند.

**دیدن وضعیت همه:** دستور `aipdk board` برای هر اپ شاخه، فایل‌های commit‌نشده، فاصله با main، changeهای فعال و changeهایی را که منتظر پیش‌نیازند نشان می‌دهد.

## ۶-۲. طراحی رابط کاربری (UI/UX)

از نسخهٔ v0.9.0، طراحی رابط کاربری سه لایه دارد:

| حالت | چه زمانی | خروجی |
|---|---|---|
| **جهت طراحی** (direction) | یک بار برای هر محصول | `DESIGN-DIRECTION.md`: حس کلی، رنگ، فونت، چگالی و نمونه‌هایی که دوست دارید، به زبان تصمیم‌های قابل اندازه‌گیری |
| **سیستم طراحی** (system) | یک بار، بعد از جهت طراحی | `DESIGN-SYSTEM.md`: tokenها (رنگ، فاصله، گردی گوشه، سایه) و اجزای پایه |
| **تغییر** (change) | هر تغییر UI | بخش UX در change، نمونهٔ اولیه، سپس کد و بازبینی تصویری |

**پرسش‌های طراحی قبل از طراحی:** ایجنت پیش از طراحی حداکثر ۷ سؤال کوتاه می‌پرسد: چه کسی و در چه موقعیتی از صفحه استفاده می‌کند، مهم‌ترین کار صفحه چیست، کدام داده‌ها اهمیت دارند، چه اپ‌هایی را از نظر ظاهر دوست دارید، چه چیزی را نمی‌پسندید و چه محدودیتی هست. سؤال‌ها بر اساس نوع تغییر از بانک سؤال (`references/design-brief.md`) انتخاب می‌شوند و پاسخ‌ها در بخش «Design brief» مشخصات UX ثبت می‌شود. جواب «نمی‌دانم» هم قابل قبول است و ایجنت پیش‌فرض را پیشنهاد می‌کند.

**ظاهر پیش‌فرض:** مینیمال و به‌روز (`references/visual-minimal.md`)، با قواعد فارسی و راست‌چین، و فهرستی از ظاهرهای تکراری ایجنت‌ها که باید از آن‌ها پرهیز شود (مثل gradient بنفش، کارت درون کارت، سایهٔ سنگین، emoji به‌جای آیکون).

**قبل از کد نمونه، بعد از کد تصویر:** برای تغییرهای مهم، نمونهٔ اولیه (در عرض موبایل و دسکتاپ) ساخته می‌شود و شما تأیید می‌کنید. بعد از پیاده‌سازی، ایجنت از صفحه‌ها در عرض ۳۹۰ و ۱۴۴۰ پیکسل و در حالت روشن و تیره تصویر می‌گیرد و با معیارهای بازبینی مقایسه می‌کند. `code-review` رنگ یا اندازهٔ خارج از tokenها را خطا می‌گیرد.

## ۷. ابزار خط فرمان `aipdk`

در پروژه‌ای که کیت نصب شده، مسیر ابزار `.claude/aipdk/09_TOOLS/aipdk.mjs` است. در monorepo، متغیر `AIPDK_ROOT` را روی پوشه‌ای بگذارید که `delivery/` در آن است.

</div>

| دستور | کار |
|---|---|
| `node <kit>/09_TOOLS/aipdk.mjs init` | ساخت `delivery/` |
| `… new add-2fa --capability auth` | ساخت change جدید از روی template |
| `… list` | کارهای فعال، مرحله و پیشرفت taskها |
| `… show add-2fa` | جزئیات یک change |
| `… validate --all` | بررسی قرارداد، ارجاع‌ها و شرط‌های هر مرحله |
| `… advance add-2fa planned` | تغییر مرحله فقط وقتی شرط مرحلهٔ مقصد برقرار باشد |
| `… archive add-2fa` | پیش‌نمایش ادغام delta در spec (با `--apply` اجرا می‌شود) |
| `… advance add-2fa planned --next "..."` | تغییر مرحله و ثبت گام بعدی (بدون `--next`، گام معمول همان مرحله نوشته می‌شود) |
| `… trace --change add-2fa` | فهرست requirementهای همین change که هیچ تستی نامشان را نمی‌برد |
| `… board --questions` | وضعیت همهٔ اپ‌های یک workspace: changeها، پیش‌نیازهای باز، وضعیت git و متن کامل هر سؤال و دروازه‌ای که منتظر شماست |
| `… note add-2fa --next "..."` | به‌روز کردن گام بعدی بدون تغییر مرحله، مثلاً بعد از deploy |
| `… check-commit --message "..."` | بررسی اینکه پیام commit نام change را دارد (hook اختیاری: `09_TOOLS/hooks/commit-msg`) |

<div dir="rtl">

`validate` مثلاً اجازه نمی‌دهد:
- change با یک سؤال BLOCKING باز وارد مرحلهٔ `clarified` شود؛
- با یک gate باز `approved` شود؛
- taskای بدون ارجاع به requirement وجود داشته باشد؛
- change بدون شواهد تست `shipped` شود.

### مصرف کم توکن

کیت با سه سازوکار context ایجنت را سبک نگه می‌دارد:

1. **پروتکل مشترک** (`05_RULES/COMMON-PROTOCOL.md`): قواعدی که همهٔ skillها رعایت می‌کنند فقط یک بار نوشته شده‌اند و ایجنت آن‌ها را **یک بار در هر جلسه** می‌خواند. هر skill فقط قاعده‌های مخصوص خودش را دارد. در نتیجه حجم skillها حدود ۳۱٪ کم شده است.
2. **اول پیدا کن، بعد بخوان:** اگر پروژه گراف دانش **graphify** داشته باشد (`graphify-out/`)، ایجنت قبل از باز کردن فایل‌ها از گراف می‌پرسد، مثلاً `graphify query "حذف سفر کجا انجام می‌شود؟" --budget 1500`، و فقط فایل‌هایی را می‌خواند که جواب نام برده است. اگر گراف نباشد، جستجوی هدفمند و خواندن بخش مرتبط. خواندن کل پوشه‌ها ممنوع است. ساخت گراف همیشه با تصمیم شماست (`project-bootstrap` پیشنهادش می‌کند).
3. **سقف توکن** برای فایل‌هایی که بارها خوانده می‌شوند:

| فایل | سقف |
|---|---|
| `context.md` هر change | حدود ۱٬۵۰۰ توکن |
| `proposal.md` | حدود ۱٬۲۰۰ توکن |
| لاگ `STATUS.md` | ۱۲ خط |
| spec هر قابلیت | ۲۵ requirement |
| هر ورودی handoff | حدود ۳۰۰ توکن |

`aipdk validate` هنگام عبور از سقف هشدار می‌دهد (با `--strict` خطا). راه‌حل همیشه لینک دادن به‌جای کپی، تقسیم change، یا انتقال جزئیات به فایل جانبی است؛ اطلاعات هرگز خودکار حذف نمی‌شود. سقف‌ها را می‌توانید برای پروژه در `delivery/aipdk.json` تغییر دهید.

## ۸. قواعد طلایی

1. **ساختن شواهد ممنوع است.** نتیجهٔ تست، تأیید یا اجرای ابزار که واقعاً اتفاق نیفتاده، هرگز گزارش نمی‌شود.
2. **FACT از ASSUMPTION جداست.** هر ادعای مهم منبع دارد یا صریحاً فرض اعلام می‌شود.
3. **FATAL با سکوت یا «باشه» رد نمی‌شود.**
4. **specها فقط رفتار منتشرشده را توصیف می‌کنند.** چیزی که هنوز منتشر نشده در delta می‌ماند.
5. **اطلاعات پروژه در skillها نوشته نمی‌شود.** هر پروژه اطلاعات خودش را دارد.

## ۹. سطح بلوغ (صادقانه)

- **۲۱ از ۲۶ skill** یا audit عمیق شده‌اند، یا از skillهای audit‌شده ادغام شده‌اند (روش کامل آن‌ها در `references/` حفظ شده).
- **۴ skill** روی پروژهٔ واقعی آزموده شده‌اند: `deliver`، `change-proposal` و `spec-baseline` روی Trip، و حالت change در `ux-design` روی Planner. یافته‌ها در v0.8.1 تا v0.9.0 اصلاح شده‌اند.
- **حالت‌های جدید v0.9.0** (جهت و سیستم طراحی، `system-review`، ارزیابی امنیت و معماری، `trace`) هنوز در میدان آزموده نشده‌اند.
- گذشتن از validate یعنی ساختار درست است و هیچ روش، gate یا مرحله‌ای در ادغام گم نشده، نه اینکه نتیجهٔ کار در دنیای واقعی تضمین شده باشد. جزئیات در `SKILL-COVERAGE-v0.10.4.md`.

## ۱۰. سؤال‌های رایج

**آیا برای هر تغییر کوچکی باید change بسازم؟**
نه. اصلاح تایپو، فرمت، ارتقای وابستگی بدون تغییر رفتار، یا تغییر فقط در مستندات را در پیام commit ثبت کنید. change برای تغییر **رفتار** است.

**کیت خیلی سنگین نیست؟**
تغییر کم‌ریسک بدون gate FATAL مسیر سبک دارد: انتشار «light»، تصمیم در حد «یک خط لاگ»، و بدون سند اضافه. skillهای ادغام‌شده هم حالت کوچک و کامل دارند؛ مثلاً `requirements` برای یک فیچر فقط فهرست requirement می‌دهد و برای محصول جدید PRD کامل.

**چند ایجنت موازی کار کنند؟**
هر ایجنت روی change خودش. در monorepo هر اپ `delivery/` جدا دارد، و change یک اپ هرگز در پوشهٔ اپ دیگر ساخته نمی‌شود.

**از نسخهٔ قبلی به‌روزرسانی کرده‌ام؛ skillهای قدیمی چه می‌شوند؟**
نصب دوباره با `-Force` یا `--force` skillهای قدیمی را که در رسید نصب ثبت شده‌اند پاک می‌کند. پوشهٔ `delivery/` پروژه دست نمی‌خورد.

**skillها را چطور تغییر دهم؟**
فقط فایل‌های `02_SKILLS/` را ویرایش کنید، سپس `node 09_TOOLS/build.mjs` و `node 09_TOOLS/validate.mjs` را اجرا کنید. فایل‌های `08_ADAPTERS/CLAUDE_CODE_LAYER/` خودکار ساخته می‌شوند. دستی ویرایششان نکنید.

</div>
