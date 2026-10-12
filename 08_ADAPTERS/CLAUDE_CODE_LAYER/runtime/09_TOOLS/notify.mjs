// Telegram notifications, a phone inbox, and usage-limit status for the coordinator (SPEC-CHANGE-CONTRACT §16).
// Zero dependencies; Node >= 18 (global fetch). The bot token and chat id come only from the environment:
//   AIPDK_TELEGRAM_TOKEN   bot token from BotFather (set by the owner; never read, printed or stored by an agent)
//   AIPDK_TELEGRAM_CHAT    the owner's chat id (from `aipdk notify whoami`)
// Without them every command is a no-op that says so, so nothing breaks where Telegram is not set up.
// Optional, for voice requests (speech to text with Whisper on Cloudflare Workers AI):
//   AIPDK_CF_ACCOUNT_ID    the Cloudflare account id
//   AIPDK_CF_AI_TOKEN      an API token limited to Workers AI (set by the owner; never read, printed or stored by an agent)
//   AIPDK_STT_LANGUAGE     language of the voice messages (default fa)
//   AIPDK_SHAPE            "off" files the bare transcript instead of shaping it into [kind] app: title (SHAPE_MODEL)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// ---------- Telegram ----------
export const telegramConfig = (env = process.env) => ({ token: env.AIPDK_TELEGRAM_TOKEN || null, chat: env.AIPDK_TELEGRAM_CHAT || null });

async function tg(cfg, method, body, fetchImpl = fetch) {
  const res = await fetchImpl(`https://api.telegram.org/bot${cfg.token}/${method}`, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body ?? {}),
  });
  const json = await res.json().catch(() => ({ ok: false, description: `HTTP ${res.status}` }));
  if (!json.ok) throw new Error(`telegram ${method} failed: ${json.description ?? 'unknown error'}`); // never echoes the token
  return json.result;
}

/** Send a message to the owner. Long texts are cut to Telegram's limit. */
export async function sendTelegram(text, { env = process.env, fetchImpl = fetch } = {}) {
  const cfg = telegramConfig(env);
  if (!cfg.token || !cfg.chat) return { sent: false, reason: 'telegram not configured (AIPDK_TELEGRAM_TOKEN / AIPDK_TELEGRAM_CHAT)' };
  await tg(cfg, 'sendMessage', { chat_id: cfg.chat, text: String(text).slice(0, 4000), disable_web_page_preview: true }, fetchImpl);
  return { sent: true };
}

// ---------- Voice requests: speech to text ----------
export const sttConfig = (env = process.env) => ({ account: env.AIPDK_CF_ACCOUNT_ID || null, token: env.AIPDK_CF_AI_TOKEN || null, language: env.AIPDK_STT_LANGUAGE || 'fa' });
export const STT_MODEL = '@cf/openai/whisper-large-v3-turbo';
export const STT_MAX_SECONDS = 300; // longer voices are refused, so one message cannot spend the daily free allocation

/** Download a Telegram voice or audio file and transcribe it. Returns { text } or { error } (errors never carry a token). */
export async function transcribeVoice(cfg, media, { env = process.env, fetchImpl = fetch } = {}) {
  const stt = sttConfig(env);
  if (!stt.account || !stt.token) return { error: 'not-configured' };
  if ((media.duration ?? 0) > STT_MAX_SECONDS) return { error: 'too-long' };
  try {
    const file = await tg(cfg, 'getFile', { file_id: media.file_id }, fetchImpl);
    const dl = await fetchImpl(`https://api.telegram.org/file/bot${cfg.token}/${file.file_path}`);
    if (!dl.ok) return { error: `download HTTP ${dl.status}` };
    const audio = Buffer.from(await dl.arrayBuffer()).toString('base64');
    const res = await fetchImpl(`https://api.cloudflare.com/client/v4/accounts/${stt.account}/ai/run/${STT_MODEL}`, {
      method: 'POST', headers: { Authorization: `Bearer ${stt.token}`, 'content-type': 'application/json' },
      body: JSON.stringify({ audio, language: stt.language, vad_filter: true }),
    });
    const json = await res.json().catch(() => ({}));
    const text = String(json.result?.text ?? '').trim();
    if (!res.ok || !json.success) return { error: `speech to text HTTP ${res.status}` };
    return text ? { text } : { error: 'empty' };
  } catch {
    return { error: 'failed' }; // the message of a fetch error can contain the download URL, which carries the bot token
  }
}

export const SHAPE_MODEL = '@cf/openai/gpt-oss-120b';
export const REQUEST_KINDS = ['bug', 'feature', 'change'];
const LANGUAGE_NAMES = { fa: 'Persian (Farsi)', en: 'English', ar: 'Arabic', de: 'German', fr: 'French', es: 'Spanish', tr: 'Turkish' };

/**
 * Turn a voice transcript into an inbox request with a text model on the same Workers AI account:
 * { kind, app, title, details } with kind in REQUEST_KINDS or '', app one of `apps` ({ name, about }) or ''.
 * Returns null when it cannot (not set up, AIPDK_SHAPE=off, HTTP error, bad JSON, no title); the caller then files the transcript as it is.
 */
export async function shapeRequest(transcript, apps = [], { env = process.env, fetchImpl = fetch } = {}) {
  const stt = sttConfig(env);
  if (!stt.account || !stt.token || env.AIPDK_SHAPE === 'off') return null;
  const names = apps.map((a) => a.name);
  const system = [
    'You turn a voice-message transcript into one request for a software team\'s inbox.',
    `Write title and details in ${LANGUAGE_NAMES[stt.language] ?? `the language with code "${stt.language}"`}, the language of the transcript, never in English unless that is it; keep every name exactly as written.`,
    'Return only JSON: {"kind": "bug"|"feature"|"change"|"", "app": one of the app ids below or "", "title": string, "details": string}.',
    'kind: bug = something is broken; feature = a new capability; change = altering something that exists; "" if unclear. If the speaker names the kind, use it.',
    'app: the app the request is about, from this list (id: what it is); "" if unclear:',
    ...(apps.length ? apps.map((a) => `${a.name}${a.about ? `: ${a.about}` : ''}`) : ['(no list: use "")']),
    'title: one short clear sentence saying what is wanted, spelling fixed, without filler such as "add this to the inbox" and without the kind or app name.',
    'details: the remaining specifics as clear sentences, keeping every fact and name from the transcript and inventing nothing; "" if the title says it all.',
  ].join('\n');
  try {
    const res = await fetchImpl(`https://api.cloudflare.com/client/v4/accounts/${stt.account}/ai/run/${SHAPE_MODEL}`, {
      method: 'POST', headers: { Authorization: `Bearer ${stt.token}`, 'content-type': 'application/json' },
      body: JSON.stringify({ messages: [{ role: 'system', content: system }, { role: 'user', content: transcript }], max_tokens: 1500, temperature: 0.1, response_format: { type: 'json_object' } }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok || json.success === false) return null;
    const content = json.result?.choices?.[0]?.message?.content ?? json.result?.response;
    const o = typeof content === 'string' ? JSON.parse(content.trim().replace(/^```(?:json)?\s*|\s*```$/g, '')) : content;
    const one = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();
    const title = one(o?.title).replace(/^[-/\s]+/, '');
    if (!title) return null;
    return { kind: REQUEST_KINDS.includes(o.kind) ? o.kind : '', app: names.includes(o.app) ? o.app : '', title, details: one(o.details) };
  } catch {
    return null;
  }
}

export const VOICE_TEXT_LABEL = 'متن ویس:';
/** The inbox text of a shaped voice request: "[kind] app: title (from voice)", then the details and the transcript as its lines. */
export function voiceRequest(shaped, transcript) {
  const head = `${shaped.kind ? `[${shaped.kind}] ` : ''}${shaped.app ? `${shaped.app}: ` : ''}${shaped.title} ${VOICE_MARK}`;
  return [head, ...(shaped.details ? [`  ${shaped.details}`] : []), `  ${VOICE_TEXT_LABEL} ${transcript}`].join('\n');
}

/** Recent chats that wrote to the bot, so the owner can find their chat id. */
export async function whoami({ env = process.env, fetchImpl = fetch } = {}) {
  const cfg = telegramConfig(env);
  if (!cfg.token) return { configured: false, chats: [] };
  const updates = await tg(cfg, 'getUpdates', { timeout: 0 }, fetchImpl);
  const chats = new Map();
  for (const u of updates) { const m = u.message ?? u.edited_message; if (m?.chat) chats.set(String(m.chat.id), m.chat.first_name ?? m.chat.title ?? ''); }
  return { configured: true, chats: [...chats].map(([id, name]) => ({ id, name })) };
}

/** The bot's command menu (the "Menu" button in Telegram). Bump MENU_VERSION when it changes. */
export const MENU = [
  { command: 'new', description: 'ثبت درخواست تازه (باگ، قابلیت، تغییر) در صندوق' },
  { command: 'go', description: 'شروع یک دور هماهنگ‌کننده: برداشتن صندوق و راه انداختن کارگرها' },
  { command: 'progress', description: 'قدم‌های آخر هماهنگ‌کننده و کارگرهای فعال (بدون مصرف توکن)' },
  { command: 'questions', description: 'سؤال‌ها و دروازه‌هایی که منتظر پاسخ شما هستند' },
  { command: 'status', description: 'وضعیت اپ‌ها و کارهای فعال' },
  { command: 'limits', description: 'مصرف پنجرهٔ ۵ ساعته و هفتگی' },
  { command: 'help', description: 'راهنمای دستورها' },
];
export const MENU_VERSION = 4;
export const HELP_TEXT = [
  'دستورها (از دکمهٔ Menu هم می‌شود انتخاب کرد):',
  ...MENU.map((c) => `/${c.command} — ${c.description}`),
  '',
  'با /new نوع درخواست را انتخاب می‌کنید و بعد متنش را می‌نویسید؛ «/new متن» هم یک‌جا ثبت می‌کند.',
  'با /progress قدم‌های آخر هماهنگ‌کننده و کارگرهای فعال را می‌بینید؛ توکن مصرف نمی‌کند.',
  'با /go یک دور هماهنگ‌کننده روی کامپیوتر شروع می‌شود: درخواست‌های صندوق را برمی‌دارد و کارگرها را راه می‌اندازد؛ ادغام، deploy و کار روی تولید فقط در نشست خودتان.',
  'هر متن دیگری که بنویسید هم به‌عنوان درخواست تازه در صندوق ثبت می‌شود؛ پیام صوتی هم، اگر تبدیل گفتار به متن روی کامپیوتر تنظیم شده باشد: نوع درخواست و اپ از روی حرفتان حدس زده می‌شود و متن مرتب‌شده همراه متن خود ویس ثبت می‌شود.',
  'پاسخ سؤال‌ها و تأیید دروازه‌ها فقط در نشست هماهنگ‌کننده است، نه اینجا.',
].join('\n');

/** Set the bot's command menu once per MENU_VERSION (state in .aipdk-telegram.json). */
export async function ensureMenu({ dir, env = process.env, fetchImpl = fetch, force = false }) {
  const cfg = telegramConfig(env);
  if (!cfg.token || !cfg.chat) return { configured: false, set: false };
  const st = readState(dir);
  if (!force && st.menu === MENU_VERSION) return { configured: true, set: false };
  await tg(cfg, 'setMyCommands', { commands: MENU }, fetchImpl);
  st.menu = MENU_VERSION;
  writeState(dir, st);
  return { configured: true, set: true };
}

const stateFile = (dir) => path.join(dir, '.aipdk-telegram.json');
const readState = (dir) => { try { return JSON.parse(fs.readFileSync(stateFile(dir), 'utf8')); } catch { return {}; } };
const writeState = (dir, s) => fs.writeFileSync(stateFile(dir), JSON.stringify(s, null, 2) + '\n');

/**
 * New messages from the owner's chat only. Plain text becomes an inbox request (via addInbox);
 * "/status", "/limits", "/questions" and "/help" (or "/start") return a reply; "/new" asks the kind, then the text,
 * and files it as "[kind] text"; a voice is transcribed and shaped into "[kind] app: title" (apps: the workspace members); "/go" starts a headless coordinator round (the go callback); everything from other chats is ignored.
 */
// "/new": choose a kind, then write the request; it goes to the inbox as "[kind] text".
export const KINDS = [
  { label: '🐞 باگ', tag: 'bug' },
  { label: '✨ قابلیت تازه', tag: 'feature' },
  { label: '🔧 تغییر', tag: 'change' },
  { label: '📝 بدون نوع', tag: '' },
];
const CANCEL = 'انصراف';
const KIND_KEYBOARD = { keyboard: [[{ text: KINDS[0].label }, { text: KINDS[1].label }], [{ text: KINDS[2].label }, { text: KINDS[3].label }], [{ text: CANCEL }]], one_time_keyboard: true, resize_keyboard: true };
const NO_KEYBOARD = { remove_keyboard: true };
export const NO_TEXT = 'فقط متن ثبت می‌شود: پیام صوتی، عکس یا فایل بدون توضیح در صندوق ثبت نشد. لطفاً درخواست را به‌صورت متن بفرستید (یا با /new).';
export const VOICE_FAILED = 'پیام صوتی به متن تبدیل نشد و در صندوق ثبت نشد. لطفاً دوباره بفرستید یا درخواست را به‌صورت متن بنویسید.';
export const VOICE_TOO_LONG = `پیام صوتی بیشتر از ${STT_MAX_SECONDS / 60} دقیقه است و ثبت نشد. لطفاً کوتاه‌تر بفرستید.`;
export const VOICE_MARK = '(از پیام صوتی)';

export async function pullTelegram({ dir, addInbox, status, limits, questions = () => 'سؤال یا دروازهٔ بازی منتظر شما نیست.', go = () => 'این دستور اینجا فعال نیست.', progress = () => 'این دستور اینجا فعال نیست.', apps = [], wait = 0, env = process.env, fetchImpl = fetch }) {
  const cfg = telegramConfig(env);
  if (!cfg.token || !cfg.chat) return { configured: false, added: [], replies: 0 };
  const st = readState(dir);
  const updates = await tg(cfg, 'getUpdates', { offset: (st.offset ?? 0), timeout: wait }, fetchImpl);
  const added = [];
  let replies = 0;
  const send = async (text, markup) => { await tg(cfg, 'sendMessage', { chat_id: cfg.chat, text: String(text).slice(0, 4000), ...(markup ? { reply_markup: markup } : {}) }, fetchImpl); };
  const file = async (text) => {
    const line = addInbox(text);
    added.push(line);
    await send(`ثبت شد در صندوق درخواست‌ها:\n${line}`, NO_KEYBOARD);
  };
  for (const u of updates) {
    st.offset = u.update_id + 1;
    writeState(dir, st); // an update is handled once, even if a later one fails
    const m = u.message;
    if (!m || String(m.chat?.id) !== String(cfg.chat)) continue;
    // A voice, photo or file carries no text: its caption is the request; a voice without one is transcribed when
    // speech to text is set up; otherwise say so instead of dropping it.
    let raw = (typeof m.text === 'string' ? m.text : typeof m.caption === 'string' ? m.caption : '').trim();
    const media = m.voice ?? m.audio;
    if (!raw && media && sttConfig(env).token) {
      const t = await transcribeVoice(cfg, media, { env, fetchImpl });
      if (!t.text) { await send(t.error === 'too-long' ? VOICE_TOO_LONG : VOICE_FAILED); replies++; continue; }
      const said = t.text.replace(/^\/+/, ''); // a transcript is never a command
      const shaped = await shapeRequest(said, apps, { env, fetchImpl });
      if (!shaped) raw = `${said} ${VOICE_MARK}`;
      else {
        // a kind chosen with /new before the voice wins over the guessed one
        if (typeof st.pending === 'string' && st.pending.startsWith('tag:')) shaped.kind = st.pending.slice(4) || shaped.kind;
        delete st.pending;
        await file(voiceRequest(shaped, said));
        writeState(dir, st);
        continue;
      }
    }
    if (!raw) {
      if (typeof m.text !== 'string') { await send(NO_TEXT); replies++; }
      continue;
    }
    if (raw.startsWith('/')) {
      const cmd = raw.split(/\s/)[0].replace(/@\S+/, '').toLowerCase(); // "/status@MyBot" from the menu
      const rest = raw.slice(raw.split(/\s/)[0].length).trim();
      delete st.pending; // any command ends a half-done /new
      if (cmd === '/new') {
        if (rest) await file(rest);
        else { st.pending = 'kind'; await send('نوع درخواست را انتخاب کنید:', KIND_KEYBOARD); replies++; }
      } else {
        const reply = cmd === '/status' ? status() : cmd === '/limits' ? limits() : cmd === '/questions' ? questions() : cmd === '/go' ? go() : cmd === '/progress' ? progress() : HELP_TEXT;
        await send(reply);
        replies++;
      }
      writeState(dir, st);
      continue;
    }
    if (raw === CANCEL) { delete st.pending; await send('ثبت درخواست لغو شد.', NO_KEYBOARD); replies++; writeState(dir, st); continue; }
    if (st.pending === 'kind') {
      const k = KINDS.find((x) => x.label === raw);
      if (k) { st.pending = `tag:${k.tag}`; await send('متن درخواست را بنویسید (کدام اپ و چه چیزی):', { force_reply: true, input_field_placeholder: 'مثلاً: سفر — دکمهٔ ذخیره کار نمی‌کند' }); replies++; writeState(dir, st); continue; }
      delete st.pending; // typed text instead of choosing: take it as the request
      await file(raw);
      writeState(dir, st);
      continue;
    }
    if (typeof st.pending === 'string' && st.pending.startsWith('tag:')) {
      const tag = st.pending.slice(4);
      delete st.pending;
      await file(tag ? `[${tag}] ${raw}` : raw);
      writeState(dir, st);
      continue;
    }
    await file(raw);
  }
  writeState(dir, st);
  return { configured: true, added, replies };
}

// ---------- progress of the coordinator (no model call: reads local transcripts) ----------
const projectDirOf = (dir, projectsDir) => path.join(projectsDir, path.resolve(dir).replace(/[^a-zA-Z0-9]/g, '-'));
const hhmm = (iso) => { const d = new Date(iso); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };

/** The last steps of a transcript: tool descriptions and short assistant texts, newest last. */
export function transcriptSteps(file, n = 8) {
  const steps = [];
  let text = '';
  try { text = fs.readFileSync(file, 'utf8'); } catch { return steps; }
  for (const line of text.split('\n')) {
    if (!line) continue;
    let r; try { r = JSON.parse(line); } catch { continue; }
    const c = r.message?.content;
    if (r.type !== 'assistant' || !Array.isArray(c)) continue;
    for (const x of c) {
      if (x.type === 'tool_use') {
        const what = x.name === 'Agent' ? `کارگر: ${x.input?.description ?? ''}` : (x.input?.description ?? (x.name === 'Bash' ? '' : `${x.name} ${path.basename(String(x.input?.file_path ?? x.input?.pattern ?? ''))}`));
        if (what.trim()) steps.push({ at: r.timestamp, text: cut(String(what).replace(/\s+/g, ' '), 110) });
      } else if (x.type === 'text' && x.text?.trim()) steps.push({ at: r.timestamp, text: `«${cut(x.text.replace(/\s+/g, ' '), 140)}»` });
    }
  }
  return steps.slice(-n);
}

/** Workers of the newest coordinator session that wrote in the last `activeMinutes`: { desc, file }. */
export function activeWorkers({ dir, projectsDir = path.join(os.homedir(), '.claude', 'projects'), now = Date.now(), activeMinutes = 10 } = {}) {
  const pdir = projectDirOf(dir, projectsDir);
  let sessions = [];
  try { sessions = fs.readdirSync(pdir).filter((f) => f.endsWith('.jsonl')).map((f) => ({ f: path.join(pdir, f), t: fs.statSync(path.join(pdir, f)).mtimeMs })).sort((a, b) => b.t - a.t); } catch { return []; }
  if (!sessions.length) return [];
  const sub = path.join(sessions[0].f.replace(/\.jsonl$/, ''), 'subagents');
  let files = [];
  try { files = fs.readdirSync(sub).filter((f) => f.endsWith('.jsonl')).map((f) => ({ f: path.join(sub, f), t: fs.statSync(path.join(sub, f)).mtimeMs })).filter((w) => now - w.t <= activeMinutes * 60000); } catch { return []; }
  return files.map((w) => {
    let desc = path.basename(w.f, '.jsonl');
    try { desc = JSON.parse(fs.readFileSync(w.f.replace(/\.jsonl$/, '.meta.json'), 'utf8')).description ?? desc; } catch { /* keep id */ }
    return { desc, file: w.f };
  });
}

/** Persian progress report of the newest coordinator session of a workspace folder and its active workers. */
export function progressText({ dir, projectsDir = path.join(os.homedir(), '.claude', 'projects'), now = Date.now(), activeMinutes = 10, goRunning = false } = {}) {
  const pdir = projectDirOf(dir, projectsDir);
  let sessions = [];
  try { sessions = fs.readdirSync(pdir).filter((f) => f.endsWith('.jsonl')).map((f) => ({ f: path.join(pdir, f), t: fs.statSync(path.join(pdir, f)).mtimeMs })).sort((a, b) => b.t - a.t); } catch { /* none */ }
  if (!sessions.length) return 'هنوز فعالیتی از هماهنگ‌کننده ثبت نشده است.';
  const s = sessions[0];
  const idle = Math.round((now - s.t) / 60000);
  const lines = [goRunning ? 'دور پس‌زمینه (/go) در حال اجراست.' : idle <= activeMinutes ? 'هماهنگ‌کننده فعال است.' : `هماهنگ‌کننده ${idle} دقیقه است کاری نکرده.`, '', 'قدم‌های آخر هماهنگ‌کننده:'];
  for (const st of transcriptSteps(s.f, 8)) lines.push(`${hhmm(st.at)}  ${st.text}`);
  const workers = activeWorkers({ dir, projectsDir, now, activeMinutes });
  for (const w of workers) {
    lines.push('', `کارگر فعال: ${w.desc}`);
    for (const st of transcriptSteps(w.file, 4)) lines.push(`${hhmm(st.at)}  ${st.text}`);
  }
  if (!workers.length) lines.push('', 'کارگری در ۱۰ دقیقهٔ اخیر کار نکرده است.');
  return lines.join('\n');
}

// ---------- items waiting on the owner ----------
const cut = (s, n) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

/** Open questions and gates of a workspace board, one key and one line each (member first). */
export function ownerItems(board) {
  const items = [];
  for (const m of board.members) for (const c of m.changes) {
    for (const q of c.open.questions) items.push({ key: `${m.name}/${c.id}/${q.id}`, line: `- ${m.name} · ${c.id} · ${q.id} (${q.cls}): ${cut(q.text, 220)}` });
    for (const g of c.open.gates) items.push({ key: `${m.name}/${c.id}/${g.id}`, line: `- ${m.name} · ${c.id} · ${g.id} (${g.sev}): ${cut(g.text, 220)}` });
  }
  return items;
}

export function ownerMessage(items, { fresh = items } = {}) {
  if (!items.length) return 'سؤال یا دروازهٔ بازی منتظر شما نیست.';
  const head = fresh.length === items.length ? `منتظر پاسخ شما: ${items.length} مورد` : `منتظر پاسخ شما: ${fresh.length} مورد تازه (در کل ${items.length})`;
  return [head, ...fresh.map((i) => i.line), '', 'پاسخ را در نشست هماهنگ‌کننده بدهید، نه در تلگرام. دستور /questions همهٔ موارد باز را نشان می‌دهد.'].join('\n');
}

/** Items not sent before; `next` is the set to remember (closed items drop out, so one that reopens is sent again). */
export function ownerAlert(items, sent = []) {
  const known = new Set(sent);
  const fresh = items.filter((i) => !known.has(i.key));
  return { send: fresh.length > 0, text: fresh.length ? ownerMessage(items, { fresh }) : '', next: items.map((i) => i.key) };
}
export function ownerState(dir) { return readState(dir).owner ?? []; }
export function saveOwnerState(dir, keys) { const st = readState(dir); st.owner = keys; writeState(dir, st); }

// ---------- usage and limits ----------
const HOUR = 3600e3;
export const SESSION_WINDOW = 5 * HOUR;
export const WEEK_WINDOW = 7 * 24 * HOUR;
const LIMIT_RE = /hit your (session|weekly|usage|opus|5-hour) limit[^"\\\n]*?resets ([^"\\\n()]+?)(?:\s*\(|["\\\n]|$)/i;

/** All Claude Code transcripts (main and sub-agent) touched in the last `days`. */
export function transcriptFiles(projectsDir = path.join(os.homedir(), '.claude', 'projects'), { days = 16, now = Date.now() } = {}) {
  const out = [];
  const walk = (d, depth) => {
    if (depth > 4 || !fs.existsSync(d)) return;
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p, depth + 1);
      else if (e.name.endsWith('.jsonl')) { try { if (now - fs.statSync(p).mtimeMs <= days * 24 * HOUR) out.push(p); } catch { /* gone */ } }
    }
  };
  walk(projectsDir, 0);
  return out;
}

/** Usage events (one per model response) and limit-hit events, from transcripts. Numbers and times only. */
export function readUsage(files) {
  const calls = [], hits = [], seen = new Set();
  for (const f of files) {
    let text;
    try { text = fs.readFileSync(f, 'utf8'); } catch { continue; }
    for (const line of text.split('\n')) {
      if (!line) continue;
      if (line.includes('limit') && LIMIT_RE.test(line)) {
        let r; try { r = JSON.parse(line); } catch { r = null; }
        const m = LIMIT_RE.exec(line);
        const t = Date.parse(r?.timestamp ?? '');
        // only the API's own rate-limit error is a hit; quotes of it in notifications and summaries are not
        const real = r?.type === 'assistant' && (r.isApiErrorMessage === true || r.error === 'rate_limit');
        if (real && m && !Number.isNaN(t)) hits.push({ t, kind: /weekly/i.test(m[1]) ? 'weekly' : 'session', resets: m[2].trim() });
        continue;
      }
      if (!line.includes('"usage"')) continue;
      let r; try { r = JSON.parse(line); } catch { continue; }
      const u = r?.message?.usage;
      if (r?.type !== 'assistant' || !u || r.message.model === '<synthetic>') continue;
      const id = r.message.id ?? r.uuid;
      if (seen.has(id)) continue;
      seen.add(id);
      const t = Date.parse(r.timestamp ?? '');
      if (Number.isNaN(t)) continue;
      calls.push({ t, input: u.input_tokens ?? 0, output: u.output_tokens ?? 0, cacheWrite: u.cache_creation_input_tokens ?? 0, cacheRead: u.cache_read_input_tokens ?? 0 });
    }
  }
  // the same hit is repeated in several places of a transcript: keep one per kind per 10 minutes
  hits.sort((a, b) => a.t - b.t);
  const uniq = [];
  for (const h of hits) if (!uniq.some((x) => x.kind === h.kind && Math.abs(x.t - h.t) < 10 * 60e3)) uniq.push(h);
  return { calls: calls.sort((a, b) => a.t - b.t), hits: uniq };
}

/** A rough "cost-like" weight: new tokens count fully, cache reads at a tenth (they are much cheaper). */
export const weight = (c) => c.input + c.output + c.cacheWrite + c.cacheRead / 10;
const median = (xs) => { if (!xs.length) return null; const s = [...xs].sort((a, b) => a - b); return s[Math.floor(s.length / 2)]; };

/** Session blocks: a block starts with the first call after the previous block ended and lasts 5 hours. */
export function sessionBlocks(calls, size = SESSION_WINDOW) {
  const blocks = [];
  for (const c of calls) {
    const b = blocks[blocks.length - 1];
    if (!b || c.t >= b.start + size) blocks.push({ start: c.t, end: c.t + size, used: weight(c) });
    else b.used += weight(c);
  }
  return blocks;
}

// "Oct 7, 9am" / "9am" / "3:30pm" in a named time zone -> epoch ms (the first such moment after `after`)
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
function zoneOffsetMin(tz, t) {
  const p = new Intl.DateTimeFormat('en-US', { timeZone: tz, timeZoneName: 'longOffset' }).formatToParts(new Date(t)).find((x) => x.type === 'timeZoneName')?.value ?? 'GMT';
  const m = /GMT([+-])(\d{2}):?(\d{2})?/.exec(p);
  return m ? (m[1] === '-' ? -1 : 1) * (Number(m[2]) * 60 + Number(m[3] ?? 0)) : 0;
}
export function parseReset(text, after) {
  const tz = /\(([A-Za-z_]+\/[A-Za-z_]+)\)/.exec(text)?.[1] ?? 'America/Los_Angeles';
  const m = /(?:([A-Za-z]{3})[a-z]*\s+(\d{1,2}),?\s+)?(\d{1,2})(?::(\d{2}))?\s*(am|pm)/i.exec(text);
  if (!m) return null;
  let h = Number(m[3]) % 12; if (/pm/i.test(m[5])) h += 12;
  const min = Number(m[4] ?? 0);
  const local = new Date(after + zoneOffsetMin(tz, after) * 60e3); // wall clock in tz, as UTC fields
  let y = local.getUTCFullYear(), mo = local.getUTCMonth(), d = local.getUTCDate();
  if (m[1]) { mo = MONTHS.indexOf(m[1].toLowerCase()); d = Number(m[2]); }
  for (let i = 0; i < 400; i++) {
    const guess = Date.UTC(y, mo, d + i, h, min);
    const t = guess - zoneOffsetMin(tz, guess) * 60e3;
    if (t > after - 60e3) return t;
    if (m[1] && i === 0) { y += 1; i = -1; } // a dated reset in the past means next year
  }
  return null;
}

/**
 * Where usage stands in the current 5-hour block and the current weekly period. The budgets are not published,
 * so each is ESTIMATED as the median usage of earlier blocks that ended in a limit hit; with fewer than two such
 * blocks there is no percentage. Hits are deduplicated by kind and reset time (the same hit appears in many transcripts).
 */
export function limitStatus({ calls, hits }, { now = Date.now(), warnAt = 0.75, criticalAt = 0.9 } = {}) {
  const uniq = [];
  for (const h of hits) if (!uniq.some((x) => x.kind === h.kind && x.resets === h.resets && Math.abs(x.t - h.t) < 6 * HOUR)) uniq.push(h);
  for (const h of uniq) h.resetAt = parseReset(h.resets, h.t);
  const level = (pct, active) => (active ? 'hit' : pct == null ? 'unknown' : pct >= criticalAt ? 'critical' : pct >= warnAt ? 'warn' : 'ok');

  // session: 5-hour blocks
  const blocks = sessionBlocks(calls.filter((c) => c.t <= now));
  const sHits = uniq.filter((h) => h.kind === 'session');
  const sSamples = sHits.map((h) => blocks.find((b) => h.t >= b.start && h.t <= b.end + HOUR)?.used).filter((x) => x > 0);
  const sBudget = sSamples.length >= 2 ? median(sSamples) : null;
  const cur = blocks.length && now < blocks[blocks.length - 1].end ? blocks[blocks.length - 1] : null;
  const sLast = sHits[sHits.length - 1] ?? null;
  const sActive = sLast && sLast.resetAt && now < sLast.resetAt ? sLast : null;
  const sUsed = cur ? cur.used : 0;
  const sPct = sBudget ? sUsed / sBudget : null;

  // weekly: periods end at the weekly reset (learned from the last weekly hit), one week long
  const wHits = uniq.filter((h) => h.kind === 'weekly' && h.resetAt);
  const wLast = wHits[wHits.length - 1] ?? null;
  let wEnd = wLast ? wLast.resetAt : null;
  while (wEnd && wEnd <= now) wEnd += WEEK_WINDOW;
  const wStart = wEnd ? wEnd - WEEK_WINDOW : now - WEEK_WINDOW;
  const sum = (a, b) => calls.reduce((acc, c) => (c.t > a && c.t <= b ? acc + weight(c) : acc), 0);
  const wUsed = sum(wStart, now);
  const wSamples = wHits.map((h) => sum(h.resetAt - WEEK_WINDOW, h.t)).filter((x) => x > 0);
  const wBudget = wSamples.length ? median(wSamples) : null; // weekly hits are rare: one sample is accepted
  const wActive = wLast && now < wLast.resetAt ? wLast : null;
  const wPct = wBudget ? wUsed / wBudget : null;

  return {
    session: { used: Math.round(sUsed), budget: sBudget && Math.round(sBudget), pct: sPct, level: level(sPct, sActive), activeHit: sActive, blockEnds: cur?.end ?? null, samples: sSamples.length },
    weekly: { used: Math.round(wUsed), budget: wBudget && Math.round(wBudget), pct: wPct, level: level(wPct, wActive), activeHit: wActive, periodEnds: wEnd, samples: wSamples.length },
  };
}

const fmt = (n) => (n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `${Math.round(n / 1e3)}K` : String(n));
const LEVEL_FA = { ok: 'عادی', warn: 'نزدیک سقف', critical: 'خیلی نزدیک سقف', hit: 'به سقف خورده', unknown: 'نامعلوم (هنوز سقفی ثبت نشده)' };

/** A short Persian report; every line starts with a Persian word (RTL in chat apps). */
export function limitReport(s) {
  const line = (name, w) => {
    const pct = w.pct == null ? '' : `، حدود ${Math.round(w.pct * 100)}٪ (${fmt(w.used)} از حدود ${fmt(w.budget)})`;
    const hit = w.activeHit ? `، باز می‌شود: ${w.activeHit.resets}` : '';
    return `${name}: ${LEVEL_FA[w.level]}${pct}${hit}`;
  };
  return ['وضعیت مصرف توکن (برآورد از روی سقف‌های قبلی)', line('پنجرهٔ ۵ ساعته', s.session), line('سقف هفتگی', s.weekly)].join('\n');
}

/** Notify only when a window's level gets worse than what was last sent (no repeated alarms). */
export function limitAlert(s, last = {}) {
  const rank = { unknown: 0, ok: 0, warn: 1, critical: 2, hit: 3 };
  const worse = ['session', 'weekly'].filter((k) => rank[s[k].level] > (rank[last[k]] ?? 0));
  // a window that was at its limit and is open again: the owner can tell the coordinator to continue
  const reopened = ['session', 'weekly'].filter((k) => last[k] === 'hit' && s[k].level !== 'hit');
  const next = { session: s.session.level, weekly: s.weekly.level };
  return { send: worse.length > 0, reopened, next };
}

const WINDOW_FA = { session: 'پنجرهٔ ۵ ساعته', weekly: 'سقف هفتگی' };
/** The message sent when a limit opens again. */
export function reopenMessage(windows) {
  return [`سقف ${windows.map((k) => WINDOW_FA[k]).join(' و ')} باز شد.`,
    'اگر هماهنگ‌کننده یا ایجنت دیگری روی سقف ایستاده بود، در همان جلسه بنویسید «ادامه بده».',
    'دستور /status وضعیت اپ‌ها و کارهای منتظر شما را نشان می‌دهد.'].join('\n');
}

/** The message sent when a limit is hit: when it opens again, and that a reminder will follow. */
export function hitMessage(s) {
  const lines = ['هشدار مصرف توکن:'];
  for (const k of ['session', 'weekly']) if (s[k].activeHit) lines.push(`${WINDOW_FA[k]} به سقف خورد؛ باز می‌شود: ${s[k].activeHit.resets}`);
  lines.push('وقتی باز شد دوباره پیام می‌دهم تا «ادامه بده» را بنویسید.');
  return lines.join('\n');
}

export function limitState(dir) { return readState(dir).limits ?? {}; }
export function saveLimitState(dir, levels) { const st = readState(dir); st.limits = levels; writeState(dir, st); }
