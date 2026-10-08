// Tests for usage.mjs — run: node --test 09_TOOLS/usage.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { main } from './aipdk.mjs';
import { readTranscript, briefInfo, assertLedgerLine, loadWorkspace, findTranscripts, recordTranscript, collect, summarize, headline, report, readLedger, projectFolderName, UNASSIGNED_LEDGER, COORDINATOR_LEDGER, PRICES_FILE } from './usage.mjs';

const SECRET = 'SECRET-PROMPT-TEXT-do-not-store';
const row = (type, extra) => JSON.stringify({ type, timestamp: '2026-10-04T10:00:00.000Z', ...extra });
const asst = (reqId, model, u, ts = '2026-10-04T10:00:00.000Z') => row('assistant', { requestId: reqId, timestamp: ts, message: { id: `msg_${reqId}`, model, role: 'assistant', content: [{ type: 'text', text: SECRET }], usage: { input_tokens: u[0], output_tokens: u[1], cache_creation_input_tokens: u[2], cache_read_input_tokens: u[3] } } });
const brief = (member, changeLine) => row('user', { message: { role: 'user', content: `You are the delivery agent for **${member}** in a workspace.\n## Your task\n${SECRET} do \`some-other-thing\`\n${changeLine}\n` } });

/** a workspace with two members, a projects dir and one worker transcript */
function fixture() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'aipdk-usage-'));
  const base = path.join(dir, 'wt'); fs.mkdirSync(base);
  const members = ['alpha', 'beta'].map((n) => ({ name: n, worktree: n, root: 'delivery' }));
  fs.writeFileSync(path.join(base, 'aipdk-workspace.json'), JSON.stringify({ name: 't', members }));
  for (const n of ['alpha', 'beta']) fs.mkdirSync(path.join(base, n, 'delivery', 'changes', 'archive'), { recursive: true });
  fs.mkdirSync(path.join(base, 'alpha', 'delivery', 'changes', 'add-thing'));
  fs.mkdirSync(path.join(base, 'beta', 'delivery', 'changes', 'archive', '2026-10-01-old-job'));
  const projects = path.join(dir, 'projects');
  const sess = path.join(projects, projectFolderName(base), 'sess-1');
  fs.mkdirSync(path.join(sess, 'subagents'), { recursive: true });
  const ws = loadWorkspace(path.join(base, 'aipdk-workspace.json'));
  const agent = (id, lines) => fs.writeFileSync(path.join(sess, 'subagents', `agent-${id}.jsonl`), lines.join('\n') + '\n');
  return { dir, base, projects, sess, ws, agent, top: (lines) => fs.writeFileSync(path.join(projects, projectFolderName(base), 'sess-1.jsonl'), lines.join('\n') + '\n'), cleanup: () => fs.rmSync(dir, { recursive: true, force: true }) };
}
const rec = (f, id, opts) => recordTranscript(f.ws, findTranscripts(f.ws, f.projects).find((t) => t.agent === id), opts);

test('REQ-TOKU-002 REQ-TOKU-003: one request written several times counts once; token types stay apart', () => {
  const f = fixture();
  f.agent('a1', [brief('alpha', '- Change: alpha/add-thing'), asst('r1', 'claude-x', [2, 5, 100, 1000]), asst('r1', 'claude-x', [2, 9, 100, 1000]), asst('r2', 'claude-x', [3, 7, 10, 2000])]);
  const r = readTranscript(path.join(f.sess, 'subagents', 'agent-a1.jsonl'));
  assert.deepEqual(r.byModel['claude-x'], { input: 5, output: 16, cacheWrite: 110, cacheRead: 3000, calls: 2 });
  f.cleanup();
});

test('REQ-TOKU-004 REQ-TOKU-001: free-text guard: the ledger holds numbers and ids only', () => {
  const f = fixture();
  f.agent('a1', [brief('alpha', '- Change: alpha/add-thing'), asst('r1', 'claude-x', [1, 2, 3, 4])]);
  rec(f, 'a1');
  const file = path.join(f.base, 'alpha', 'delivery', 'changes', 'add-thing', 'USAGE.jsonl');
  const text = fs.readFileSync(file, 'utf8');
  assert.ok(!text.includes('SECRET'));
  const allowed = new Set(['agent', 'session', 'member', 'change', 'role', 'model', 'input', 'output', 'cacheWrite', 'cacheRead', 'calls', 'from', 'to', 'source']);
  for (const l of readLedger(file)) { assert.ok(Object.keys(l).every((k) => allowed.has(k))); assertLedgerLine(l); }
  // anything that looks like text is refused before it can be written
  const good = readLedger(file)[0];
  assert.throws(() => assertLedgerLine({ ...good, note: SECRET }), /not allowed/);
  assert.throws(() => assertLedgerLine({ ...good, model: SECRET }), /plain id/);
  assert.throws(() => assertLedgerLine({ ...good, agent: 'two words' }), /plain id/);
  assert.throws(() => assertLedgerLine({ ...good, change: 'Has Spaces' }), /plain id/);
  assert.throws(() => assertLedgerLine({ ...good, output: '12' }), /plain id/);
  f.cleanup();
});

test('REQ-TOKU-004: a hostile model name or id in a transcript never reaches the ledger as text', () => {
  const f = fixture();
  f.agent('a1', [brief('alpha', '- Change: alpha/add-thing'), asst('r1', SECRET, [1, 2, 3, 4])]);
  rec(f, 'a1');
  const all = [path.join(f.base, 'alpha', 'delivery', 'changes', 'add-thing', 'USAGE.jsonl')].map((p) => fs.readFileSync(p, 'utf8')).join('');
  assert.ok(!all.includes('SECRET')); assert.match(all, /"model":"unknown"/);
  f.cleanup();
});

test('REQ-TOKU-002: a resumed agent recorded twice is one line with the totals of its whole transcript', () => {
  const f = fixture();
  const lines = [brief('alpha', '- Change: alpha/add-thing'), asst('r1', 'claude-x', [1, 10, 100, 1000], '2026-10-04T10:00:00.000Z')];
  f.agent('a1', lines); rec(f, 'a1');
  f.agent('a1', [...lines, asst('r2', 'claude-x', [1, 20, 200, 2000], '2026-10-04T11:00:00.000Z')]); rec(f, 'a1');
  const l = readLedger(path.join(f.base, 'alpha', 'delivery', 'changes', 'add-thing', 'USAGE.jsonl'));
  assert.equal(l.length, 1);
  assert.deepEqual([l[0].input, l[0].output, l[0].cacheWrite, l[0].cacheRead, l[0].calls], [2, 30, 300, 3000, 2]);
  assert.equal(l[0].from, '2026-10-04T10:00:00.000Z'); assert.equal(l[0].to, '2026-10-04T11:00:00.000Z');
  f.cleanup();
});

test('REQ-TOKU-001 REQ-TOKU-007: change mapping: the fixed line, an existing change, archived changes, unknown goes to unassigned and moves when named', () => {
  const f = fixture();
  f.agent('a1', [brief('alpha', '- Change: alpha/add-thing'), asst('r1', 'claude-m', [1, 1, 1, 1])]);
  f.agent('a2', [brief('beta', '- Change: beta/old-job'), asst('r1', 'claude-m', [1, 1, 1, 1])]);
  f.agent('a3', [brief('alpha', '- Change: alpha/not-existing'), asst('r1', 'claude-m', [1, 1, 1, 1])]);
  for (const id of ['a1', 'a2', 'a3']) rec(f, id);
  assert.equal(readLedger(path.join(f.base, 'alpha', 'delivery', 'changes', 'add-thing', 'USAGE.jsonl')).length, 1);
  assert.equal(readLedger(path.join(f.base, 'beta', 'delivery', 'changes', 'archive', '2026-10-01-old-job', 'USAGE.jsonl')).length, 1);
  assert.equal(readLedger(path.join(f.base, UNASSIGNED_LEDGER)).length, 1);
  rec(f, 'a3', { change: 'alpha/add-thing' });   // named by the coordinator: leaves unassigned, is not counted twice
  assert.equal(readLedger(path.join(f.base, UNASSIGNED_LEDGER)).length, 0);
  assert.equal(summarize(collect(f.ws)).members.alpha.agents.size, 2);
  f.cleanup();
});

test('REQ-TOKU-008: backfill by brief text: the first backticked id that is a real change of that member', () => {
  const info = briefInfo(brief('alpha', ''));
  assert.deepEqual(info.changes.map((c) => c.id), ['some-other-thing']);
  assert.equal(info.member, 'alpha');
  const f = fixture();
  f.agent('a1', [row('user', { message: { content: 'You are the delivery agent for **alpha**.\n## Your task\nResume `add-thing` now' } }), asst('r1', 'claude-m', [1, 1, 1, 1])]);
  rec(f, 'a1', { source: 'backfill' });
  const l = readLedger(path.join(f.base, 'alpha', 'delivery', 'changes', 'add-thing', 'USAGE.jsonl'));
  assert.equal(l[0].source, 'backfill');
  f.cleanup();
});

test('REQ-TOKU-003 REQ-TOKU-005 REQ-TOKU-006: report: TOTAL excludes cache-read, coordinator is its own line, no cost without prices, estimate with prices', () => {
  const f = fixture();
  f.agent('a1', [brief('alpha', '- Change: alpha/add-thing'), asst('r1', 'claude-x', [10, 20, 30, 1000000])]);
  f.top([asst('c1', 'claude-x', [1, 2, 3, 4000000])]);
  rec(f, 'a1');
  for (const t of findTranscripts(f.ws, f.projects).filter((x) => x.kind === 'coordinator-session')) recordTranscript(f.ws, t);
  assert.equal(readLedger(path.join(f.base, COORDINATOR_LEDGER)).length, 1);
  const s = summarize(collect(f.ws));
  assert.equal(headline(s.members.alpha), 60); assert.equal(s.members.alpha.cacheRead, 1000000);
  assert.equal(s.total.cacheRead, 1000000, 'coordinator is not added to members');
  const t1 = report(f.ws, { all: true });
  assert.match(t1, /هماهنگی/); assert.ok(!t1.includes('تخمین')); assert.ok(!t1.includes('SECRET'));
  fs.writeFileSync(path.join(f.base, PRICES_FILE), JSON.stringify({ models: { 'claude-x': { input: 1, output: 2, cacheWrite: 3, cacheRead: 0.5 } } }));
  const t2 = report(f.ws, { all: true });
  assert.match(t2, /تخمین/); assert.match(t2, /0\.50|0\.5/);
  fs.writeFileSync(path.join(f.base, PRICES_FILE), JSON.stringify({ models: { 'claude-x': { input: null, output: null, cacheWrite: null, cacheRead: null } } }));
  assert.match(report(f.ws, { all: true }), /\+\?/);
  const j = JSON.parse(report(f.ws, { member: 'alpha', json: true }));
  assert.equal(j.members.alpha.total, 60);
  f.cleanup();
});

test('REQ-TOKU-005 REQ-TOKU-001: CLI: usage record, usage --change, board line', () => {
  const f = fixture();
  f.agent('a1', [brief('alpha', '- Change: alpha/add-thing'), asst('r1', 'claude-x', [1, 2, 3, 4])]);
  const lines = []; const out = (s) => lines.push(s);
  const base = ['--workspace', path.join(f.base, 'aipdk-workspace.json'), '--projects', f.projects];
  assert.equal(main(['usage', 'record', '--agent', 'a1', '--change', 'alpha/add-thing', ...base], f.base, out), 0);
  assert.match(lines.join('\n'), /recorded a1: alpha\/add-thing/);
  lines.length = 0;
  assert.equal(main(['usage', '--change', 'alpha/add-thing', ...base], f.base, out), 0);
  assert.match(lines.join('\n'), /a1 claude-x/);
  lines.length = 0;
  assert.equal(main(['board', '--workspace', path.join(f.base, 'aipdk-workspace.json')], f.base, out), 0);
  assert.match(lines.join('\n'), /alpha[\s\S]*tokens: total/);
  lines.length = 0;
  assert.equal(main(['usage', 'record', '--agent', 'nope', ...base], f.base, out), 1);
  f.cleanup();
});
