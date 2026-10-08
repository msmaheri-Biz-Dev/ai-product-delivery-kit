// aipdk usage — token ledger and reports (capability token-usage, REQ-TOKU-001..006).
// Reads Claude Code session transcripts LOCALLY and keeps only numbers and ids: never any text.
// Zero dependencies; Node >= 18.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export const LEDGER = 'USAGE.jsonl';
export const COORDINATOR_LEDGER = 'USAGE-COORDINATOR.jsonl';
export const UNASSIGNED_LEDGER = 'USAGE-UNASSIGNED.jsonl';
export const PRICES_FILE = 'usage-prices.json';
const KEBAB = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const COUNTS = ['input', 'output', 'cacheWrite', 'cacheRead', 'calls'];

// ---------- the free-text guard (REQ-TOKU-004) ----------
// Every ledger line must pass this before it is written: allowed keys only, ids and counts only.
const ID = /^[A-Za-z0-9_-]{1,64}$/;
// a model name has the shape of a Claude model id (anything else is stored as "unknown", never as text)
const MODEL = /^(claude-[a-z0-9.-]{1,60}|unknown)$/;
const FIELD_RULES = {
  agent: (v) => typeof v === 'string' && ID.test(v),
  session: (v) => typeof v === 'string' && ID.test(v),
  member: (v) => typeof v === 'string' && KEBAB.test(v),
  change: (v) => v === null || (typeof v === 'string' && KEBAB.test(v)),
  role: (v) => v === 'worker' || v === 'coordinator',
  model: (v) => typeof v === 'string' && MODEL.test(v),
  input: Number.isSafeInteger, output: Number.isSafeInteger, cacheWrite: Number.isSafeInteger, cacheRead: Number.isSafeInteger, calls: Number.isSafeInteger,
  from: (v) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}T[\d:.]+Z$/.test(v),
  to: (v) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}T[\d:.]+Z$/.test(v),
  source: (v) => v === 'transcript' || v === 'backfill',
};
export function assertLedgerLine(line) {
  for (const k of Object.keys(line)) if (!(k in FIELD_RULES)) throw new Error(`ledger field "${k}" is not allowed (numbers and ids only)`);
  for (const [k, ok] of Object.entries(FIELD_RULES)) {
    if (!(k in line)) { if (k === 'session' || k === 'agent') continue; throw new Error(`ledger field "${k}" is missing`); }
    if (!ok(line[k]) || (COUNTS.includes(k) && line[k] < 0)) throw new Error(`ledger field "${k}" is not a plain id, count or timestamp`);
  }
  if (!('agent' in line) && !('session' in line)) throw new Error('ledger line needs an agent or a session id');
  return line;
}

// ---------- transcripts ----------
/** Sum one transcript: dedupe by requestId (one API request is written once per content block, REQ-TOKU-002).
 *  Returns { byModel: {model: counts}, from, to } and nothing but numbers. */
export function readTranscript(file) {
  const best = new Map();
  let from = null, to = null, first = null;
  const text = fs.readFileSync(file, 'utf8');
  let n = 0;
  for (const raw of text.split('\n')) {
    if (!raw) continue;
    if (n++ === 0) first = raw;
    if (!raw.includes('"usage"')) continue;
    let r; try { r = JSON.parse(raw); } catch { continue; }
    const m = r?.message, u = m?.usage;
    if (r.type !== 'assistant' || !u || typeof u !== 'object') continue;
    const key = r.requestId ?? m.id ?? r.uuid;
    const num = (x) => (Number.isFinite(x) && x >= 0 ? Math.round(x) : 0);
    const rec = { model: typeof m.model === 'string' && MODEL.test(m.model) ? m.model : 'unknown', input: num(u.input_tokens), output: num(u.output_tokens), cacheWrite: num(u.cache_creation_input_tokens), cacheRead: num(u.cache_read_input_tokens) };
    if (typeof r.timestamp === 'string' && /^\d{4}-\d{2}-\d{2}T[\d:.]+Z$/.test(r.timestamp)) { if (!from || r.timestamp < from) from = r.timestamp; if (!to || r.timestamp > to) to = r.timestamp; }
    if (!(rec.input || rec.output || rec.cacheWrite || rec.cacheRead)) continue;   // synthetic rows carry no usage
    const cur = best.get(key);
    if (!cur || rec.output >= cur.output) best.set(key, rec);
  }
  const byModel = {};
  for (const rec of best.values()) {
    const t = (byModel[rec.model] ??= { input: 0, output: 0, cacheWrite: 0, cacheRead: 0, calls: 0 });
    t.input += rec.input; t.output += rec.output; t.cacheWrite += rec.cacheWrite; t.cacheRead += rec.cacheRead; t.calls++;
  }
  return { byModel, from, to, firstRow: first };
}

/** The member and the candidate change ids named in a worker brief (first transcript row). Returns ids only. */
export function briefInfo(firstRow) {
  let c = '';
  try {
    const m = JSON.parse(firstRow)?.message?.content;
    c = typeof m === 'string' ? m : JSON.stringify(m ?? '');
  } catch { return { member: null, changes: [] }; }
  const member = /delivery agent for \*\*([a-z0-9-]+)\*\*/.exec(c)?.[1] ?? /Worker brief\s*(?:—|-|\\u2014)\s*([a-z0-9-]+)/.exec(c)?.[1] ?? null;
  const out = [];
  // the fixed line (worker brief): "- Change: <member>/<id>", "Change: new: <id>" or "Change: <id>"
  for (const m of c.matchAll(/(?:^|\\n|\n)\s*(?:-\s*)?Change:\s*`?(?:new:\s*)?(?:([a-z0-9-]+)\/)?([a-z0-9]+(?:-[a-z0-9]+)*)`?/g)) out.push({ member: m[1] ?? null, id: m[2], fixed: true });
  const task = c.slice(Math.max(0, c.indexOf('## Your task')));
  for (const m of task.matchAll(/`([a-z][a-z0-9]*(?:-[a-z0-9]+)+)`/g)) out.push({ member: null, id: m[1], fixed: false });
  return { member, changes: out };
}

// ---------- workspace ----------
export function loadWorkspace(file) {
  const ws = JSON.parse(fs.readFileSync(file, 'utf8'));
  const base = path.dirname(file);
  const members = (ws.members ?? []).map((m) => {
    const tree = m.worktree ? path.resolve(base, m.worktree) : null;
    return { name: m.name, worktree: tree, root: tree && m.root ? path.resolve(tree, m.root) : null };
  });
  return { base, file, members, byName: Object.fromEntries(members.map((m) => [m.name, m])) };
}
const listDirs = (p) => (fs.existsSync(p) ? fs.readdirSync(p, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name) : []);
/** Directory of a change: active, or the newest archived copy. */
export function changeDir(member, id) {
  if (!member?.root) return null;
  const active = path.join(member.root, 'changes', id);
  if (fs.existsSync(active)) return active;
  const arc = path.join(member.root, 'changes', 'archive');
  const hit = listDirs(arc).filter((d) => d.replace(/^\d{4}-\d{2}-\d{2}-/, '') === id).sort().pop();
  return hit ? path.join(arc, hit) : null;
}

// ---------- ledger files ----------
export function readLedger(file) {
  if (!fs.existsSync(file)) return [];
  return fs.readFileSync(file, 'utf8').split('\n').filter((l) => l.trim()).map((l) => JSON.parse(l));
}
/** Replace every line of this agent (or coordinator session) with the new ones: a re-record never adds twice. */
export function writeLines(file, key, lines) {
  for (const l of lines) assertLedgerLine(l);
  const keep = readLedger(file).filter((l) => (l.role === 'coordinator' ? l.session : l.agent) !== key);
  const all = [...keep, ...lines];
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, all.map((l) => JSON.stringify(l)).join('\n') + (all.length ? '\n' : ''));
}
export function removeLines(file, key) {
  const all = readLedger(file);
  const keep = all.filter((l) => (l.role === 'coordinator' ? l.session : l.agent) !== key);
  if (keep.length === all.length || !fs.existsSync(file)) return;
  if (keep.length) fs.writeFileSync(file, keep.map((l) => JSON.stringify(l)).join('\n') + '\n'); else fs.rmSync(file);
}

// ---------- discovery of transcripts ----------
export const defaultProjectsDir = () => process.env.AIPDK_CLAUDE_PROJECTS ?? path.join(os.homedir(), '.claude', 'projects');
export const projectFolderName = (p) => p.replace(/[^A-Za-z0-9]/g, '-');

/** Every transcript of the workspace: the coordinator folder (its sessions and their sub-agents) and each
 *  worktree folder (windows opened there; their member is the folder). Paths only, nothing is read. */
export function findTranscripts(ws, projectsDir = defaultProjectsDir()) {
  const out = [];
  const coordFolder = projectFolderName(ws.base).toLowerCase();
  const wtFolders = new Map(ws.members.filter((m) => m.worktree).map((m) => [projectFolderName(m.worktree).toLowerCase(), m.name]));
  for (const d of listDirs(projectsDir)) {
    const low = d.toLowerCase();
    const isCoord = low === coordFolder, member = wtFolders.get(low) ?? null;
    if (!isCoord && !member) continue;
    const dir = path.join(projectsDir, d);
    for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
      if (f.isFile() && f.name.endsWith('.jsonl')) out.push({ file: path.join(dir, f.name), session: f.name.slice(0, -6), agent: null, kind: isCoord ? 'coordinator-session' : 'worktree-session', folderMember: member });
      if (f.isDirectory()) {
        const sub = path.join(dir, f.name, 'subagents');
        for (const s of fs.existsSync(sub) ? fs.readdirSync(sub) : []) {
          const m = /^agent-([A-Za-z0-9_-]+)\.jsonl$/.exec(s);
          if (m) out.push({ file: path.join(sub, s), session: f.name, agent: m[1], kind: 'subagent', folderMember: member });
        }
      }
    }
  }
  return out;
}

// ---------- recording ----------
/** Turn one transcript into ledger lines (one per model) with the member and change worked out. Returns { lines, target } */
export function buildLines(ws, t, { member, change, source = 'transcript' } = {}) {
  const r = readTranscript(t.file);
  const models = Object.entries(r.byModel);
  if (!models.length) return { lines: [], target: null, key: t.agent ?? t.session };
  let mem = member ?? null, chg = null, exactChange = false;
  if (t.kind === 'coordinator-session') {
    const lines = models.map(([model, c]) => ({ session: t.session, member: 'coordinator', change: null, role: 'coordinator', model, ...c, from: r.from, to: r.to, source }));
    // member "coordinator" is a label, not a workspace member
    return { lines, target: 'coordinator', key: t.session };
  }
  const info = t.kind === 'subagent' ? briefInfo(r.firstRow) : { member: null, changes: [] };
  mem = mem ?? info.member ?? t.folderMember;
  if (change) {
    const [m, id] = change.includes('/') ? change.split('/') : [mem, change];
    mem = m ?? mem; chg = id;
  } else {
    // a candidate counts only when that change exists in the member's delivery root (active or archive)
    const cands = info.changes.filter((c2) => !c2.member || c2.member === mem);
    const found = cands.find((c2) => changeDir(ws.byName[mem], c2.id));
    chg = found?.id ?? null; exactChange = !!found?.fixed;
  }
  if (mem && !ws.byName[mem]) mem = t.folderMember;   // the member must be one of the workspace's, whatever the brief text says
  if ((!mem || !KEBAB.test(mem)) && t.kind === 'subagent') {
    // a helper agent with no worker brief (research, exploration): the coordinator's own cost, counted under its session key
    const lines = models.map(([model, c]) => ({ session: t.agent, member: 'coordinator', change: null, role: 'coordinator', model, ...c, from: r.from, to: r.to, source }));
    return { lines, target: 'coordinator', key: t.agent };
  }
  if (!mem || !KEBAB.test(mem)) return { lines: [], target: null, key: t.agent ?? t.session, skipped: 'member unknown' };
  const dir = chg ? changeDir(ws.byName[mem], chg) : null;
  const lines = models.map(([model, c]) => ({ agent: t.agent ?? t.session, session: t.session, member: mem, change: dir ? chg : null, role: 'worker', model, ...c, from: r.from, to: r.to, source }));
  return { lines, target: dir ? path.join(dir, LEDGER) : 'unassigned', key: t.agent ?? t.session, exactChange };
}

/** Write the lines of one transcript where they belong; a line that moved (change found later) leaves its old place. */
export function recordTranscript(ws, t, opts = {}) {
  const b = buildLines(ws, t, opts);
  if (!b.lines.length) return { ...b, written: false };
  const unassigned = path.join(ws.base, UNASSIGNED_LEDGER);
  const coordinator = path.join(ws.base, COORDINATOR_LEDGER);
  const dest = b.target === 'coordinator' ? coordinator : b.target === 'unassigned' ? unassigned : b.target;
  // remove the agent from every other ledger first, so it is never counted in two places
  if (b.target !== 'coordinator') {
    for (const m of ws.members) for (const f of ledgerFiles(m)) if (f !== dest) removeLines(f, b.key);
    if (dest !== unassigned) removeLines(unassigned, b.key);
  }
  writeLines(dest, b.key, b.lines);
  return { ...b, written: true, dest };
}

function ledgerFiles(member) {
  if (!member.root) return [];
  const out = [];
  for (const d of listDirs(path.join(member.root, 'changes'))) if (d !== 'archive') out.push(path.join(member.root, 'changes', d, LEDGER));
  for (const d of listDirs(path.join(member.root, 'changes', 'archive'))) out.push(path.join(member.root, 'changes', 'archive', d, LEDGER));
  return out.filter((f) => fs.existsSync(f));
}

// ---------- collection and report ----------
export function collect(ws) {
  const lines = [];
  for (const m of ws.members) for (const f of ledgerFiles(m)) for (const l of readLedger(f)) lines.push({ ...l, archived: f.includes(`${path.sep}archive${path.sep}`) });
  for (const l of readLedger(path.join(ws.base, UNASSIGNED_LEDGER))) lines.push({ ...l, archived: false });
  for (const l of readLedger(path.join(ws.base, COORDINATOR_LEDGER))) lines.push({ ...l, archived: false });
  return lines;
}
export function loadPrices(ws) {
  try { return JSON.parse(fs.readFileSync(path.join(ws.base, PRICES_FILE), 'utf8')); } catch { return null; }
}
const blank = () => ({ agents: new Set(), calls: 0, input: 0, output: 0, cacheWrite: 0, cacheRead: 0, cost: 0, unpriced: new Set() });
/** headline total = input + output + cache-write; cache-read is kept apart (REQ-TOKU-003) */
export const headline = (t) => t.input + t.output + t.cacheWrite;
export function lineCost(l, prices) {
  const p = prices?.models?.[l.model];
  if (!p) return null;
  const f = { input: p.input, output: p.output, cacheWrite: p.cacheWrite, cacheRead: p.cacheRead };
  if (Object.values(f).some((x) => typeof x !== 'number')) return null;
  return (l.input * f.input + l.output * f.output + l.cacheWrite * f.cacheWrite + l.cacheRead * f.cacheRead) / 1e6;
}
function add(t, l, prices) {
  t.agents.add(l.agent ?? l.session); t.calls += l.calls; for (const k of ['input', 'output', 'cacheWrite', 'cacheRead']) t[k] += l[k];
  if (prices) { const c = lineCost(l, prices); if (c == null) t.unpriced.add(l.model); else t.cost += c; }
}
export function summarize(lines, prices = null) {
  const members = {}, changes = {}, models = {}, coordinator = blank(), total = blank();
  for (const l of lines) {
    if (l.role === 'coordinator') { add(coordinator, l, prices); add((models[l.model] ??= blank()), l, prices); continue; }
    add((members[l.member] ??= blank()), l, prices);
    add((changes[`${l.member}/${l.change ?? '(no change)'}`] ??= blank()), l, prices);
    add((models[l.model] ??= blank()), l, prices);
    add(total, l, prices);
  }
  return { members, changes, models, coordinator, total, priced: !!prices };
}
export const plain = (t) => ({ agents: t.agents.size, calls: t.calls, input: t.input, output: t.output, cacheWrite: t.cacheWrite, total: headline(t), cacheRead: t.cacheRead, ...(t.cost || t.unpriced.size ? { costEstimate: Math.round(t.cost * 100) / 100, unpricedModels: [...t.unpriced] } : {}) });

const num = (n) => (n >= 1e6 ? `${(n / 1e6).toFixed(2)}M` : n >= 1e3 ? `${(n / 1e3).toFixed(1)}k` : String(n));
function table(title, rows, priced) {
  const head = [title, 'agents', 'calls', 'input', 'output', 'cache-w', 'TOTAL', 'cache-r'];
  if (priced) head.push('تخمین $');
  const body = rows.map(([name, t]) => {
    const r = [name, String(t.agents.size), String(t.calls), num(t.input), num(t.output), num(t.cacheWrite), num(headline(t)), num(t.cacheRead)];
    if (priced) r.push(t.unpriced.size ? `${t.cost.toFixed(2)}+?` : t.cost.toFixed(2));
    return r;
  });
  const all = [head, ...body];
  const w = head.map((_, i) => Math.max(...all.map((r) => r[i].length)));
  return all.map((r, ri) => r.map((c, i) => (i === 0 ? c.padEnd(w[i]) : c.padStart(w[i]))).join('  ') + (ri === 0 ? '' : '')).join('\n');
}
const byTotal = (o) => Object.entries(o).sort((a, b) => headline(b[1]) - headline(a[1]));

/** The text of `aipdk usage …` (REQ-TOKU-005). */
export function report(ws, { change, member, all, json } = {}) {
  const prices = loadPrices(ws);
  let lines = collect(ws);
  let scope = 'all';
  if (change) {
    const [m, id] = change.includes('/') ? change.split('/') : [null, change];
    lines = lines.filter((l) => l.role !== 'coordinator' && l.change === id && (!m || l.member === m)); scope = `change ${change}`;
  } else if (member) {
    lines = lines.filter((l) => l.role !== 'coordinator' && l.member === member); scope = `member ${member}`;
  }
  const s = summarize(lines, prices);
  if (json) {
    const o = (x) => Object.fromEntries(Object.entries(x).map(([k, v]) => [k, plain(v)]));
    return JSON.stringify({ scope, definition: 'total = input + output + cacheWrite; cacheRead is separate', members: o(s.members), changes: o(s.changes), models: o(s.models), coordinator: plain(s.coordinator), total: plain(s.total), priced: s.priced }, null, 2);
  }
  const out = [`Token usage — ${scope}   (TOTAL = input + output + cache-write; cache-r is shown apart, not added)`];
  if (!lines.length) { out.push('no usage recorded yet (aipdk usage record …)'); return out.join('\n'); }
  if (change) {
    const rows = lines.map((l) => [`${l.agent} ${l.model}`, { agents: new Set([l.agent]), calls: l.calls, input: l.input, output: l.output, cacheWrite: l.cacheWrite, cacheRead: l.cacheRead, cost: lineCost(l, prices) ?? 0, unpriced: new Set(prices && lineCost(l, prices) == null ? [l.model] : []) }]);
    out.push(table('AGENT / MODEL', rows, s.priced), '', table('CHANGE', [[change, s.total]], s.priced));
  } else if (member) {
    out.push(table('CHANGE', byTotal(s.changes), s.priced), '', table('MEMBER', [[member, s.total]], s.priced));
  } else {
    out.push(table('MEMBER', [...byTotal(s.members), ['sum of members', s.total], ...(s.coordinator.calls ? [['هماهنگی (coordinator, own)', s.coordinator]] : [])], s.priced));
    out.push('', table('CHANGE', byTotal(s.changes), s.priced), '', table('MODEL', byTotal(s.models), s.priced));
  }
  if (s.priced && [...Object.values(s.models)].some((m) => m.unpriced.size)) out.push('', 'تخمین: some models have no complete price in usage-prices.json; their cost is left out ("+?")');
  else if (s.priced) out.push('', 'تخمین: cost is an estimate from the prices in usage-prices.json');
  const un = Object.entries(s.changes).filter(([k]) => k.endsWith('/(no change)'));
  if (un.length) out.push(`note: ${un.length} member group(s) have usage with no change id found (listed as "(no change)")`);
  return out.join('\n');
}

/** One line per member for `aipdk board` (REQ-TOKU-005). */
export function boardLines(ws) {
  const s = summarize(collect(ws), null);
  const lines = {};
  for (const [name, t] of Object.entries(s.members)) lines[name] = `tokens: total ${num(headline(t))} (output ${num(t.output)}, cache-read ${num(t.cacheRead)}) by ${t.agents.size} agent(s)`;
  if (s.coordinator.calls) lines['(coordinator)'] = `هماهنگی tokens: total ${num(headline(s.coordinator))} (output ${num(s.coordinator.output)}, cache-read ${num(s.coordinator.cacheRead)})`;
  return lines;
}

// ---------- CLI ----------
/** `usage record|backfill|<report>` — returns an exit code. */
export function usageMain(a, wsFile, out, cwd = process.cwd()) {
  const ws = loadWorkspace(wsFile);
  const sub = a._[1];
  const projects = typeof a.projects === 'string' ? path.resolve(cwd, a.projects) : defaultProjectsDir();
  if (sub === 'record') {
    const all = findTranscripts(ws, projects);
    if (a.coordinator) {
      const sessions = all.filter((t) => t.kind === 'coordinator-session' && (typeof a.session !== 'string' || t.session === a.session));
      if (!sessions.length) { out('no coordinator session transcript found'); return 1; }
      for (const t of sessions) { const r = recordTranscript(ws, t); if (r.written) out(`coordinator ${t.session}: ${r.lines.map((l) => `${l.model} ${l.calls} calls`).join(', ')}`); }
      return 0;
    }
    if (typeof a.agent !== 'string' || !ID.test(a.agent)) { out('usage: usage record --agent <agent-id> [--change <member>/<id>] [--member m] | --coordinator [--session <id>]'); return 2; }
    const t = all.find((x) => x.agent === a.agent);
    if (!t) { out(`no transcript found for agent ${a.agent} (looked in ${projects})`); return 1; }
    if (typeof a.change === 'string' && !/^([a-z0-9-]+\/)?[a-z0-9]+(-[a-z0-9]+)*$/.test(a.change)) { out('--change must be <member>/<id>'); return 2; }
    const r = recordTranscript(ws, t, { member: typeof a.member === 'string' ? a.member : undefined, change: typeof a.change === 'string' ? a.change : undefined });
    if (!r.written) { out(`nothing recorded for ${a.agent}${r.skipped ? ` (${r.skipped})` : ' (no usage in transcript)'}`); return 1; }
    const w = r.lines.reduce((x, l) => x + l.input + l.output + l.cacheWrite, 0);
    out(`recorded ${a.agent}: ${r.lines[0].member}/${r.lines[0].change ?? '(no change)'}, ${r.lines.reduce((x, l) => x + l.calls, 0)} calls, total ${num(w)} (cache-read ${num(r.lines.reduce((x, l) => x + l.cacheRead, 0))}) → ${path.relative(ws.base, r.dest)}`);
    return 0;
  }
  if (sub === 'backfill') {
    const all = findTranscripts(ws, projects);
    let ok = 0, unassigned = 0, skipped = 0, fixed = 0; const bymember = {};
    for (const t of all) {
      const opts = { source: 'backfill' };
      const b = buildLines(ws, t, opts);
      if (!b.lines.length) { skipped++; continue; }
      if (a.apply) recordTranscript(ws, t, opts);
      ok++; if (b.target === 'unassigned') unassigned++; if (b.exactChange) fixed++;
      bymember[b.lines[0].member] = (bymember[b.lines[0].member] ?? 0) + 1;
    }
    out(`${a.apply ? 'backfilled' : 'dry run — would back-fill'} ${ok} transcript(s) (${Object.entries(bymember).map(([k, v]) => `${k} ${v}`).join(', ')}); ${unassigned} without a change id found; ${skipped} skipped (no usage)${a.apply ? '' : '; re-run with --apply to write'}`);
    return 0;
  }
  if (sub && sub !== 'report') { out(`unknown usage command "${sub}"`); return 2; }
  out(report(ws, { change: typeof a.change === 'string' ? a.change : undefined, member: typeof a.member === 'string' ? a.member : undefined, all: !!a.all, json: !!a.json }));
  return 0;
}
