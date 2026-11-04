# مقایسهٔ AIPDK با روش‌های دیگر توسعهٔ مبتنی بر Spec

مقایسهٔ AIPDK با OpenSpec، Spec Kit گیت‌هاب، Kiro آمازون، Tessl و BMAD Method. تاریخ بررسی: نوامبر ۲۰۲۶، بر پایهٔ نسخهٔ v0.13.1 کیت.

نسخهٔ تصویری همین مقایسه (با شناسنامهٔ هر روش و راهنمای انتخاب): [صفحهٔ مقایسه](https://claude.ai/artifact/HSzJaFnBYrwLm8txqsJ39M). این صفحه خصوصی است و فقط کسانی که مالک با آن‌ها به اشتراک گذاشته باشد بازش می‌کنند؛ متن کامل همین‌جاست.

نشانه‌ها: «دارد» یعنی قابلیت کامل و رسمی؛ «بخشی» یعنی محدود یا با تنظیم دستی؛ «ندارد» یعنی در محصول نیست؛ «؟» یعنی منابع با هم نمی‌خوانند.

## جدول مقایسه

| معیار | AIPDK | OpenSpec | Spec Kit | Kiro | Tessl | BMAD Method |
|---|---|---|---|---|---|---|
| نوع محصول | plugin برای Claude Code با ۲۶ skill، CLI `aipdk`، hook و کارگر موازی | CLI و دستورهای اسلش | CLI `specify` با قالب و دستور اسلش | IDE تجاری بر پایهٔ VS Code، به‌اضافهٔ CLI | از ۲۰۲۶ رجیستری skill؛ چارچوب spec در بتای بسته | ایجنت‌های نقش‌دار و گردش کار چابک |
| مجوز و هزینه | خصوصی، رایگان | MIT، رایگان | MIT، رایگان | رایگان ۵۰ اعتبار؛ Pro حدود ۲۰، Pro+ حدود ۴۰، Power حدود ۲۰۰ دلار (؟) | رجیستری رایگان؛ قیمت سازمانی اعلام نشده | MIT، رایگان |
| دستیارهای پشتیبانی‌شده | Claude Code (plugin)، Codex (کپی) | بیش از ۲۵ ابزار | ده‌ها ایجنت | فقط Kiro | هر ایجنتی که skill بخواند | اغلب IDEها و ایجنت‌ها |
| چرخهٔ اصلی | proposed → clarified → approved → planned → implementing → verifying → shipped → archive | propose → apply → archive | constitution → specify → clarify → plan → tasks → analyze → implement | requirements → design → tasks | spec اول، بازبینی انسان، بعد کد | brief → PRD → architecture → stories → dev → QA |
| تکامل spec (delta) | دارد: ADDED / MODIFIED / REMOVED و ادغام در بایگانی | دارد: همان الگو | بخشی: هر قابلیت پوشهٔ خودش | بخشی: ادغام دستی | دارد: spec منبع اصلی (موتور بازتولید در بتای بسته) | بخشی: خرد کردن PRD و معماری |
| پروژهٔ موجود | دارد (`spec-baseline`) | دارد | بخشی | دارد | بخشی | دارد |
| قواعد پروژه | دارد: قرارداد SPEC-CHANGE و CLAUDE.md | بخشی: `project.md` | دارد: `constitution.md` | دارد: steering | دارد: skill نسخه‌دار | دارد |
| نقش‌ها | دارد: هشت پرسونا | ندارد | ندارد | بخشی: ایجنت سفارشی | ندارد | دارد: قلب روش (؟ ادغام نقش‌ها در v6) |
| دروازهٔ تأیید انسانی | دارد: FATAL و QUALITY؛ deploy فقط با دستور مالک | بخشی | بخشی: clarify و analyze | بخشی | بخشی | بخشی |
| اجرای خودکار قواعد | دارد: hook و validate | بخشی: `openspec validate` | ندارد | دارد: agent hooks | بخشی: امتیاز Snyk | ندارد |
| ردگیری نیاز تا تست | دارد: `REQ-*` و `aipdk trace` | بخشی | بخشی | بخشی: EARS | بخشی | بخشی |
| بازبینی امنیت | دارد: ASVS و CWE | ندارد | ندارد | بخشی | بخشی | بخشی |
| چند اپ و کارگر موازی | دارد: تا ۶ کارگر و وابستگی بین اپ‌ها | ندارد | ندارد | بخشی | ندارد | بخشی: پشت سر هم |
| صندوق درخواست و تلگرام | دارد | ندارد | ندارد | ندارد | ندارد | ندارد |
| حساب مصرف توکن | دارد | ندارد | ندارد | بخشی: اعتبار حساب | ندارد | ندارد |
| مهارت‌های RAG | دارد: شش مهارت | ندارد | ندارد | ندارد | بخشی | بخشی |
| جامعه | یک نگهدارنده | بزرگ، حدود ۴۴ هزار ستاره | بسیار بزرگ | پشتیبانی AWS | بیش از ۳۰۰۰ skill | فعال |
| سختی یادگیری | زیاد (راهنمای فارسی) | کم | متوسط | کم | متوسط | زیاد |
| زبان فارسی | دارد | ندارد | ندارد | ندارد | ندارد | بخشی |

## کدام را کی انتخاب کنیم
- **چند اپ، یک مالک، کار موازی:** AIPDK؛ بقیه هماهنگ‌کنندهٔ چنداپی، دروازهٔ deploy و اجرای خودکار قواعد را با هم ندارند.
- **پروژهٔ موجود، تیم کوچک، ابزارهای مختلف:** OpenSpec؛ سبک‌ترین راه با همان الگوی delta.
- **قابلیت تازه با قواعد سفت پروژه:** Spec Kit؛ قانون اساسی و مراحل clarify و analyze.
- **تیمی که یک IDE آماده می‌خواهد:** Kiro، اگر قفل شدن در محیط و هزینهٔ اعتباری پذیرفتنی باشد.
- **ساختن کتابخانهٔ skill برای ایجنت‌ها:** Tessl؛ امروز بیشتر رجیستری skill است.
- **پروژهٔ بزرگ با شبیه‌سازی تیم:** BMAD Method؛ PRD و معماری مفصل و نقش‌های جدا.

## جمع‌بندی برای AIPDK
- **جلوتر در:** کنترل و عملیات؛ hook، دروازه‌ها، هماهنگ‌کنندهٔ چنداپی، تلگرام و حساب توکن.
- **ضعف‌ها:** پیچیدگی، نبود جامعه، وابستگی به Claude Code.
- **ایده‌های قابل برداشتن:** «قانون اساسی» یک‌صفحه‌ای Spec Kit برای شروع پروژهٔ تازه؛ حالت سبک OpenSpec (فقط پیشنهاد، اجرا، بایگانی) برای تغییرهای کوچک.

## منابع
- OpenSpec: [dev.to](https://dev.to/recca0120/openspec-make-ai-coding-assistants-follow-a-spec-not-just-guess-22dp)، [agentic-ai docs](https://agentic-ai.readthedocs.io/en/latest/Standards/openspec/)، [landscape.jimmysong.io](https://landscape.jimmysong.io/projects/openspec/)
- Spec Kit: [plannotator](https://docs.plannotator.ai/frameworks/github-spec-kit)، [Augment Code](https://www.augmentcode.com/guides/github-spec-kit-practical-guide-sdd-workflow)، [dev.to](https://dev.to/x4nent/github-spec-kit-deep-dive-spec-driven-development-the-constitution-speckit-slash-commands-1m71)
- Kiro: [dev.to](https://dev.to/pickuma/amazon-kiro-review-awss-spec-driven-agentic-ide-in-2026-4f48)، [tooldirectory.ai](https://tooldirectory.ai/tools/kiro)، [lushbinary](https://lushbinary.com/blog/kiro-ide-developer-guide-specs-hooks-agents-pricing/)
- Tessl: [CodeMySpec](https://codemyspec.com/blog/tessl-review)، [tessl registry](https://tessl.io/registry/tessl-labs/spec-driven-development)، [rywalker.com](https://rywalker.com/research/tessl)
- BMAD: [Augment Code](https://www.augmentcode.com/guides/bmad-method-ai-development)، [CodeMySpec](https://codemyspec.com/blog/bmad-method-explained)، [BMAD agents](https://www.mintlify.com/bmad-code-org/BMAD-METHOD/reference/agents/overview)

بیشتر منابع وب ثانویه‌اند؛ پیش از تصمیم مهم، قیمت و وضعیت هر محصول را در سایت رسمی‌اش بررسی کنید.
