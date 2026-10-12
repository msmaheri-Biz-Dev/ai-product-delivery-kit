// Tests for Telegram notifications and usage limits: node --test 09_TOOLS/notify.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { progressText, KINDS, ensureMenu, MENU, HELP_TEXT, NO_TEXT, VOICE_FAILED, VOICE_TOO_LONG, VOICE_MARK, VOICE_TEXT_LABEL, SHAPE_MODEL, sendTelegram, pullTelegram, whoami, readUsage, limitStatus, limitReport, limitAlert, parseReset, sessionBlocks, reopenMessage, hitMessage, ownerItems, ownerAlert, ownerMessage } from './notify.mjs';
import { asyncCommand, startHeadlessRound, GO_PROMPT } from './aipdk.mjs';

const H = 3600e3;
const env = { AIPDK_TELEGRAM_TOKEN: 'TEST-TOKEN', AIPDK_TELEGRAM_CHAT: '42' };
function fakeTelegram(updates = []) {
  const calls = [];
  const fetchImpl = async (url, init) => {
    const method = url.split('/').pop();
    const body = JSON.parse(init.body);
    calls.push({ method, body, url });
    const result = method === 'getUpdates' ? updates.filter((u) => u.update_id >= (body.offset ?? 0)) : { message_id: 1 };
    return { status: 200, json: async () => ({ ok: true, result }) };
  };
  return { calls, fetchImpl };
}

test('send: a no-op without configuration; sends to the owner chat otherwise; errors never show the token', async () => {
  assert.equal((await sendTelegram('hi', { env: {} })).sent, false);
  const t = fakeTelegram();
  assert.equal((await sendTelegram('سلام', { env, fetchImpl: t.fetchImpl })).sent, true);
  assert.deepEqual([t.calls[0].method, t.calls[0].body.chat_id, t.calls[0].body.text], ['sendMessage', '42', 'سلام']);
  const failing = async () => ({ status: 401, json: async () => ({ ok: false, description: 'Unauthorized' }) });
  await assert.rejects(sendTelegram('x', { env, fetchImpl: failing }), (e) => /Unauthorized/.test(e.message) && !e.message.includes('TEST-TOKEN'));
});

test('pull: only the owner chat; text to the inbox; /status and /limits answered; offset remembered', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'aipdk-tg-'));
  const updates = [
    { update_id: 10, message: { chat: { id: 42 }, text: '/start' } },
    { update_id: 11, message: { chat: { id: 42 }, text: '[bug] trip: veto is lost' } },
    { update_id: 12, message: { chat: { id: 999 }, text: 'spam from someone else' } },
    { update_id: 13, message: { chat: { id: 42 }, text: '/status' } },
    { update_id: 14, message: { chat: { id: 42 }, text: '/limits' } },
  ];
  const t = fakeTelegram(updates);
  const added = [];
  const r = await pullTelegram({ dir, addInbox: (x) => { added.push(x); return `- ${x}`; }, status: () => 'STATUS', limits: () => 'LIMITS', env, fetchImpl: t.fetchImpl });
  assert.deepEqual(added, ['[bug] trip: veto is lost']);
  assert.equal(r.replies, 3, "/start gets the help text");
  const sent = t.calls.filter((c) => c.method === 'sendMessage').map((c) => c.body.text);
  assert.ok(sent.some((x) => x.startsWith('ثبت شد')) && sent.includes('STATUS') && sent.includes('LIMITS'));
  assert.ok(!sent.some((x) => x.includes('spam')));
  const t2 = fakeTelegram(updates);
  await pullTelegram({ dir, addInbox: (x) => { added.push(x); return x; }, status: () => '', limits: () => '', env, fetchImpl: t2.fetchImpl });
  assert.equal(t2.calls[0].body.offset, 15, 'next pull starts after the last update');
  assert.equal(added.length, 1, 'nothing added twice');
});

test('whoami lists the chats that wrote to the bot', async () => {
  const t = fakeTelegram([{ update_id: 1, message: { chat: { id: 42, first_name: 'Owner' }, text: 'hi' } }]);
  const w = await whoami({ env: { AIPDK_TELEGRAM_TOKEN: 'x' }, fetchImpl: t.fetchImpl });
  assert.deepEqual(w.chats, [{ id: '42', name: 'Owner' }]);
});

test('reset times are read in the reset time zone', () => {
  assert.equal(new Date(parseReset('Oct 7, 9am (America/Los_Angeles)', Date.parse('2026-10-05T15:42:00Z'))).toISOString(), '2026-10-07T16:00:00.000Z');
  assert.equal(new Date(parseReset('3:30am (America/Los_Angeles)', Date.parse('2026-10-03T06:21:00Z'))).toISOString(), '2026-10-03T10:30:00.000Z');
});

function transcript(dir, rows) {
  const f = path.join(dir, `${Math.random().toString(36).slice(2)}.jsonl`);
  fs.writeFileSync(f, rows.map((r) => JSON.stringify(r)).join('\n') + '\n');
  return f;
}
const call = (t, n, id) => ({ type: 'assistant', timestamp: new Date(t).toISOString(), message: { id, model: 'claude-x', usage: { input_tokens: n, output_tokens: 0, cache_creation_input_tokens: 0, cache_read_input_tokens: 0 } } });
const hit = (t, text) => ({ type: 'assistant', isApiErrorMessage: true, error: 'rate_limit', timestamp: new Date(t).toISOString(), message: { model: '<synthetic>', content: [{ type: 'text', text }] } });
const quote = (t, text) => ({ type: 'user', timestamp: new Date(t).toISOString(), message: { content: text } });

test('limits: budget from blocks that ended in a hit; quotes of a hit are not hits; levels and alerts', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'aipdk-lim-'));
  const day0 = Date.parse('2026-10-01T00:00:00Z');
  const rows = [];
  let id = 0;
  for (const d of [0, 1]) { // two earlier blocks, each 10M, each ending in a hit
    for (let i = 0; i < 10; i++) rows.push(call(day0 + d * 24 * H + i * 10 * 60e3, 1_000_000, `c${id++}`));
    rows.push(hit(day0 + d * 24 * H + 2 * H, "You've hit your session limit · resets 5pm (America/Los_Angeles)"));
  }
  const now = day0 + 3 * 24 * H + H;
  for (let i = 0; i < 8; i++) rows.push(call(day0 + 3 * 24 * H + i * 60e3, 1_000_000, `n${id++}`)); // 8M in the current block
  rows.push(quote(now - 60e3, "You've hit your session limit · resets 8:30am (America/Los_Angeles)")); // a quote, not a hit
  const u = readUsage([transcript(dir, rows)]);
  assert.equal(u.hits.length, 2);
  assert.equal(sessionBlocks(u.calls).length, 3);
  const st = limitStatus(u, { now });
  assert.equal(st.session.budget, 10_000_000);
  assert.equal(st.session.level, 'warn'); // 8M of about 10M
  assert.match(limitReport(st), /^وضعیت مصرف توکن/);
  assert.match(limitReport(st), /پنجرهٔ ۵ ساعته: نزدیک سقف، حدود 80٪/);
  // alerts: once when it gets worse, not again at the same level
  const first = limitAlert(st, {});
  assert.equal(first.send, true);
  assert.equal(limitAlert(st, first.next).send, false);
  // a real hit inside the current block, before its reset: level "hit"
  const rows2 = [...rows, hit(now - 30e3, "You've hit your session limit · resets 11pm (America/Los_Angeles)")];
  const st2 = limitStatus(readUsage([transcript(dir, rows2)]), { now });
  assert.equal(st2.session.level, 'hit');
  assert.match(limitReport(st2), /به سقف خورده/);
  assert.equal(limitAlert(st2, first.next).send, true);
});

test('CLI: limits prints a report; notify is a no-op without configuration', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'aipdk-cli-'));
  const lines = [];
  assert.equal(await asyncCommand('limits', { _: ['limits'] }, dir, (l) => lines.push(l), { projectsDir: dir, env: {} }), 0);
  assert.match(lines.join('\n'), /پنجرهٔ ۵ ساعته: نامعلوم/);
  const out2 = [];
  assert.equal(await asyncCommand('notify', { _: ['notify', 'hello'] }, dir, (l) => out2.push(l), { env: {} }), 0);
  assert.match(out2.join('\n'), /not configured/);
});

test('a limit hit is announced with its reset time; when it opens again a reminder to continue is sent once', () => {
  const hitState = { session: { level: 'hit', activeHit: { resets: '8:30am (America/Los_Angeles)' } }, weekly: { level: 'ok', activeHit: null } };
  assert.match(hitMessage(hitState), /پنجرهٔ ۵ ساعته به سقف خورد؛ باز می‌شود: 8:30am/);
  const a1 = limitAlert(hitState, { session: 'warn', weekly: 'ok' });
  assert.equal(a1.send, true);
  assert.deepEqual(a1.reopened, []);
  const open = { session: { level: 'ok', activeHit: null }, weekly: { level: 'ok', activeHit: null } };
  const a2 = limitAlert(open, a1.next);
  assert.deepEqual(a2.reopened, ['session']);
  assert.match(reopenMessage(a2.reopened), /^سقف پنجرهٔ ۵ ساعته باز شد\./);
  assert.match(reopenMessage(a2.reopened), /«ادامه بده»/);
  assert.deepEqual(limitAlert(open, a2.next).reopened, [], 'only once');
});

test('watch: one tick is a quiet no-op without Telegram', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'aipdk-watch-'));
  const lines = [];
  assert.equal(await asyncCommand('watch', { _: ['watch'] }, dir, (l) => lines.push(l), { projectsDir: dir, env: {} }), 0);
  assert.deepEqual(lines, []);
});

test('owner items: each open question and gate sent once, member first; a reopened one is sent again', () => {
  const board = (qs, gs) => ({ members: [{ name: 'planner', changes: [{ id: 'add-voice', open: { questions: qs, gates: gs, later: [] } }] }, { name: 'trip', changes: [] }] });
  const q1 = { id: 'Q1', cls: 'BLOCKING', text: 'Which voice?' };
  const g5 = { id: 'G5', sev: 'FATAL', text: 'Owner approves the screenshots' };
  const items = ownerItems(board([q1], [g5]));
  assert.deepEqual(items.map((i) => i.key), ['planner/add-voice/Q1', 'planner/add-voice/G5']);
  const a1 = ownerAlert(items, []);
  assert.equal(a1.send, true);
  assert.match(a1.text, /planner · add-voice · Q1 \(BLOCKING\): Which voice\?/);
  assert.match(a1.text, /G5 \(FATAL\)/);
  const a2 = ownerAlert(items, a1.next);
  assert.equal(a2.send, false, 'nothing new');
  const a3 = ownerAlert(ownerItems(board([], [g5])), a2.next);
  assert.equal(a3.send, false);
  const a4 = ownerAlert(ownerItems(board([q1], [g5])), a3.next);
  assert.equal(a4.send, true, 'Q1 reopened');
  assert.match(a4.text, /1 مورد تازه/);
  assert.match(ownerMessage([]), /منتظر شما نیست/);
});

test('menu: set once per version; menu commands with @bot suffix and /help get replies', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'aipdk-menu-'));
  const env = { AIPDK_TELEGRAM_TOKEN: 't', AIPDK_TELEGRAM_CHAT: '42' };
  const calls = [];
  const fetchImpl = async (url, opt) => { const body = JSON.parse(opt.body); calls.push([url.split('/').pop(), body]);
    const result = url.endsWith('getUpdates') ? [{ update_id: 1, message: { chat: { id: 42 }, text: '/status@MaBot' } }, { update_id: 2, message: { chat: { id: 42 }, text: '/help' } }] : true;
    return { json: async () => ({ ok: true, result }) }; };
  assert.equal((await ensureMenu({ dir, env, fetchImpl })).set, true);
  assert.equal((await ensureMenu({ dir, env, fetchImpl })).set, false, 'only once');
  assert.deepEqual(calls[0][1].commands.map((c) => c.command), MENU.map((c) => c.command));
  calls.length = 0;
  const r = await pullTelegram({ dir, addInbox: () => assert.fail('a command is not a request'), status: () => 'STATUS', limits: () => '', env, fetchImpl });
  assert.equal(r.replies, 2);
  const sent = calls.filter((c) => c[0] === 'sendMessage').map((c) => c[1].text);
  assert.deepEqual(sent, ['STATUS', HELP_TEXT]);
});

test('/new: kind from the keyboard, then the text, filed as [kind] text; cancel and direct text work', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'aipdk-new-'));
  const env = { AIPDK_TELEGRAM_TOKEN: 't', AIPDK_TELEGRAM_CHAT: '42' };
  let batch = [];
  const sent = [];
  const fetchImpl = async (url, opt) => { const body = JSON.parse(opt.body); if (url.endsWith('sendMessage')) sent.push(body);
    return { json: async () => ({ ok: true, result: url.endsWith('getUpdates') ? batch : true }) }; };
  const added = [];
  let id = 1;
  const say = async (...texts) => { batch = texts.map((text) => ({ update_id: id++, message: { chat: { id: 42 }, text } })); return pullTelegram({ dir, addInbox: (x) => { added.push(x); return `- ${x}`; }, status: () => '', limits: () => '', env, fetchImpl }); };
  await say('/new');
  assert.ok(sent.at(-1).reply_markup.keyboard, 'kind keyboard shown');
  await say(KINDS[0].label);
  assert.equal(sent.at(-1).reply_markup.force_reply, true);
  await say('trip: the save button does nothing');
  assert.deepEqual(added, ['[bug] trip: the save button does nothing']);
  await say('/new', 'انصراف', 'planner: dark mode');
  assert.deepEqual(added.slice(1), ['planner: dark mode'], 'after cancel plain text is a plain request');
  await say('/new@MaBot coach: shorter answers');
  assert.equal(added.at(-1), 'coach: shorter answers');
  await say('/new', KINDS[3].label, 'movie: list view');
  assert.equal(added.at(-1), 'movie: list view', 'no kind, no tag');
});

test('pull: a voice or photo without caption gets a reply and is not filed; a caption is filed; other chats stay silent', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'aipdk-voice-'));
  const t = fakeTelegram([
    { update_id: 1, message: { chat: { id: 42 }, voice: { file_id: 'v1', duration: 7 } } },
    { update_id: 2, message: { chat: { id: 42 }, photo: [{ file_id: 'p1' }], caption: 'trip: the map is cut off' } },
    { update_id: 3, message: { chat: { id: 999 }, voice: { file_id: 'v2', duration: 3 } } },
  ]);
  const added = [];
  const r = await pullTelegram({ dir, addInbox: (x) => { added.push(x); return `- ${x}`; }, status: () => '', limits: () => '', env, fetchImpl: t.fetchImpl });
  assert.deepEqual(added, ['trip: the map is cut off']);
  const sent = t.calls.filter((c) => c.method === 'sendMessage').map((c) => c.body.text);
  assert.deepEqual(sent, [NO_TEXT, 'ثبت شد در صندوق درخواست‌ها:\n- trip: the map is cut off']);
  assert.equal(r.replies, 1);
});

test('pull: with speech to text set up a voice is transcribed and filed; failures and long voices are answered; tokens never leak', async () => {
  const sttEnv = { ...env, AIPDK_CF_ACCOUNT_ID: 'ACCT', AIPDK_CF_AI_TOKEN: 'CF-SECRET' };
  const calls = [];
  const sent = [];
  let whisper = { status: 200, json: { success: true, result: { text: ' سفر: دکمهٔ ذخیره کار نمی‌کند ' } } };
  const fetchImpl = async (url, init = {}) => {
    calls.push({ url, init });
    if (url.endsWith('/getUpdates')) return { json: async () => ({ ok: true, result: batch }) };
    if (url.endsWith('/getFile')) return { json: async () => ({ ok: true, result: { file_path: 'voice/file_1.oga' } }) };
    if (url.includes('/file/bot')) return { ok: true, status: 200, arrayBuffer: async () => new Uint8Array([1, 2, 3]).buffer };
    if (url.includes('/ai/run/')) return { ok: whisper.status === 200, status: whisper.status, json: async () => whisper.json };
    if (url.endsWith('/sendMessage')) sent.push(JSON.parse(init.body).text);
    return { json: async () => ({ ok: true, result: true }) };
  };
  let batch = [];
  const added = [];
  let id = 1;
  const voice = (extra = {}) => ({ update_id: id++, message: { chat: { id: 42 }, voice: { file_id: 'v', duration: 9, ...extra } } });
  const pull = (...updates) => { batch = updates; return pullTelegram({ dir: fs.mkdtempSync(path.join(os.tmpdir(), 'aipdk-stt-')), addInbox: (x) => { added.push(x); return `- ${x}`; }, status: () => '', limits: () => '', env: sttEnv, fetchImpl }); };

  await pull(voice());
  assert.deepEqual(added, ['سفر: دکمهٔ ذخیره کار نمی‌کند (از پیام صوتی)']);
  assert.ok(sent.at(-1).startsWith('ثبت شد'), 'the owner sees what was understood');
  const ai = calls.find((c) => c.url.includes('/ai/run/'));
  assert.equal(ai.url, 'https://api.cloudflare.com/client/v4/accounts/ACCT/ai/run/@cf/openai/whisper-large-v3-turbo');
  assert.equal(ai.init.headers.Authorization, 'Bearer CF-SECRET');
  assert.deepEqual(JSON.parse(ai.init.body), { audio: 'AQID', language: 'fa', vad_filter: true });

  whisper = { status: 500, json: { success: false, errors: [{ message: 'boom' }] } };
  await pull(voice());
  assert.equal(sent.at(-1), VOICE_FAILED);
  calls.length = 0;
  await pull(voice({ duration: 301 }));
  assert.equal(sent.at(-1), VOICE_TOO_LONG);
  assert.ok(!calls.some((c) => c.url.includes('/ai/run/')), 'a long voice is not sent to Whisper');
  assert.equal(added.length, 1);
  assert.ok(!sent.some((x) => x.includes('CF-SECRET') || x.includes('TEST-TOKEN')));
});

test('pull: a transcribed voice is shaped into [kind] app: title with details and the transcript; /new kind wins; bad answers fall back', async () => {
  const sttEnv = { ...env, AIPDK_CF_ACCOUNT_ID: 'ACCT', AIPDK_CF_AI_TOKEN: 'CF-SECRET' };
  const said = 'این تسک رو اضافه کن به عنوان چینج در تقویم موقع ثبت رویداد گزینهٔ برای خودم و مشترک باشه';
  let shape = { kind: 'change', app: 'planner', title: 'در تقویم گزینهٔ «برای خودم» و «مشترک» برای رویداد اضافه شود', details: 'موقع ثبت رویداد دو گزینه باشد.' };
  const calls = [];
  const sent = [];
  const fetchImpl = async (url, init = {}) => {
    calls.push({ url, init });
    if (url.endsWith('/getUpdates')) return { json: async () => ({ ok: true, result: batch }) };
    if (url.endsWith('/getFile')) return { json: async () => ({ ok: true, result: { file_path: 'voice/file_1.oga' } }) };
    if (url.includes('/file/bot')) return { ok: true, status: 200, arrayBuffer: async () => new Uint8Array([1]).buffer };
    if (url.includes('whisper')) return { ok: true, status: 200, json: async () => ({ success: true, result: { text: said } }) };
    if (url.includes(SHAPE_MODEL)) return { ok: true, status: 200, json: async () => ({ success: true, result: { choices: [{ message: { content: typeof shape === 'string' ? shape : JSON.stringify(shape) } }] } }) };
    if (url.endsWith('/sendMessage')) sent.push(JSON.parse(init.body).text);
    return { json: async () => ({ ok: true, result: true }) };
  };
  let batch = [];
  const added = [];
  let id = 1;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'aipdk-shape-'));
  const apps = [{ name: 'planner', about: 'کارها، پروژه‌ها و تقویم' }, { name: 'trip', about: '' }];
  const voice = () => ({ update_id: id++, message: { chat: { id: 42 }, voice: { file_id: 'v', duration: 9 } } });
  const text = (t) => ({ update_id: id++, message: { chat: { id: 42 }, text: t } });
  const pull = (...updates) => { batch = updates; return pullTelegram({ dir, addInbox: (x) => { added.push(x); return `- ${x}`; }, status: () => '', limits: () => '', apps, env: sttEnv, fetchImpl }); };

  await pull(voice());
  assert.equal(added.at(-1), `[change] planner: ${shape.title} ${VOICE_MARK}\n  ${shape.details}\n  ${VOICE_TEXT_LABEL} ${said}`);
  const req = JSON.parse(calls.find((c) => c.url.includes(SHAPE_MODEL)).init.body);
  assert.ok(req.messages[0].content.includes('planner: کارها، پروژه‌ها و تقویم'), 'the model sees the apps and what they are');
  assert.equal(req.messages[1].content, said);
  assert.ok(req.messages[0].content.includes('in Persian (Farsi)'), 'the answer language is named, or the model drifts to English');
  assert.ok(sent.at(-1).startsWith('ثبت شد'));

  // a kind chosen with /new before the voice wins; an unknown app or kind is dropped, not invented
  shape = { kind: 'bogus', app: 'nope', title: 'چیزی', details: '' };
  await pull(text('/new'), text(KINDS[0].label), voice());
  assert.equal(added.at(-1), `[bug] چیزی ${VOICE_MARK}\n  ${VOICE_TEXT_LABEL} ${said}`);

  // not JSON, or no title: the bare transcript is filed as before
  shape = 'sorry';
  await pull(voice());
  assert.equal(added.at(-1), `${said} ${VOICE_MARK}`);
  shape = { kind: 'bug', app: 'trip', title: ' ', details: '' };
  await pull(voice());
  assert.equal(added.at(-1), `${said} ${VOICE_MARK}`);

  // AIPDK_SHAPE=off skips the model
  calls.length = 0;
  await pullTelegram({ dir, addInbox: (x) => { added.push(x); return `- ${x}`; }, status: () => '', limits: () => '', apps, env: { ...sttEnv, AIPDK_SHAPE: 'off' }, fetchImpl: (u, i) => { if (u.endsWith('/getUpdates')) batch = [voice()]; return fetchImpl(u, i); } });
  assert.ok(!calls.some((c) => c.url.includes(SHAPE_MODEL)));
  assert.equal(added.at(-1), `${said} ${VOICE_MARK}`);
  assert.ok(!sent.some((x) => x.includes('CF-SECRET')));
});

test('/go: starts one headless round with the guarded prompt; a second one waits while the first runs', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'aipdk-go-'));
  const ws = path.join(dir, 'aipdk-workspace.json');
  fs.writeFileSync(ws, '{"members":[]}');
  const calls = [];
  const spawnImpl = (cmd, args, opt) => { calls.push({ cmd, args, opt }); return { pid: process.pid, unref() {}, on() {} }; };
  const r = startHeadlessRound(ws, { spawnImpl, env: {} });
  assert.equal(r.started, true);
  assert.equal(calls[0].cmd, 'claude');
  assert.deepEqual(calls[0].args, ['-p', GO_PROMPT, '--permission-mode', 'auto']);
  assert.equal(calls[0].opt.cwd, dir);
  assert.match(GO_PROMPT, /^\/aipdk:coordinate continue/);
  assert.match(GO_PROMPT, /Not in this round: merging to main, ship, deploy, any production command/);
  const r2 = startHeadlessRound(ws, { spawnImpl, env: {} });
  assert.equal(r2.started, false, 'this pid is alive, so a round is still running');
  assert.equal(calls.length, 1);
});

test('/progress: last coordinator steps and active workers from the transcripts, no model call', () => {
  const projects = fs.mkdtempSync(path.join(os.tmpdir(), 'aipdk-prog-'));
  const ws = path.join(os.tmpdir(), 'Prj-Ma-wt');
  const pdir = path.join(projects, path.resolve(ws).replace(/[^a-zA-Z0-9]/g, '-'));
  fs.mkdirSync(path.join(pdir, 's1', 'subagents'), { recursive: true });
  const row = (content) => JSON.stringify({ type: 'assistant', timestamp: '2026-10-09T19:45:00Z', message: { content } });
  fs.writeFileSync(path.join(pdir, 's1.jsonl'), [
    row([{ type: 'tool_use', name: 'Bash', input: { command: 'x', description: 'Run board and inbox' } }]),
    row([{ type: 'tool_use', name: 'Agent', input: { description: 'Trip worker: fix PCAT-D4' } }]),
    row([{ type: 'text', text: 'Dispatching the worker now.' }]),
    JSON.stringify({ type: 'user', message: { content: 'secret owner text is not shown' } }),
  ].join('\n'));
  fs.writeFileSync(path.join(pdir, 's1', 'subagents', 'agent-a.jsonl'), row([{ type: 'tool_use', name: 'Bash', input: { description: 'Run the trip tests' } }]));
  fs.writeFileSync(path.join(pdir, 's1', 'subagents', 'agent-a.meta.json'), JSON.stringify({ description: 'Trip worker: fix PCAT-D4' }));
  const txt = progressText({ dir: ws, projectsDir: projects, goRunning: true });
  assert.match(txt, /\/go\) در حال اجراست/);
  assert.match(txt, /Run board and inbox/);
  assert.match(txt, /کارگر: Trip worker: fix PCAT-D4/);
  assert.match(txt, /«Dispatching the worker now\.»/);
  assert.match(txt, /کارگر فعال: Trip worker: fix PCAT-D4\n.*Run the trip tests/);
  assert.ok(!txt.includes('secret owner text'));
  assert.match(progressText({ dir: path.join(os.tmpdir(), 'nothing-here'), projectsDir: projects }), /هنوز فعالیتی/);
});
