#!/usr/bin/env node
// aipdk — mechanical checks and operations for 05_RULES/SPEC-CHANGE-CONTRACT.md.
// Zero dependencies; Node >= 18.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync, spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import * as notify from './notify.mjs';
import { usageMain, loadWorkspace, boardLines } from './usage.mjs';
import { deployMain } from './deploy.mjs';

export const STAGES = ['proposed', 'clarified', 'approved', 'planned', 'implementing', 'verifying', 'shipped', 'archived', 'abandoned'];
export const WORKFLOWS = ['change-to-production', 'feature-to-production', 'bug-to-fix', 'idea-to-product', 'idea-to-product-fast', 'knowledge-base-to-rag'];
const RISKS = ['low', 'medium', 'high'];
const KEBAB = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const REQ_HEAD = /^### (REQ-([A-Z0-9]+)-(\d{3,})): (.+?)\s*$/;
const DELTA_HEAD = /^## (ADDED|MODIFIED|REMOVED|RENAMED) Requirements\s*$/;
const TEMPLATES = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '04_TEMPLATES');
export const CREATOR = 'm.s.maheri (https://www.linkedin.com/in/sadegh-maheri)';
export const kitVersion = () => { try { return fs.readFileSync(path.resolve(TEMPLATES, '..', 'VERSION'), 'utf8').trim(); } catch { return 'unknown'; } };

// ---------- text helpers ----------
const stripComments = (s) => s.replace(/<!--[\s\S]*?-->/g, '');
const lines = (s) => s.replace(/\r\n/g, '\n').split('\n');
const eolOf = (s) => (s.includes('\r\n') ? '\r\n' : '\n');
const today = () => new Date().toISOString().slice(0, 10);
const read = (p) => (fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : null);
const hasContent = (s) => stripComments(s).split('\n').some((l) => l.trim() && !/^#/.test(l.trim()));

// ---------- token budgets (05_RULES/COMMON-PROTOCOL.md §13) ----------
export const DEFAULT_BUDGETS = { contextTokens: 1500, proposalTokens: 1200, statusLogLines: 12, specRequirements: 25 };
export const approxTokens = (s) => Math.ceil(stripComments(s ?? '').trim().length / 4);
export function loadBudgets(root) {
  try {
    const cfg = JSON.parse(fs.readFileSync(path.join(root, 'aipdk.json'), 'utf8'));
    return { ...DEFAULT_BUDGETS, ...(cfg.budgets ?? {}) };
  } catch { return { ...DEFAULT_BUDGETS }; }
}
const statusLogLines = (status) => (/## Log\s*\n([\s\S]*)$/.exec(stripComments(status ?? ''))?.[1] ?? '').split('\n').filter((l) => /^\s*- /.test(l)).length;
/** Log lines whose stage goes backward without "moved back" (a manual line written before `aipdk advance`). */
export function logOrderProblems(status) {
  const log = (/## Log\s*\n([\s\S]*)$/.exec(stripComments(status ?? ''))?.[1] ?? '').split('\n');
  const out = [];
  let prev = -1, prevStage = null;
  for (const l of log) {
    const m = /^\s*- \d{4}-\d{2}-\d{2} (\S+)\s+—\s*(.*)$/.exec(l);
    if (!m) continue;
    const i = STAGES.indexOf(m[1]);
    if (i < 0) continue; // "(none)" and other notes
    if (i < prev && !/moved back/i.test(m[2])) out.push(`"${m[1]}" after "${prevStage}"`);
    prev = i; prevStage = m[1];
  }
  return out;
}

// ---------- spec parsing ----------
/** Split a spec (or delta section) into ordered segments: text runs and requirement blocks. */
export function parseSpec(text) {
  const segs = [];
  let cur = null;
  for (const line of lines(text)) {
    const m = REQ_HEAD.exec(line);
    if (m) {
      cur = { type: 'req', id: m[1], code: m[2], title: m[4], lines: [line] };
      segs.push(cur);
    } else if (/^#{1,3} /.test(line) || !cur) {
      if (!cur || cur.type !== 'text' || /^#{1,3} /.test(line)) {
        cur = { type: 'text', lines: [line] };
        segs.push(cur);
      } else cur.lines.push(line);
    } else cur.lines.push(line);
  }
  const header = stripComments(text);
  const code = /^Code:\s*([A-Z0-9]+)\s*$/m.exec(header)?.[1] ?? null;
  const title = /^# (.+)$/m.exec(header)?.[1]?.trim() ?? null;
  return { segs, code, title, reqs: segs.filter((s) => s.type === 'req') };
}

export function checkReq(req, where) {
  const errs = [];
  const body = stripComments(req.lines.slice(1).join('\n'));
  const firstPara = body.trim().split(/\n\s*\n|\n(?=####)/)[0] ?? '';
  if (!/\b(SHALL|MUST)\b/.test(firstPara)) errs.push(`${where} ${req.id}: first paragraph must contain SHALL or MUST`);
  const scen = body.split(/^#### Scenario:/m).slice(1);
  if (!scen.length) errs.push(`${where} ${req.id}: needs at least one "#### Scenario:"`);
  scen.forEach((s, i) => {
    if (!/\bWHEN\b/.test(s) || !/\bTHEN\b/.test(s)) errs.push(`${where} ${req.id}: scenario ${i + 1} needs WHEN and THEN`);
  });
  if (/<title>|<observable|<condition>|<result>|\{\{/.test(req.lines.join('\n'))) errs.push(`${where} ${req.id}: template placeholder left in requirement`);
  return errs;
}

export function parseDelta(text) {
  const clean = stripComments(text);
  const out = { header: '', ADDED: [], MODIFIED: [], REMOVED: [], RENAMED: [], errors: [] };
  const parts = [];
  let cur = { kind: 'header', body: [] };
  for (const line of lines(clean)) {
    const m = DELTA_HEAD.exec(line);
    if (m) { parts.push(cur); cur = { kind: m[1], body: [] }; } else cur.body.push(line);
  }
  parts.push(cur);
  for (const p of parts) {
    const body = p.body.join('\n');
    if (p.kind === 'header') { out.header = body; if (/^### REQ-/m.test(body)) out.errors.push('requirement outside an ADDED/MODIFIED/REMOVED/RENAMED section'); continue; }
    if (p.kind === 'RENAMED') {
      for (const l of p.body) {
        if (!l.trim()) continue;
        const m = /^- (REQ-[A-Z0-9]+-\d{3,}): (.+?)\s*$/.exec(l);
        if (m) out.RENAMED.push({ id: m[1], title: m[2] }); else out.errors.push(`RENAMED: unparseable line "${l.trim()}"`);
      }
      continue;
    }
    const reqs = parseSpec(body).reqs;
    if (/^### (?!REQ-[A-Z0-9]+-\d{3,}: )/m.test(body)) out.errors.push(`${p.kind}: heading is not "### REQ-<CODE>-<NNN>: <title>" (placeholder id?)`);
    out[p.kind].push(...reqs);
  }
  return out;
}

// ---------- change parsing ----------
export function parseStatus(text) {
  const c = stripComments(text ?? '');
  const f = (k) => new RegExp(`^- ${k}:\\s*(.+?)\\s*$`, 'm').exec(c)?.[1] ?? null;
  return { workflow: f('Workflow'), stage: f('Stage'), risk: f('Risk'), size: f('Size') ?? 'standard', owner: f('Owner'), branch: f('Branch'), next: f('Next'), dependsOn: parseDeps(f('Depends on')) };
}
/** "Depends on: shared/theme-layer, trip/x" → ['shared/theme-layer', 'trip/x']; "none" or missing → []. */
export const parseDeps = (v) => (!v || /^(none|n\/a|-)$/i.test(v.trim()) ? [] : v.split(/[,\s]+/).map((x) => x.replace(/`/g, '')).filter(Boolean));
export const parseItems = (text, re) => lines(stripComments(text ?? '')).map((l) => re.exec(l)).filter(Boolean);
export const parseTasks = (text) => parseItems(text, /^\s*- \[( |x|X)\] (\S+) (.*)$/).map((m) => ({ done: m[1] !== ' ', num: m[2], text: m[3] }));
/** A gate line; a note after the state ("[resolved 2026-12-09: …]") or the severity ("FATAL (F1):") is read, not a reason to skip the gate. */
const GATE_LINE = /^- \[(\w+)([^\]]*)\] (G\d+) (FATAL|QUALITY)\b([^:]*):\s*(.*)$/;
export const parseGates = (text) => parseItems(text, GATE_LINE).map((m) => ({ state: m[1], id: m[3], sev: m[4], note: `${m[2]} ${m[5]}`.trim(), text: m[6] }));
/** Lines that look like a gate but are not read as one; "G6 update …" notes of a gate that has its own line are fine. */
export function unreadGates(text) {
  const ids = new Set(parseGates(text).map((g) => g.id));
  return lines(stripComments(text ?? '')).filter((l) => /^\s*[-*] \[[^\]]*\]/.test(l) && !GATE_LINE.test(l))
    .filter((l) => { const u = /^- \[\w+[^\]]*\] (G\d+) (update|note)\b/i.exec(l); return !(u && ids.has(u[1])); });
}
const isClosed = (g) => g.state === 'resolved' || g.state === 'accepted';
/** The owner's own words near his name, or a decision-log id. */
const OWNER_WORDS = /(\bowner\b|مالک)[^«"“\n]{0,80}[«"“][^»"”]{2,}[»"”]|[«"“][^»"”]{2,}[»"”][^\n]{0,25}(\bowner\b|مالک)|\bD-\d+/i;
const OWNER_DECIDES = /(approv|accept|confirm)[^.;]{0,60}\bowner\b|\bowner\b[^.;]{0,40}(approv|accept|confirm)|(تأیید|پذیرش)[^.;]{0,40}مالک/i;
/** Closed gates that are the owner's decision but carry neither his words nor a decision id. */
export const gatesWithoutOwnerWords = (gates) => gates.filter((g) => isClosed(g) && (g.state === 'accepted' || OWNER_DECIDES.test(`${g.note} ${g.text}`)) && !OWNER_WORDS.test(`${g.note} ${g.text}`));
/** The gate's own text admits that the owner's answer or action is missing. */
const UNMET = /\b(?:was|were|is|are|has|have)(?: been)? (?:not|never)(?: \w+){0,2} (?:confirmed|answered|taken|met)\b|(?:تأیید|انجام|گرفته) نشده/i;
/** Something the owner does himself before the release: an export or backup on his own devices. */
const OWNER_ACTS = /\bowner\b[^.;]{0,60}\b(?:exports?|backs? up|takes? (?:an? )?(?:export|backup))\b|\b(?:exports?|backups?)\b[^.;]{0,60}\bphones?\b|(?:خروجی|پشتیبان)[^.;]{0,60}(?:\bphones?\b|گوشی|مالک)/i;
const RELEASE_ORDER = /منتشر|انتشار|بفرست|\b(?:publish|release|ship|deploy|go ahead)\b/i;
const ownerSaid = (t) => [...t.matchAll(/(?:\bowner\b|مالک)[^«"“\n]{0,80}[«"“]([^»"”]{2,})[»"”]/gi)].map((m) => m[1]);
/** Closed gates whose condition was not confirmed: the text says so, or a FATAL gate waits for the owner's act and only his release order is recorded. */
export const gatesNotConfirmed = (gates) => gates.filter((g) => {
  if (!isClosed(g)) return false;
  const t = `${g.note} ${g.text}`;
  if (UNMET.test(t) && /\bowner\b|مالک/i.test(t)) return true;
  const said = ownerSaid(t);
  return g.state === 'resolved' && g.sev === 'FATAL' && OWNER_ACTS.test(t) && said.length > 0 && said.every((w) => RELEASE_ORDER.test(w));
});
export const parseClarifications = (text) => parseItems(text, /^- \[(\w+)\] (Q\d+) \((BLOCKING|MATERIAL|NON-BLOCKING)\):/).map((m) => ({ state: m[1], id: m[2], cls: m[3] }));

// ---------- root discovery ----------
const isDeliveryRoot = (d) => fs.existsSync(path.join(d, 'changes')) || fs.existsSync(path.join(d, 'specs'));

/** Delivery root: --root, else $AIPDK_ROOT, else the nearest ./delivery upward from cwd. */
export function findRoot(start, explicit, env = process.env) {
  const given = explicit ?? (env.AIPDK_ROOT ? path.resolve(start, env.AIPDK_ROOT) : null);
  if (given) {
    let r = path.resolve(given);
    if (!isDeliveryRoot(r) && isDeliveryRoot(path.join(r, 'delivery'))) r = path.join(r, 'delivery');
    if (!isDeliveryRoot(r)) throw new Error(`not a delivery root: ${r} (expected a folder containing changes/ or specs/, or an app folder with delivery/ inside)`);
    return r;
  }
  let dir = path.resolve(start);
  for (;;) {
    if (path.basename(dir) === 'delivery' && (fs.existsSync(path.join(dir, 'changes')) || fs.existsSync(path.join(dir, 'specs')))) return dir;
    const cand = path.join(dir, 'delivery');
    if (fs.existsSync(path.join(cand, 'changes')) || fs.existsSync(path.join(cand, 'specs'))) return cand;
    const up = path.dirname(dir);
    if (up === dir) return null;
    dir = up;
  }
}

const listDirs = (p) => (fs.existsSync(p) ? fs.readdirSync(p, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort() : []);
export const activeChanges = (root) => listDirs(path.join(root, 'changes')).filter((n) => n !== 'archive');
const baseSpecPath = (root, cap) => path.join(root, 'specs', cap, 'spec.md');

export function loadBaseSpecs(root) {
  const specs = {};
  for (const cap of listDirs(path.join(root, 'specs'))) {
    const t = read(baseSpecPath(root, cap));
    if (t != null) specs[cap] = { text: t, ...parseSpec(t) };
  }
  return specs;
}

// ---------- validation ----------
export function validateSpecs(root) {
  const errors = [], warnings = [];
  const specs = loadBaseSpecs(root);
  const budgets = loadBudgets(root);
  const bases = evidenceBases(root);
  const codes = {};
  for (const [cap, s] of Object.entries(specs)) {
    const w = `specs/${cap}`;
    if (!KEBAB.test(cap)) errors.push(`${w}: capability folder must be kebab-case`);
    if (!s.title) errors.push(`${w}: missing "# <title>"`);
    if (!s.code) { errors.push(`${w}: missing "Code: <CODE>" line`); continue; }
    if (codes[s.code]) errors.push(`${w}: Code ${s.code} already used by specs/${codes[s.code]}`);
    codes[s.code] = cap;
    const seen = new Set();
    for (const r of s.reqs) {
      if (r.code !== s.code) errors.push(`${w} ${r.id}: prefix does not match Code ${s.code}`);
      if (seen.has(r.id)) errors.push(`${w} ${r.id}: duplicate id`);
      seen.add(r.id);
      errors.push(...checkReq(r, w));
      if (!/^Source:\s*(FACT|DECISION|INFERRED|ASSUMPTION)\b/m.test(r.lines.join('\n'))) warnings.push(`${w} ${r.id}: no "Source: FACT|DECISION|INFERRED|ASSUMPTION" line`);
      const ev = factWarning(r, w, bases, s.text);
      if (ev) warnings.push(ev);
    }
    if (!s.reqs.length) warnings.push(`${w}: no requirements`);
    if (s.reqs.length > budgets.specRequirements) warnings.push(`${w}: ${s.reqs.length} requirements exceed the budget of ${budgets.specRequirements} — split the capability (COMMON-PROTOCOL §13)`);
  }
  return { errors, warnings };
}

function loadChange(root, id, dir = path.join(root, 'changes', id)) {
  const f = (n) => read(path.join(dir, n));
  const deltas = {};
  for (const cap of listDirs(path.join(dir, 'specs'))) {
    const t = read(path.join(dir, 'specs', cap, 'spec.md'));
    if (t != null) deltas[cap] = { text: t, ...parseDelta(t) };
  }
  return { id, dir, status: f('STATUS.md'), proposal: f('proposal.md'), clar: f('clarifications.md'), gates: f('gates.md'), tasks: f('tasks.md'), context: f('context.md'), design: f('design.md'), deltas };
}

/** Validate a change. `asStage` checks the conditions of a stage the change is about to enter. */
/** An Evidence line that records a code review (a "review/" screenshots folder is not one). */
const REVIEW_RECORD = /\b(?:code|self|peer)[- ]review|\breviewed by\b|بازبینی کد/i;

export function validateChange(root, id, { asStage } = {}) {
  const errors = [], warnings = [];
  const E = (m) => errors.push(`${id}: ${m}`), W = (m) => warnings.push(`${id}: ${m}`);
  if (!KEBAB.test(id)) E('change id must be kebab-case');
  const c = loadChange(root, id);
  for (const [k, n] of [['status', 'STATUS.md'], ['proposal', 'proposal.md'], ['clar', 'clarifications.md'], ['gates', 'gates.md']]) if (c[k] == null) E(`missing ${n}`);
  if (c.status == null) return { errors, warnings, change: c };

  const st = parseStatus(c.status);
  if (asStage) st.stage = asStage;
  if (!['standard', 'light'].includes(st.size)) E(`STATUS Size must be standard|light (is "${st.size}")`);
  const si = STAGES.indexOf(st.stage);
  if (si < 0) E(`STATUS Stage "${st.stage}" is not one of ${STAGES.join('|')}`);
  if (!WORKFLOWS.includes(st.workflow)) E(`STATUS Workflow "${st.workflow}" is not one of ${WORKFLOWS.join('|')}`);
  const at = (s) => si >= STAGES.indexOf(s) && st.stage !== 'abandoned';
  if (!RISKS.includes(st.risk)) (at('clarified') ? E : W)(`STATUS Risk must be low|medium|high (is "${st.risk}")`);
  if (!st.next || /^<|^$/.test(st.next)) W('STATUS Next is empty');

  // proposal & deltas
  const specs = loadBaseSpecs(root);
  const prop = stripComments(c.proposal ?? '');
  const impact = /^- Spec impact:\s*(.*)$/m.exec(prop)?.[1]?.trim() ?? '';
  const noSpecImpact = /^none\b/i.test(impact);
  if (!impact) W('proposal: "- Spec impact:" is empty (write "deltas" or "none — <reason>")');
  else if (/<[^>]+>/.test(impact)) (at('clarified') ? E : W)('proposal: "- Spec impact:" still has a placeholder');
  const why = /^## Why[^\n]*\n([\s\S]*?)(?=^## |(?![\s\S]))/m.exec(prop)?.[1] ?? '';
  if (!why.trim()) (at('clarified') ? E : W)('proposal: "## Why" is empty');
  const caps = Object.keys(c.deltas);
  if (!noSpecImpact && !caps.length) E('no spec deltas under specs/<capability>/spec.md and proposal does not declare "Spec impact: none"');
  if (noSpecImpact && caps.length) W('proposal says "Spec impact: none" but deltas exist');

  const changeIds = new Set();
  for (const cap of caps) {
    const d = c.deltas[cap], base = specs[cap], w = `delta ${cap}`;
    d.errors.forEach((m) => E(`${w}: ${m}`));
    const header = parseSpec(d.header);
    const code = base?.code ?? header.code;
    if (!base && (d.MODIFIED.length || d.REMOVED.length || d.RENAMED.length)) E(`${w}: no base spec — only ADDED is allowed (run spec-baseline first)`);
    if (!base && !header.code) E(`${w}: new capability needs a header with "# <title>" and "Code: <CODE>"`);
    const baseIds = new Set(base?.reqs.map((r) => r.id) ?? []);
    const total = d.ADDED.length + d.MODIFIED.length + d.REMOVED.length + d.RENAMED.length;
    if (!total) E(`${w}: delta has no requirements`);
    for (const r of [...d.ADDED, ...d.MODIFIED, ...d.REMOVED]) if (code && r.code !== code) E(`${w} ${r.id}: prefix does not match Code ${code}`);
    for (const r of [...d.ADDED, ...d.MODIFIED]) { const ev = factWarning(r, `${id}: ${w}`, evidenceBases(root), d.text); if (ev) warnings.push(ev); }
    for (const r of d.ADDED) { if (baseIds.has(r.id)) E(`${w} ${r.id}: ADDED but already exists in base spec`); errors.push(...checkReq(r, `${id}: ${w}`)); }
    for (const r of d.MODIFIED) { if (!baseIds.has(r.id)) E(`${w} ${r.id}: MODIFIED but not in base spec`); errors.push(...checkReq(r, `${id}: ${w}`)); }
    for (const r of d.REMOVED) { if (!baseIds.has(r.id)) E(`${w} ${r.id}: REMOVED but not in base spec`); if (!/^Reason:\s*\S/m.test(r.lines.join('\n'))) E(`${w} ${r.id}: REMOVED needs "Reason:"`); }
    for (const r of d.RENAMED) if (!baseIds.has(r.id)) E(`${w} ${r.id}: RENAMED but not in base spec`);
    for (const r of [...d.ADDED, ...d.MODIFIED, ...d.REMOVED, ...d.RENAMED]) {
      if (changeIds.has(r.id)) E(`${w} ${r.id}: appears more than once in this change`);
      changeIds.add(r.id);
    }
  }

  // clarifications & gates
  const clar = parseClarifications(c.clar);
  if (at('clarified')) clar.filter((q) => q.cls !== 'NON-BLOCKING' && q.state === 'open').forEach((q) => E(`clarified+ with open ${q.cls} ${q.id}`));
  clar.filter((q) => !['open', 'resolved'].includes(q.state)).forEach((q) => E(`${q.id}: state must be open|resolved`));
  const gates = parseGates(c.gates);
  gates.filter((g) => !['open', 'planned', 'resolved', 'accepted'].includes(g.state)).forEach((g) => E(`${g.id}: state must be open|planned|resolved|accepted`));
  unreadGates(c.gates).forEach((l) => E(`gates.md: not read as a gate, so nothing checks it: "${l.trim().slice(0, 90)}" — write "- [open|planned|resolved|accepted] G<n> FATAL|QUALITY: …"`));
  gates.filter((g) => isClosed(g) && /still (owed|open|pending|needed)|not yet (shown|approved|done|checked)|هنوز (لازم|مانده|باز)/i.test(`${g.note} ${g.text}`)).forEach((g) => E(`${g.id}: ${g.state}, but its own text says it is still owed — a gate decided later is "planned"`));
  gatesNotConfirmed(gates).forEach((g) => E(`${g.id}: ${g.state}, but the owner has not confirmed its condition (his release order is not that). Ask him about this condition alone, for example "have you taken the export on both phones?", and record: owner <date> «his answer». Until then it is "planned"; do not only reword the note`));
  if (c.gates != null && !gates.length && !/none identified/i.test(c.gates)) W('gates.md lists no gates (write "- none identified — <reason>" if intentional)');
  if (at('approved')) gates.filter((g) => g.state === 'open').forEach((g) => E(`approved+ with open gate ${g.id} (${g.sev}) — once the owner agreed how and when it is decided (screenshots, a check after coding), it is "planned"`));
  if (at('shipped')) gates.filter((g) => g.state === 'planned').forEach((g) => E(`shipped+ with gate ${g.id} still planned — resolve it first`));

  // rollback (contract §5a): medium/high risk needs a plan before approval; the restore point is recorded at implementing
  if (at('approved') && st.size !== 'light') {
    const rb = rollbackPlan(c);
    if (!rb.ok) (st.risk === 'medium' || st.risk === 'high' ? E : W)(`approved+ needs a rollback plan: proposal "## Rollback plan" with Code and Data lines (or design.md "## Rollback plan")${rb.missing.length ? ` — missing ${rb.missing.join(', ')}` : ''}`);
  }
  if (at('verifying') && !restorePointOf(c.status)) W('STATUS has no "Restore point" — record the commit a rollback returns to (aipdk advance records it when entering implementing)');

  // tasks & context
  const known = new Set([...changeIds, ...Object.values(specs).flatMap((s) => s.reqs.map((r) => r.id))]);
  if (at('planned')) {
    if (c.tasks == null) E('planned+ requires tasks.md');
    // light changes (SPEC-CHANGE-CONTRACT §11) may skip the context pack
    if (c.context == null) { if (st.size !== 'light') E('planned+ requires context.md (or Size: light)'); }
    else if (!hasContent(c.context.replace(/^## .*$/gm, ''))) E('context.md has no content');
  }
  if (c.tasks != null) {
    const tasks = parseTasks(c.tasks);
    if (at('planned') && !tasks.length) E('tasks.md has no tasks');
    for (const t of tasks) {
      const ids = t.text.match(/REQ-[A-Z0-9]+-\d{3,}/g) ?? [];
      if (/REQ-XXX-NNN|<task>/.test(t.text)) E(`task ${t.num}: template placeholder`);
      else if (!ids.length && !/\(non-functional\)/.test(t.text)) (at('planned') ? E : W)(`task ${t.num}: cite a requirement id or "(non-functional)"`);
      ids.filter((x) => !known.has(x)).forEach((x) => E(`task ${t.num}: unknown requirement ${x}`));
    }
    if (at('verifying')) tasks.filter((t) => !t.done).forEach((t) => E(`verifying+ with unchecked task ${t.num}`));
    if (!asStage && st.stage === 'planned' && tasks.some((t) => t.done)) W(`${tasks.filter((t) => t.done).length} task(s) done but stage is still planned — run: aipdk advance ${id} implementing`);
    if (at('shipped')) {
      const ev = /## Evidence\s*\n([\s\S]*)$/.exec(c.tasks)?.[1] ?? '';
      if (!hasContent(ev)) E('shipped+ requires content under tasks.md "## Evidence"');
    }
    if (at('planned') && st.size !== 'light' && tasks.length && !/aipdk(\.mjs)?\s+trace|`trace --change/.test(c.tasks)) W('tasks.md has no `aipdk trace --change <id>` step (implementation-planning; contract §13)');
    if (['verifying', 'shipped'].includes(st.stage) && st.size !== 'light' && tasks.length && !fs.existsSync(path.join(changeDir(root, id), 'review.md')) && !REVIEW_RECORD.test(stripComments(/## Evidence\s*\n([\s\S]*)$/.exec(c.tasks)?.[1] ?? ''))) W('no code review recorded — run code-review and write one line under tasks.md "## Evidence" (who reviewed, findings or "no open finding"), or a review.md');
  }
  // token budgets (COMMON-PROTOCOL §13): warnings; --strict turns them into errors
  const budgets = loadBudgets(root);
  const fix = 'link instead of copying, split the change, or move detail to a file read on demand';
  if (c.context != null && approxTokens(c.context) > budgets.contextTokens) W(`context.md ~${approxTokens(c.context)} tokens exceeds the budget of ${budgets.contextTokens} — ${fix}`);
  if (c.proposal != null && approxTokens(c.proposal) > budgets.proposalTokens) W(`proposal.md ~${approxTokens(c.proposal)} tokens exceeds the budget of ${budgets.proposalTokens} — ${fix}`);
  // light changes must stay small (contract §11); a security-relevant change needs a security gate (security-review §2)
  if (st.size === 'light') {
    const nTasks = parseTasks(c.tasks).length;
    const bullets = (/^## What changes[^\n]*\n([\s\S]*?)(?=^## |(?![\s\S]))/m.exec(prop)?.[1] ?? '').split('\n').filter((l) => /^\s*- \S/.test(l)).length;
    if (nTasks > 8 || bullets > 4) W(`Size: light but ${nTasks} tasks / ${bullets} behavior changes — contract §11 allows light only for one module or file set; consider Size: standard`);
  }
  const sec = /^- Security \/ privacy:\s*(.*)$/m.exec(prop)?.[1]?.trim() ?? '';
  if (sec && !/^(none|n\/a|no\b|-)/i.test(sec) && c.gates != null && !/security/i.test(stripComments(c.gates))) W('proposal names a security/privacy impact but gates.md has no security gate (security-review §2)');
  for (const p of logOrderProblems(c.status)) W(`STATUS.md log goes back in stage: ${p} without "moved back" — write the log line after aipdk advance, not before`);
  const logLines = statusLogLines(c.status);
  if (logLines > budgets.statusLogLines) W(`STATUS.md log has ${logLines} lines (budget ${budgets.statusLogLines}) — move older lines to STATUS-HISTORY.md`);
  return { errors, warnings, change: c, status: st };
}

// ---------- evidence gate (COMMON-PROTOCOL §6) ----------
const DOC_FILE = /^[\w.-]+\.(json|ya?ml|toml|md|sql|lock|env|ini|xml|gradle|csproj)$/i;
/** Folders a cited path may be relative to: the app (parent of the delivery root) and up to two levels above (monorepo). */
export const evidenceBases = (root) => [...new Set([1, 2, 3].map((n) => path.resolve(root, ...Array(n).fill('..'))))];

/** The first checkable file reference in an evidence text: "src/a.js:88", "trips.js:4-9", "package.json". */
export function evidencePath(text) {
  for (const m of (text ?? '').matchAll(/(?:^|[\s(`'"«;,])((?:\.{1,2}\/)?[\w@.-]+(?:\/[\w@.-]+)*\.[A-Za-z0-9]+)(?::(\d+)(?:-(\d+))?)?(?=$|[\s)`'"»;,.])/g)) {
    const [, p, a] = m;
    if (p.includes('/') || a || DOC_FILE.test(p)) return { path: p, line: a ? Number(a) : null };
  }
  return null;
}

// Files of the app, relative and '/'-separated, so a citation by file name ("admin.js:101") or partial path
// ("routes/admin.js") still resolves — specs often name the full path once, under "## Scope".
const INDEX_SKIP = new Set(['node_modules', '.git', 'dist', 'build', 'out', '.wrangler', '.turbo', '.next', 'graphify-out', 'delivery', 'coverage', 'vendor', 'target', '.venv', 'venv', '__pycache__']);
const fileIndexes = new Map();
function fileIndex(dir) {
  if (fileIndexes.has(dir)) return fileIndexes.get(dir);
  const out = [];
  const walk = (d, rel, depth) => {
    if (depth > 12 || out.length >= 50000) return;
    let entries;
    try { entries = fs.readdirSync(d, { withFileTypes: true }); } catch { return; }
    for (const e of entries) {
      if (INDEX_SKIP.has(e.name)) continue;
      const r = rel ? `${rel}/${e.name}` : e.name;
      if (e.isDirectory()) walk(path.join(d, e.name), r, depth + 1); else if (e.isFile()) out.push(r);
    }
  };
  walk(dir, '', 0);
  fileIndexes.set(dir, out);
  return out;
}

/**
 * Can this evidence be checked? ok | external (a record, commit, decision or URL — nothing on disk to open)
 * | none (nothing to check) | missing-file | missing-line | ambiguous (a file name several app files share).
 * A path not found as written is looked up in the app's files by its ending; when several match, the paths the
 * surrounding document names (`context`, e.g. the whole spec with its "## Scope") decide.
 */
export function checkEvidence(text, bases, context = '') {
  const t = stripComments(text ?? '').trim();
  if (!t || /^</.test(t)) return { state: 'none' };
  let ref = evidencePath(t);
  // a bare file name with no path or line ("observed in CalendarView.tsx") counts only when the app has that file,
  // so a word like "Node.js" is never taken for one
  if (!ref && bases[0]) {
    for (const m of t.matchAll(/(?:^|[\s(`'"«;,])([\w@-][\w@.-]*\.[A-Za-z0-9]+)(?=$|[\s)`'"»;,.])/g)) {
      if (fileIndex(bases[0]).some((r) => (r === m[1] || r.endsWith(`/${m[1]}`)) && fs.existsSync(path.join(bases[0], r)))) { ref = { path: m[1], line: null }; break; }
    }
  }
  // a test named in quotes is evidence a reader can run, as the protocol allows
  if (!ref) return { state: /https?:\/\/|\b(D|ADR|K|L|REQ-[A-Z0-9]+)-\d+|\b[0-9a-f]{7,40}\b|\b[a-z0-9]+(-[a-z0-9]+)+\b|\btests?\s+["“«]/i.test(t) ? 'external' : 'none' };
  const atLine = (abs, extra = {}) => {
    const n = lines(fs.readFileSync(abs, 'utf8')).length;
    return ref.line && ref.line > n ? { state: 'missing-line', ...ref, ...extra, lines: n } : { state: 'ok', ...ref, ...extra };
  };
  for (const b of bases) {
    const abs = path.resolve(b, ref.path);
    if (fs.existsSync(abs) && fs.statSync(abs).isFile()) return atLine(abs);
  }
  const app = bases[0];
  const want = ref.path.replace(/^\.\//, '');
  const lookup = () => fileIndex(app).filter((r) => (r === want || r.endsWith(`/${want}`)) && fs.existsSync(path.join(app, r)));
  let hits = app ? lookup() : [];
  if (app && !hits.length) { fileIndexes.delete(app); hits = lookup(); } // the cached index may predate the file
  if (hits.length > 1) { const named = hits.filter((r) => context.includes(r)); if (named.length) hits = named; }
  if (hits.length === 1) return atLine(path.join(app, hits[0]), { resolved: hits[0] });
  if (hits.length > 1) return { state: 'ambiguous', ...ref, matches: hits };
  return { state: 'missing-file', ...ref };
}

const evidenceProblem = (e) => ({
  none: 'names nothing to check',
  'missing-file': `cites ${e.path}, which does not exist`,
  'missing-line': `cites ${e.path}:${e.line}, but ${e.resolved ?? 'the file'} has ${e.lines} lines`,
  ambiguous: `cites ${e.path}, which ${e.matches?.length} app files share (${e.matches?.slice(0, 3).join(', ')}${e.matches?.length > 3 ? ', …' : ''})`,
})[e.state] ?? null;
// An ambiguous citation still points at real files: it is reported, never demoted.
const demotable = (e) => ['none', 'missing-file', 'missing-line'].includes(e.state);

/** A requirement whose Source is FACT must point at something that can be checked (contract §3). */
function factWarning(req, where, bases, context = '') {
  const m = /^Source:\s*FACT\b[\s—–:-]*(.*)$/m.exec(req.lines.join('\n'));
  if (!m) return null;
  const e = checkEvidence(m[1], bases, context);
  if (e.state === 'ambiguous') return `${where} ${req.id}: Source FACT ${evidenceProblem(e)} — write the path from the app folder, or name it under "## Scope"`;
  const p = evidenceProblem(e);
  return p ? `${where} ${req.id}: Source FACT ${p} — cite path[:line], a test, a commit or a record, or demote it to INFERRED (aipdk evidence --apply)` : null;
}

/** Rewrite FACT sources whose evidence cannot be found as INFERRED. A demotion is not a rejection: nobody has shown it yet. */
export function demoteFacts(text, bases, date = today()) {
  const demoted = [], ambiguous = [];
  let req = null;
  const out = lines(text).map((l) => {
    const h = REQ_HEAD.exec(l);
    if (h) req = h[1];
    const m = /^Source:\s*FACT\b([\s—–:-]*)(.*)$/.exec(l);
    if (!m) return l;
    const e = checkEvidence(m[2], bases, text);
    if (e.state === 'ambiguous') ambiguous.push(`${req ?? '?'}: ${evidenceProblem(e)}`);
    if (!demotable(e)) return l;
    const p = evidenceProblem(e);
    demoted.push(`${req ?? '?'}: ${p}`);
    return `Source: INFERRED${m[1]}${m[2]} (demoted ${date}: evidence ${p.replace(/^names nothing to check$/, 'missing')})`;
  });
  return { text: out.join(eolOf(text)), demoted, ambiguous };
}

/** Every FACT in specs, active deltas and the knowledge register whose evidence cannot be found; --apply demotes them. */
export function evidenceAudit(root, { apply = false, date = today() } = {}) {
  const bases = evidenceBases(root);
  const files = [...listDirs(path.join(root, 'specs')).map((cap) => baseSpecPath(root, cap)),
    ...activeChanges(root).flatMap((id) => listDirs(path.join(root, 'changes', id, 'specs')).map((cap) => path.join(root, 'changes', id, 'specs', cap, 'spec.md')))];
  const found = [], ambiguous = [];
  for (const f of files.filter((x) => fs.existsSync(x))) {
    const t = fs.readFileSync(f, 'utf8');
    const r = demoteFacts(t, bases, date);
    const rel = path.relative(root, f).split(path.sep).join('/');
    r.demoted.forEach((d) => found.push(`${rel} ${d}`));
    r.ambiguous.forEach((d) => ambiguous.push(`${rel} ${d}`));
    if (apply && r.demoted.length) fs.writeFileSync(f, r.text);
  }
  const reg = readRegister(root);
  for (const k of reg?.known ?? []) {
    const e = checkEvidence(k.evidence, bases, reg.text);
    if (!demotable(e)) continue;
    const p = evidenceProblem(e);
    found.push(`${REGISTER} ${k.id}: evidence ${p}`);
    if (apply) moveKnownToUnknown(root, k.id, date);
  }
  return { found, ambiguous, applied: apply };
}

// ---------- rollback (SPEC-CHANGE-CONTRACT §5a) ----------
const sectionOf = (text, name) => new RegExp(`^## ${name}[^\\n]*\\n([\\s\\S]*?)(?=^## |(?![\\s\\S]))`, 'm').exec(stripComments(text ?? ''))?.[1] ?? null;
const filled = (v) => !!v && !/^<|^$/.test(v.trim());

/** The change's rollback plan: proposal "## Rollback plan" (Code and Data filled), a legacy "- Rollback:" line, or design.md. */
export function rollbackPlan(c) {
  const sec = sectionOf(c.proposal, 'Rollback plan');
  if (sec != null) {
    const field = (k) => new RegExp(`^- ${k}:[ \\t]*(.*)$`, 'm').exec(sec)?.[1] ?? '';
    const missing = ['Code', 'Data'].filter((k) => !filled(field(k)));
    if (!missing.length) return { ok: true, missing, text: sec.trim() };
    const design = sectionOf(c.design, 'Rollback plan');
    return design && hasContent(design) ? { ok: true, missing: [], text: design.trim() } : { ok: false, missing, text: sec.trim() };
  }
  const legacy = /^- Rollback:[ \t]*(.*)$/m.exec(stripComments(c.proposal ?? ''))?.[1] ?? '';
  if (filled(legacy)) return { ok: true, missing: [], text: legacy.trim() };
  const design = sectionOf(c.design, 'Rollback plan');
  if (design && hasContent(design)) return { ok: true, missing: [], text: design.trim() };
  return { ok: false, missing: ['Code', 'Data'], text: '' };
}

export const restorePointOf = (status) => { const v = /^- Restore point:[ \t]*(.*)$/m.exec(stripComments(status ?? ''))?.[1]; return filled(v) ? v.trim() : null; };

/** HEAD of the git repository holding `dir`: "<sha> on <branch>", noting uncommitted files; null outside git. */
export function restorePoint(dir) {
  const git = (...args) => execFileSync('git', ['-C', dir, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  try {
    const sha = git('rev-parse', '--short', 'HEAD');
    const dirty = git('status', '--porcelain').split('\n').filter(Boolean).length;
    return `${sha} on ${git('rev-parse', '--abbrev-ref', 'HEAD')}${dirty ? ` (${dirty} uncommitted file(s) not included)` : ''}`;
  } catch { return null; }
}

/** Set "- <key>: value" in STATUS; a missing field is inserted after the first existing field of `after`. */
function setStatusField(s, key, value, after) {
  const re = new RegExp(`^- ${key}:.*$`, 'm');
  if (re.test(s)) return s.replace(re, `- ${key}: ${value}`);
  for (const a of after) {
    const m = new RegExp(`^- ${a}:.*$`, 'm').exec(s);
    if (m) return s.slice(0, m.index + m[0].length) + `${eolOf(s)}- ${key}: ${value}` + s.slice(m.index + m[0].length);
  }
  return s;
}

/** Find an active or archived change folder. */
function changeDir(root, id) {
  const active = path.join(root, 'changes', id);
  if (fs.existsSync(active)) return active;
  const arch = listDirs(path.join(root, 'changes', 'archive')).filter((d) => d.endsWith(`-${id}`)).pop();
  return arch ? path.join(root, 'changes', 'archive', arch) : null;
}

/** What `aipdk rollback` prints: the plan, the restore point and the git commands to inspect it. It runs nothing. */
export function rollbackInfo(root, id) {
  const dir = changeDir(root, id);
  if (!dir) throw new Error(`no active or archived change "${id}"`);
  const c = loadChange(root, id, dir);
  const plan = rollbackPlan(c);
  const rp = restorePointOf(c.status);
  const sha = /^([0-9a-f]{7,40})\b/.exec(rp ?? '')?.[1] ?? null;
  return { id, dir, plan, restorePoint: rp, sha, risk: parseStatus(c.status).risk, stage: parseStatus(c.status).stage };
}

// ---------- stage transitions ----------
/**
 * Move a change to `stage` only if the change satisfies that stage's conditions.
 * Forward moves are free; a backward move needs a reason (contract §5); `abandoned` goes through archive --abandon.
 */
/** What normally comes next after entering a stage; used when advance gets no --next, so Next never goes stale. */
export const DEFAULT_NEXT = {
  proposed: 'clarify open questions and gates (change-proposal) → clarified',
  clarified: 'owner approves proposal and gates → approved',
  approved: 'write tasks.md and context.md (implementation-planning) → planned',
  planned: 'implement tasks in order (coding) → implementing',
  implementing: 'finish tasks, record evidence, code-review and testing → verifying',
  verifying: 'release decision, deploy per project rules, owner check → shipped',
  shipped: 'archive the change (aipdk archive --apply)',
};

export function advanceChange(root, id, stage, { reason, next, date = today() } = {}) {
  if (!STAGES.includes(stage) || ['archived', 'abandoned'].includes(stage)) throw new Error(`advance to "${stage}" is not allowed; use one of ${STAGES.slice(0, 7).join('|')} (archive handles archived/abandoned)`);
  const sp = path.join(root, 'changes', id, 'STATUS.md');
  if (!fs.existsSync(sp)) throw new Error(`no active change "${id}"`);
  let s = fs.readFileSync(sp, 'utf8');
  const from = parseStatus(s).stage;
  const back = STAGES.indexOf(stage) < STAGES.indexOf(from);
  if (stage === from) throw new Error(`already at "${stage}"`);
  if (back && !reason) throw new Error(`"${from}" → "${stage}" moves backward; pass --reason "<why>"`);
  const v = validateChange(root, id, { asStage: stage });
  if (v.errors.length) throw new Error(`cannot enter "${stage}":\n  ${v.errors.join('\n  ')}`);
  if (!back && STAGES.indexOf(stage) >= STAGES.indexOf('approved')) {
    const mute = gatesWithoutOwnerWords(parseGates(loadChange(root, id).gates));
    if (mute.length) throw new Error(`cannot enter "${stage}": ${mute.map((g) => `${g.id} (${g.state})`).join(', ')} closed without the owner's words. Write what he said after he saw it: "— owner <date> «his words», shown: <summary | screenshots | SQL>", or the decision id (D-<n>). An order to start, to make a change or to continue is not an approval. If he has not answered this gate, set it to "open" (or "planned" when it is decided later) and ask him; never write words he did not say.`);
  }
  const eol = eolOf(s);
  s = s.replace(/^- Stage:.*$/m, `- Stage: ${stage}`);
  s = s.replace(/^- Next:.*$/m, `- Next: ${next ?? DEFAULT_NEXT[stage]}`);
  let rp = null;
  if (stage === 'implementing' && !restorePointOf(s)) {
    rp = restorePoint(path.dirname(root)) ?? 'none — not a git repository; record the version to return to by hand';
    s = setStatusField(s, 'Restore point', `${rp} (${date}, before implementing)`, ['Branch', 'Depends on', 'Stage']);
  }
  s = s.replace(/\s*$/, '') + `${eol}- ${date} ${stage} — ${back ? `moved back: ${reason}` : reason ? reason : `from ${from}`} (aipdk advance)${eol}`;
  fs.writeFileSync(sp, s);
  return { from, to: stage, warnings: v.warnings, restorePoint: rp };
}

// ---------- traceability (SPEC-CHANGE-CONTRACT §13) ----------
const TEST_FILE = /(\.|_|-)(test|spec)\.[cm]?[jt]sx?$|_test\.(go|py)$|^test_.*\.py$/;
function walkFiles(dir, out = [], depth = 0) {
  if (depth > 12 || !fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', '.git', 'dist', 'build', '.wrangler', 'graphify-out', 'delivery', 'coverage'].includes(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walkFiles(p, out, depth + 1);
    else if (TEST_FILE.test(e.name) || /(^|[\\/])(tests?|__tests__)[\\/]/.test(path.relative(dir, p))) out.push(p);
  }
  return out;
}

/** Which requirement ids (base specs + active deltas) have no test that names them, and are not exempted. */
export function traceRequirements(root, { testsDir, change } = {}) {
  const specs = loadBaseSpecs(root);
  const reqs = new Map();
  for (const [cap, s] of Object.entries(specs)) for (const r of s.reqs) reqs.set(r.id, { cap, title: r.title });
  for (const id of activeChanges(root)) for (const [cap, d] of Object.entries(loadChange(root, id).deltas)) {
    for (const r of [...d.ADDED, ...d.MODIFIED]) reqs.set(r.id, { cap, title: r.title, change: id });
    for (const r of d.REMOVED) reqs.delete(r.id);
  }
  const files = walkFiles(path.resolve(testsDir ?? path.dirname(root)));
  const covered = new Map();
  for (const f of files) for (const m of fs.readFileSync(f, 'utf8').matchAll(/REQ-[A-Z0-9]+-\d{3,}/g)) {
    if (!covered.has(m[0])) covered.set(m[0], new Set());
    covered.get(m[0]).add(path.relative(path.dirname(root), f));
  }
  const exempt = new Set((read(path.join(root, 'test-exemptions.md')) ?? '').match(/REQ-[A-Z0-9]+-\d{3,}/g) ?? []);
  let scope = null;
  if (change) {
    const c = loadChange(root, change);
    if (c.status == null) throw new Error(`no such change: ${change}`);
    const caps = /^- Capabilities:\s*(.+)$/m.exec(c.proposal ?? '')?.[1] ?? '';
    scope = new Set([...Object.keys(c.deltas), ...caps.replace(/`/g, '').split(/[,\s]+/).filter(Boolean)]);
  }
  const rows = [...reqs].filter(([, r]) => !scope || scope.has(r.cap)).map(([id, r]) => ({ id, ...r, tests: [...(covered.get(id) ?? [])], exempt: exempt.has(id) }));
  return { rows, uncovered: rows.filter((r) => !r.tests.length && !r.exempt), testFiles: files.length };
}

// ---------- commit check (SPEC-CHANGE-CONTRACT §13) ----------
/** A commit that changes code must name an active or archived change, or say why it needs none. */
export function checkCommitMessage(root, message) {
  const text = message.replace(/^#.*$/gm, '');
  const none = /^no-change:\s*(typo|format|deps|docs|merge|revert)\b/im.exec(text);
  if (none) return { ok: true, reason: `no-change: ${none[1]}` };
  if (/^Merge (branch|remote-tracking branch|pull request)/m.test(text)) return { ok: true, reason: 'merge commit' };
  const m = /^change:\s*([a-z0-9]+(?:-[a-z0-9]+)*)\s*$/im.exec(text);
  if (!m) return { ok: false, reason: 'add a line "change: <change-id>", or "no-change: typo|format|deps|docs" for work that needs no change' };
  const id = m[1];
  const known = activeChanges(root).includes(id) || listDirs(path.join(root, 'changes', 'archive')).some((d) => d.endsWith(`-${id}`));
  return known ? { ok: true, reason: `change: ${id}` } : { ok: false, reason: `change "${id}" is neither active nor archived in ${root}` };
}

// ---------- archive (merge deltas) ----------
export function mergeDelta(baseText, delta, capability) {
  const eol = baseText ? eolOf(baseText) : '\n';
  let spec = baseText ? parseSpec(baseText) : parseSpec(stripComments(delta.header).trim() + '\n\n## Requirements\n');
  const plan = [];
  const segs = spec.segs;
  const idx = (id) => segs.findIndex((s) => s.type === 'req' && s.id === id);
  const trimBlock = (r) => { const l = [...r.lines]; while (l.length && !l[l.length - 1].trim()) l.pop(); return [...l, '']; };
  for (const r of delta.MODIFIED) { segs[idx(r.id)] = { ...r, lines: trimBlock(r) }; plan.push(`MODIFIED ${r.id}`); }
  for (const r of delta.REMOVED) { segs.splice(idx(r.id), 1); plan.push(`REMOVED ${r.id}`); }
  for (const r of delta.RENAMED) {
    const s = segs[idx(r.id)];
    s.lines = [`### ${r.id}: ${r.title}`, ...s.lines.slice(1)]; s.title = r.title; plan.push(`RENAMED ${r.id} → ${r.title}`);
  }
  if (delta.ADDED.length) {
    let at = segs.map((s) => s.type).lastIndexOf('req');
    if (at < 0) {
      at = segs.findIndex((s) => s.type === 'text' && /^## Requirements\s*$/.test(s.lines[0]));
      if (at < 0) { segs.push({ type: 'text', lines: ['', '## Requirements', ''] }); at = segs.length - 1; }
    }
    const prev = segs[at];
    if (prev.lines[prev.lines.length - 1]?.trim()) prev.lines.push('');
    segs.splice(at + 1, 0, ...delta.ADDED.map((r) => ({ ...r, lines: trimBlock(r) })));
    delta.ADDED.forEach((r) => plan.push(`ADDED ${r.id}`));
  }
  let out = segs.flatMap((s) => s.lines).join('\n').replace(/\n{3,}/g, '\n\n');
  if (!out.endsWith('\n')) out += '\n';
  return { text: out.replace(/\n/g, eol), plan: plan.map((p) => `${capability}: ${p}`), created: !baseText };
}

export function archiveChange(root, id, { apply = false, abandon = false, date = today() } = {}) {
  const dir = path.join(root, 'changes', id);
  if (!fs.existsSync(dir)) throw new Error(`no active change "${id}"`);
  const v = validateChange(root, id);
  const plan = [];
  const writes = [];
  if (!abandon) {
    if (v.status?.stage !== 'shipped') throw new Error(`stage is "${v.status?.stage}"; archive requires "shipped" (or use --abandon)`);
    if (v.errors.length) throw new Error(`change does not validate:\n  ${v.errors.join('\n  ')}`);
    for (const [cap, d] of Object.entries(v.change.deltas)) {
      const p = baseSpecPath(root, cap);
      const m = mergeDelta(read(p), d, cap);
      plan.push(...(m.created ? [`${cap}: CREATE spec`] : []), ...m.plan);
      writes.push([p, m.text]);
    }
  }
  const dest = path.join(root, 'changes', 'archive', `${date}-${id}`);
  plan.push(`MOVE changes/${id} → changes/archive/${date}-${id}`);
  if (apply) {
    if (fs.existsSync(dest)) throw new Error(`archive destination exists: ${dest}`);
    // Move first: if the folder is locked (e.g. by an editor on Windows), nothing has changed yet and the
    // command can simply be re-run. Specs and STATUS are written only after the move succeeded.
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    try { fs.renameSync(dir, dest); } catch (e) {
      throw new Error(`could not move changes/${id} (${e.code ?? e.message}); nothing was changed. Close programs using the folder and run archive again.`);
    }
    for (const [p, t] of writes) { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, t); }
    const sp = path.join(dest, 'STATUS.md');
    let s = fs.readFileSync(sp, 'utf8');
    const eol = eolOf(s), stage = abandon ? 'abandoned' : 'archived';
    s = s.replace(/^- Stage:.*$/m, `- Stage: ${stage}`).replace(/^- Next:.*$/m, '- Next: none');
    s = s.replace(/\s*$/, '') + `${eol}- ${date} ${stage} — ${abandon ? 'abandoned' : 'deltas merged into specs'} (aipdk archive)${eol}`;
    fs.writeFileSync(sp, s);
  }
  return { plan, applied: apply, dest };
}

// ---------- scaffolding ----------
const fill = (t, vars) => t.replace(/\{\{(\w+)\}\}/g, (_, k) => vars[k] ?? `{{${k}}}`);
const tpl = (n) => fs.readFileSync(path.join(TEMPLATES, n), 'utf8');
const codeFor = (cap) => cap.split('-')[0].replace(/[^a-z0-9]/g, '').toUpperCase().slice(0, 8) || 'CAP';

export function initRoot(root) {
  for (const d of ['specs', 'changes', path.join('changes', 'archive')]) fs.mkdirSync(path.join(root, d), { recursive: true });
  // git does not keep empty folders
  for (const d of ['specs', path.join('changes', 'archive')]) { const k = path.join(root, d, '.gitkeep'); if (!fs.existsSync(k)) fs.writeFileSync(k, ''); }
  const readme = path.join(root, 'README.md');
  if (!fs.existsSync(readme)) fs.writeFileSync(readme, `# Delivery\n\nSpecs (current behavior) and changes (work units) per \`05_RULES/SPEC-CHANGE-CONTRACT.md\` of the AI Product Delivery Kit (created by ${CREATOR}).\n\n- \`LESSONS.md\` — lessons learned, mistakes not to repeat, improvement and feature ideas\n- \`KNOWLEDGE-REGISTER.md\` — what is known with evidence, and what is still unknown\n- \`DOCS-MAP.md\` — where architecture, data, integrations, decisions and rules are written\n- \`node <kit>/09_TOOLS/aipdk.mjs list\` — active changes\n- \`node <kit>/09_TOOLS/aipdk.mjs validate --all\` — check everything\n`);
  // project knowledge files (v0.13.0): created once, never overwritten, so re-running init upgrades an older root
  for (const n of [LESSONS, REGISTER, 'DOCS-MAP.md']) { const p = path.join(root, n); if (!fs.existsSync(p)) fs.writeFileSync(p, tpl(n)); }
  return root;
}

// ---------- knowledge register (COMMON-PROTOCOL §6) ----------
export const REGISTER = 'KNOWLEDGE-REGISTER.md';
const cells = (l) => l.split(/(?<!\\)\|/).slice(1, -1).map((x) => x.trim());
const cell = (s) => String(s ?? '').replace(/\r?\n/g, ' ').replace(/\|/g, '\\|').trim();

export function readRegister(root) {
  const text = read(path.join(root, REGISTER));
  if (text == null) return null;
  const rows = (name, re) => lines(sectionOf(text, name) ?? '').filter((l) => re.test(l)).map(cells);
  return {
    text,
    known: rows('Known', /^\|\s*K-\d+/).map(([id, statement, evidence, type, date]) => ({ id, statement, evidence, type, date })),
    unknown: rows('Unknown', /^\|\s*U-\d+/).map(([id, question, why, how, opened]) => ({ id, question, why, how, opened })),
  };
}

const nextId = (prefix, ids) => `${prefix}-${String(Math.max(0, ...ids.map((x) => Number(x.split('-')[1]) || 0)) + 1).padStart(3, '0')}`;

/** Insert a table row at the end of the table under "## <heading>". */
function insertRow(text, heading, row) {
  const ls = lines(text);
  const h = ls.findIndex((l) => new RegExp(`^## ${heading}\\s*$`).test(l));
  if (h < 0) throw new Error(`${REGISTER} has no "## ${heading}" section`);
  let i = h + 1;
  while (i < ls.length && !ls[i].startsWith('|') && !/^## /.test(ls[i])) i++;
  if (i >= ls.length || !ls[i].startsWith('|')) throw new Error(`${REGISTER}: no table under "## ${heading}"`);
  while (i < ls.length && ls[i].startsWith('|')) i++;
  ls.splice(i, 0, row);
  return ls.join(eolOf(text));
}
const removeRow = (text, id) => lines(text).filter((l) => !new RegExp(`^\\|\\s*${id}\\s*\\|`).test(l)).join(eolOf(text));

function registerText(root) {
  const t = read(path.join(root, REGISTER));
  if (t == null) throw new Error(`no ${REGISTER} in ${root} — run "aipdk init" (it adds the missing project files)`);
  return t;
}

/** Add a statement to Known. Refused without evidence that can be checked: such a statement belongs in Unknown. */
export function addKnown(root, statement, { evidence, decision = false, date = today(), from } = {}) {
  if (!statement?.trim()) throw new Error('known add needs a statement');
  const e = checkEvidence(evidence, evidenceBases(root));
  if (e.state === 'none') throw new Error('no evidence given — a statement without evidence goes to Unknown: aipdk unknown add "<question>"');
  if (e.state !== 'ok' && e.state !== 'external') throw new Error(`evidence ${evidenceProblem(e)} — fix it, or record the statement as Unknown`);
  const reg = readRegister(root) ?? { known: [] };
  const id = nextId('K', reg.known.map((k) => k.id));
  const row = `| ${id} | ${cell(statement)}${from ? ` (was ${from})` : ''} | ${cell(evidence)} | ${decision ? 'DECISION' : 'FACT'} | ${date} |`;
  fs.writeFileSync(path.join(root, REGISTER), insertRow(registerText(root), 'Known', row));
  return id;
}

export function addUnknown(root, question, { why = '', how = '', date = today() } = {}) {
  if (!question?.trim()) throw new Error('unknown add needs a question');
  const reg = readRegister(root) ?? { unknown: [] };
  const id = nextId('U', reg.unknown.map((u) => u.id));
  fs.writeFileSync(path.join(root, REGISTER), insertRow(registerText(root), 'Unknown', `| ${id} | ${cell(question)} | ${cell(why)} | ${cell(how)} | ${date} |`));
  return id;
}

/** Evidence found for an unknown: it moves to Known (the statement defaults to the question). */
export function resolveUnknown(root, uid, { evidence, as, decision = false, date = today() } = {}) {
  const u = readRegister(root)?.unknown.find((x) => x.id === uid);
  if (!u) throw new Error(`no ${uid} under Unknown in ${REGISTER}`);
  const kid = addKnown(root, as ?? u.question, { evidence, decision, date, from: uid });
  fs.writeFileSync(path.join(root, REGISTER), removeRow(registerText(root), uid));
  return kid;
}

/** A Known row whose evidence is gone goes back to Unknown until evidence is found again. */
export function moveKnownToUnknown(root, kid, date = today()) {
  const k = readRegister(root)?.known.find((x) => x.id === kid);
  if (!k) throw new Error(`no ${kid} under Known in ${REGISTER}`);
  fs.writeFileSync(path.join(root, REGISTER), removeRow(registerText(root), kid));
  return addUnknown(root, `${k.statement.replace(/\\\|/g, '|')} (was ${kid})`, { why: `evidence not found: ${k.evidence || 'none'}`, how: 'find evidence, then: aipdk unknown resolve', date });
}

export function validateRegister(root) {
  const errors = [], warnings = [];
  const reg = readRegister(root);
  if (!reg) return { errors, warnings };
  const bases = evidenceBases(root);
  const seen = new Set();
  for (const r of [...reg.known, ...reg.unknown]) { if (seen.has(r.id)) errors.push(`${REGISTER}: duplicate id ${r.id}`); seen.add(r.id); }
  for (const k of reg.known) {
    if (!filled(k.evidence)) { errors.push(`${REGISTER} ${k.id}: Known without evidence — add evidence or move it to Unknown (aipdk evidence --apply)`); continue; }
    if (!['FACT', 'DECISION'].includes(k.type)) errors.push(`${REGISTER} ${k.id}: Type must be FACT or DECISION (an assumption belongs in Unknown)`);
    const p = evidenceProblem(checkEvidence(k.evidence, bases, reg.text));
    if (p) warnings.push(`${REGISTER} ${k.id}: evidence ${p} — fix it or move the row to Unknown (aipdk evidence --apply)`);
  }
  return { errors, warnings };
}

// ---------- lessons learned (knowledge skill, lessons mode) ----------
export const LESSONS = 'LESSONS.md';
export const LESSON_TYPES = { mistake: 'Do not repeat', improvement: 'Improvements', feature: 'Feature ideas', kit: 'Kit improvements' };
export const LESSON_STATES = ['proposed', 'approved', 'applied', 'validated', 'rejected', 'retired'];
const LESSON_HEAD = /^### (L-\d{3,}) (\d{4}-\d{2}-\d{2}) \[([\w-]+)\] (.+?)\s*$/;
/** Lines that name a lesson but are not its heading: nothing lists, counts or reviews them. */
const LESSON_LIKE = /^(?:[-*]|#{1,6})\s+[*`]*(L-\d+)\b/;
const DEFAULT_REVIEW_EVERY = 5;

export function readLessons(root) {
  const text = read(path.join(root, LESSONS));
  if (text == null) return null;
  const clean = stripComments(text);
  const entries = [];
  let cur = null;
  for (const l of lines(clean)) {
    const m = LESSON_HEAD.exec(l);
    if (m) { cur = { id: m[1], date: m[2], type: m[3], title: m[4], fields: {} }; entries.push(cur); continue; }
    if (/^#{1,3} /.test(l)) { cur = null; continue; }
    const f = /^- ([^:]+):[ \t]*(.*)$/.exec(l);
    if (cur && f) cur.fields[f[1].trim()] = f[2].trim();
  }
  let every = Number(/^- Review every:\s*(\d+)/m.exec(clean)?.[1]) || DEFAULT_REVIEW_EVERY;
  try { every = Number(JSON.parse(fs.readFileSync(path.join(root, 'aipdk.json'), 'utf8')).lessonsReviewEvery) || every; } catch { /* no override */ }
  const lastReview = /^- Last review:\s*(\d{4}-\d{2}-\d{2})/m.exec(clean)?.[1] ?? null;
  return { text, entries: entries.map((e) => ({ ...e, status: e.fields.Status ?? '', evidence: e.fields.Evidence ?? '' })), unread: lines(clean).filter((l) => !LESSON_HEAD.test(l)).map((l) => LESSON_LIKE.exec(l)?.[1]).filter(Boolean), every, lastReview };
}

/** Archived changes since the last review; the review is due once they reach "Review every". */
export function lessonsReview(root) {
  const l = readLessons(root);
  if (!l) return null;
  const since = listDirs(path.join(root, 'changes', 'archive')).map((d) => /^(\d{4}-\d{2}-\d{2})-/.exec(d)?.[1]).filter((d) => d && (!l.lastReview || d > l.lastReview)).length;
  const open = l.entries.filter((e) => e.status === 'proposed');
  return { since, every: l.every, lastReview: l.lastReview, due: since >= l.every && open.length + l.unread.length > 0, open, unread: l.unread, entries: l.entries };
}

export function addLesson(root, title, { type, evidence, observation = '', factor = '', proposal = '', check = '', date = today() } = {}) {
  if (!LESSON_TYPES[type]) throw new Error(`--type must be one of ${Object.keys(LESSON_TYPES).join('|')}`);
  if (!title?.trim()) throw new Error('lessons add needs a title');
  if (!filled(evidence)) throw new Error('a lesson needs --evidence (change id, STATUS log line, deployment record or path:line); an observation nobody can point to is not a lesson');
  const file = path.join(root, LESSONS);
  const text = read(file);
  if (text == null) throw new Error(`no ${LESSONS} in ${root} — run "aipdk init" (it adds the missing project files)`);
  const id = nextId('L', [...(readLessons(root)?.entries ?? []).map((e) => e.id), ...(readLessons(root)?.unread ?? [])]);
  const eol = eolOf(text);
  const block = [`### ${id} ${date} [${type}] ${title.trim()}`, `- Observation (expected vs actual): ${observation}`, `- Evidence: ${evidence}`, `- Contributing factor: ${factor}`,
    `- Proposed change and expected effect: ${proposal}`, `- How we will know it worked: ${check}`, '- Status: proposed', '- Destination:', ''];
  const ls = lines(text);
  const h = ls.findIndex((l) => l.trim() === `## ${LESSON_TYPES[type]}`);
  if (h < 0) throw new Error(`${LESSONS} has no "## ${LESSON_TYPES[type]}" section`);
  let end = h + 1;
  while (end < ls.length && !/^## /.test(ls[end])) end++;
  while (end > h + 1 && !ls[end - 1].trim()) end--;
  ls.splice(end, 0, ...(ls[end - 1]?.trim() ? [''] : []), ...block);
  fs.writeFileSync(file, ls.join(eol).replace(/(\r?\n){3,}/g, eol + eol));
  return id;
}

/** Change a lesson's status (and where it went) after the owner decided at review. */
export function setLesson(root, id, status, { destination } = {}) {
  if (!LESSON_STATES.includes(status)) throw new Error(`status must be one of ${LESSON_STATES.join('|')}`);
  const file = path.join(root, LESSONS);
  const ls = lines(read(file) ?? '');
  const h = ls.findIndex((l) => l.startsWith(`### ${id} `));
  if (h < 0) throw new Error(`no ${id} in ${LESSONS}`);
  let end = h + 1;
  while (end < ls.length && !/^#{2,3} /.test(ls[end])) end++;
  const put = (key, val) => {
    const i = ls.slice(h, end).findIndex((l) => l.startsWith(`- ${key}:`));
    if (i >= 0) ls[h + i] = `- ${key}: ${val}`; else { ls.splice(end, 0, `- ${key}: ${val}`); end++; }
  };
  put('Status', status);
  if (destination) put('Destination', destination);
  fs.writeFileSync(file, ls.join(eolOf(read(file))));
}

export function markLessonsReviewed(root, date = today()) {
  const r = lessonsReview(root);
  if (!r) throw new Error(`no ${LESSONS} in ${root}`);
  const file = path.join(root, LESSONS);
  const t = read(file);
  const line = `- Last review: ${date} (${r.since} archived change(s) since the previous review)`;
  fs.writeFileSync(file, /^- Last review:.*$/m.test(t) ? t.replace(/^- Last review:.*$/m, line) : t.replace(/^(# .*)$/m, `$1${eolOf(t)}${eolOf(t)}${line}`));
}

/** One line for the owner when a review is due, else null. */
export function reviewDueLine(root) {
  const r = lessonsReview(root);
  return r?.due ? `TELL THE OWNER in the report: a lessons review is due — ${r.open.length + r.unread.length} lesson(s) waiting, ${r.since} change(s) archived since ${r.lastReview ?? 'the start'}; offer it (knowledge skill, review mode)` : null;
}

/** Approved Kit lessons as one proposal block for the Kit Maintainer (human-roles.md). */
export function kitProposal(root, project = path.basename(path.dirname(root))) {
  const kit = (readLessons(root)?.entries ?? []).filter((e) => e.type === 'kit' && e.status === 'approved');
  if (!kit.length) return null;
  return [`## Kit improvement proposal — from ${project}, ${today()}`, '', ...kit.flatMap((e) => [`### ${e.id} ${e.title}`, ...['Observation (expected vs actual)', 'Evidence', 'Contributing factor', 'Proposed change and expected effect', 'How we will know it worked'].map((k) => `- ${k}: ${e.fields[k] ?? ''}`), ''])].join('\n');
}

export function validateLessons(root) {
  const errors = [], warnings = [];
  const l = readLessons(root);
  if (!l) return { errors, warnings };
  const seen = new Set();
  for (const e of l.entries) {
    if (seen.has(e.id)) errors.push(`${LESSONS}: duplicate id ${e.id}`);
    seen.add(e.id);
    if (!LESSON_TYPES[e.type]) errors.push(`${LESSONS} ${e.id}: type must be ${Object.keys(LESSON_TYPES).join('|')}`);
    if (!LESSON_STATES.includes(e.status)) errors.push(`${LESSONS} ${e.id}: Status must be ${LESSON_STATES.join('|')}`);
    if (!filled(e.evidence)) errors.push(`${LESSONS} ${e.id}: no Evidence — a lesson must point at what happened`);
    if (['applied', 'validated'].includes(e.status) && !filled(e.fields.Destination)) warnings.push(`${LESSONS} ${e.id}: ${e.status} but no Destination (which rule, change or Kit proposal)`);
  }
  if (l.unread.length) warnings.push(`${LESSONS}: ${l.unread.join(', ')} not read as lessons, so nothing lists or reviews them — write each as "### L-<NNN> <date> [mistake|improvement|feature|kit] <title>" with Evidence, Status and Destination lines (aipdk lessons add does it)`);
  const r = lessonsReview(root);
  if (r.due) warnings.push(`${LESSONS}: review due — ${r.since} change(s) archived since ${r.lastReview ?? 'the start'} (every ${r.every}) with ${r.open.length + r.unread.length} proposed lesson(s); run the knowledge skill's review mode with the owner`);
  return { errors, warnings };
}

export function newChange(root, id, { workflow = 'change-to-production', capabilities = [], date = today(), noSpecImpact = false, risk, light = false, dependsOn = [] } = {}) {
  if (!KEBAB.test(id)) throw new Error(`change id "${id}" must be kebab-case`);
  if (!WORKFLOWS.includes(workflow)) throw new Error(`unknown workflow "${workflow}"`);
  if (risk && !RISKS.includes(risk)) throw new Error(`risk must be ${RISKS.join('|')}`);
  const dir = path.join(root, 'changes', id);
  if (fs.existsSync(dir)) throw new Error(`change "${id}" already exists`);
  const vars = { id, date, workflow };
  fs.mkdirSync(dir, { recursive: true });
  for (const n of ['STATUS.md', 'proposal.md', 'clarifications.md', 'gates.md']) {
    let t = fill(tpl(`change/${n}`), vars);
    if (n === 'STATUS.md') {
      if (risk) t = t.replace(/^- Risk:.*$/m, `- Risk: ${risk}`);
      if (light) t = t.replace(/^- Size:.*$/m, '- Size: light');
      if (dependsOn.length) t = t.replace(/^- Depends on:.*$/m, `- Depends on: ${dependsOn.join(', ')}`);
    }
    if (n === 'proposal.md') {
      if (noSpecImpact) t = t.replace(/^- Spec impact:.*$/m, '- Spec impact: none — <why observable behavior does not change>');
      if (capabilities.length) t = t.replace(/^- Capabilities:.*$/m, `- Capabilities: ${capabilities.join(', ')}`);
    }
    fs.writeFileSync(path.join(dir, n), t);
  }
  const specs = loadBaseSpecs(root);
  for (const cap of noSpecImpact ? [] : capabilities) {
    if (!KEBAB.test(cap)) throw new Error(`capability "${cap}" must be kebab-case`);
    const code = specs[cap]?.code ?? codeFor(cap);
    let body = fill(tpl('change/spec-delta.md'), { ...vars, capability: cap, code });
    if (!specs[cap]) body = `# ${cap.replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase())}\n\nCode: ${code}\n\n## Purpose\n\n<!-- new capability: describe it; archive creates specs/${cap}/spec.md from this header -->\n\n` + body;
    fs.mkdirSync(path.join(dir, 'specs', cap), { recursive: true });
    fs.writeFileSync(path.join(dir, 'specs', cap, 'spec.md'), body);
  }
  return dir;
}

export function planFiles(root, id, date = today()) {
  const dir = path.join(root, 'changes', id);
  if (!fs.existsSync(dir)) throw new Error(`no active change "${id}"`);
  const made = [];
  const light = parseStatus(read(path.join(dir, 'STATUS.md'))).size === 'light';
  for (const n of ['tasks.md', 'context.md', 'design.md']) {
    const p = path.join(dir, n);
    if (n === 'design.md' || (n === 'context.md' && light) || fs.existsSync(p)) continue;
    fs.writeFileSync(p, fill(tpl(`change/${n}`), { id, date })); made.push(n);
  }
  return made;
}

// ---------- CLI ----------
/** Options that take a value; every `--x "…"` or `--x <…>` in HELP must be here (a test compares them). */
export const VALUE_OPTIONS = ['root', 'workflow', 'capability', 'date', 'risk', 'reason', 'for', 'next', 'tests', 'message', 'file', 'change', 'workspace', 'depends', 'log', 'note', 'agent', 'member', 'projects', 'session', 'listen',
  'evidence', 'as', 'why', 'how', 'type', 'observation', 'factor', 'proposal', 'check', 'destination', 'live', 'main', 'rollback', 'take-over', 'token', 'minutes'];
export function parseArgs(argv) {
  const a = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const x = argv[i];
    if (x.startsWith('--')) { const k = x.slice(2); const nx = argv[i + 1]; if (nx != null && !nx.startsWith('--') && VALUE_OPTIONS.includes(k)) { a[k] = nx; i++; } else a[k] = true; } else a._.push(x);
  }
  return a;
}

// ---------- open owner items ----------
/** Open clarifications and open gates of a change, each with its full text (the line as written). */
export function openItems(c) {
  const grab = (text, re) => lines(stripComments(text ?? '')).map((l) => re.exec(l)).filter(Boolean);
  const questions = grab(c.clar, /^- \[open\] (Q\d+) \((BLOCKING|MATERIAL|NON-BLOCKING)\):\s*(.*)$/).map((m) => ({ id: m[1], cls: m[2], text: m[3] }));
  const all = parseGates(c.gates);
  const gates = all.filter((g) => g.state === 'open').map(({ id, sev, text }) => ({ id, sev, text }));
  // planned gates the owner still has to approve or check later (screenshots after code, SQL before a migration)
  const later = all.filter((g) => g.state === 'planned' && /\bowner\b/i.test(g.text) && /approv|check|confirm|sees|runs/i.test(g.text)).map(({ id, sev, text }) => ({ id, sev, text }));
  return { questions, gates, later };
}

/** Set STATUS Next (and optionally add a log line) without changing the stage. */
export function noteChange(root, id, { next, log, date = today() } = {}) {
  const sp = path.join(root, 'changes', id, 'STATUS.md');
  if (!fs.existsSync(sp)) throw new Error(`no active change "${id}"`);
  if (!next && !log) throw new Error('note needs --next and/or --log');
  let s = fs.readFileSync(sp, 'utf8');
  const eol = eolOf(s);
  if (next) s = s.replace(/^- Next:.*$/m, `- Next: ${next}`);
  if (log) s = s.replace(/\s*$/, '') + `${eol}- ${date} ${parseStatus(s).stage} — ${log} (aipdk note)${eol}`;
  fs.writeFileSync(sp, s);
}

// ---------- owner inbox (SPEC-CHANGE-CONTRACT §14) ----------
// ---------- one coordinator at a time (SPEC-CHANGE-CONTRACT §14) ----------
const lockFile = (wsFile) => path.join(path.dirname(wsFile), '.aipdk-coordinator.json');
const readLock = (wsFile) => { try { return JSON.parse(fs.readFileSync(lockFile(wsFile), 'utf8')); } catch { return null; } };
/** A new coordinator session takes over: newest wins; the previous one retires at its next check. */
export function coordinatorStart(wsFile, { now = new Date().toISOString() } = {}) {
  const previous = readLock(wsFile);
  const lock = { token: randomBytes(6).toString('hex'), since: now, previous: previous ? { token: previous.token, since: previous.since } : null };
  fs.writeFileSync(lockFile(wsFile), JSON.stringify(lock, null, 2) + '\n');
  return lock;
}
/** Is this session still the coordinator? */
export function coordinatorCheck(wsFile, token) {
  const lock = readLock(wsFile);
  if (!lock) return { current: false, reason: 'no coordinator lock (run: aipdk coordinator start)' };
  if (lock.token === token) return { current: true, lock };
  return { current: false, reason: `superseded by coordinator ${lock.token} since ${lock.since}`, lock };
}
export const coordinatorInfo = (wsFile) => readLock(wsFile);

const INBOX_SECTIONS = ['New', 'Taken', 'Done'];
export const inboxPath = (wsFile) => {
  const ws = JSON.parse(fs.readFileSync(wsFile, 'utf8'));
  return path.resolve(path.dirname(wsFile), ws.inbox ?? 'INBOX.md');
};
/** Items per section; an item is a "- " line, continuation lines are indented. */
export function readInbox(file) {
  const out = { New: [], Taken: [], Done: [] };
  if (!fs.existsSync(file)) return out;
  let sec = null;
  for (const l of lines(stripComments(fs.readFileSync(file, 'utf8')))) {
    const h = /^##\s+(\S+)/.exec(l);
    if (h) { sec = INBOX_SECTIONS.includes(h[1]) ? h[1] : null; continue; }
    if (!sec) continue;
    if (/^- \S/.test(l)) {
      const m = /^- (?:\[(bug|feature|change)\]\s*)?(?:([a-z][\w-]*):\s+)?(.*)$/i.exec(l);
      out[sec].push({ type: m[1]?.toLowerCase() ?? null, member: m[2] ?? null, text: m[3], raw: l });
    } else if (/\S/.test(l) && out[sec].length) out[sec].at(-1).raw += '\n' + l; // any non-empty line continues the item above, indented or not
  }
  return out;
}
/** Move a New item (1-based) to Taken with the change it became; re-reads the file right before writing. */
export function takeInbox(file, n, { change, date = today() } = {}) {
  if (!change) throw new Error('inbox take needs --change <member>/<change-id> (or "several: a/x, b/y")');
  const text = fs.readFileSync(file, 'utf8');
  const items = readInbox(file);
  const it = items.New[n - 1];
  if (!it) throw new Error(`no New item #${n} (there are ${items.New.length})`);
  const eol = eolOf(text);
  let t = text.replace(it.raw.split('\n').join(eol) + eol, '');
  if (t === text) t = text.replace(it.raw.split('\n').join(eol), '');
  const [first, ...rest] = it.raw.split('\n');
  const taken = [`${first} → ${change} (${date})`, ...rest].join(eol);
  if (/^## Taken\s*$/m.test(t)) t = t.replace(/^## Taken\s*$/m, (h) => `${h}${eol}${taken}`);
  else t = t.replace(/\s*$/, '') + `${eol}${eol}## Taken${eol}${taken}${eol}`;
  fs.writeFileSync(file, t);
  return taken;
}

/** Members as { name, about } for shaping voice requests (`about`: optional one-line description in the workspace file). */
export const membersAbout = (wsFile) => (JSON.parse(fs.readFileSync(wsFile, 'utf8')).members ?? []).map((m) => ({ name: m.name, about: m.about ?? '' }));

/** Add an item under New (the owner's words, or a request an agent writes down for the owner). */
export function addInbox(file, text) {
  if (!text || !String(text).trim()) throw new Error('inbox add needs the request text');
  const line = String(text).trim().startsWith('- ') ? String(text).trim() : `- ${String(text).trim()}`;
  const t = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '# Inbox\n\n## New\n\n## Taken\n\n## Done\n';
  const eol = eolOf(t);
  const item = line.split(/\r?\n/).join(eol); // a request with its description lines
  const head = /^## New[ \t]*(?=\r?$)/m; // not \s*, which would swallow the \r of a CRLF file
  const out = head.test(t) ? t.replace(head, (h) => `${h}${eol}${item}`) : t.replace(/\s*$/, '') + `${eol}${eol}## New${eol}${item}${eol}`;
  fs.writeFileSync(file, out);
  return line;
}

/** Move Taken items to Done: by 1-based index, or every item whose change list names <member>/<change-id>. */
export function doneInbox(file, which, { note, date = today() } = {}) {
  if (!which) throw new Error('inbox done needs <n> or <member>/<change-id>');
  const text = fs.readFileSync(file, 'utf8');
  const eol = eolOf(text);
  const taken = readInbox(file).Taken;
  const picked = /^\d+$/.test(String(which))
    ? [taken[Number(which) - 1]].filter(Boolean)
    : taken.filter((it) => (it.raw.split('\n')[0].split('→')[1] ?? '').split(/[\s,()]+/).includes(which));
  if (!picked.length) throw new Error(`no Taken item matches ${which} (there are ${taken.length})`);
  let t = text;
  const moved = [];
  for (const it of picked) {
    const raw = it.raw.split('\n').join(eol);
    t = t.includes(raw + eol) ? t.replace(raw + eol, '') : t.replace(raw, '');
    const [first, ...rest] = it.raw.split('\n');
    moved.push([`${first} — ${note ?? `archived ${date}`}`, ...rest].join(eol));
  }
  if (/^## Done\s*$/m.test(t)) t = t.replace(/^## Done\s*$/m, (h) => `${h}${eol}${moved.join(eol)}`);
  else t = t.replace(/\s*$/, '') + `${eol}${eol}## Done${eol}${moved.join(eol)}${eol}`;
  fs.writeFileSync(file, t);
  return moved;
}

// ---------- workspace board (SPEC-CHANGE-CONTRACT §14) ----------
/** Nearest aipdk-workspace.json upward from start, or the explicit file. */
export function findWorkspace(start, explicit) {
  if (explicit) { const f = path.resolve(start, explicit); if (!fs.existsSync(f)) throw new Error(`no workspace file: ${f}`); return f; }
  let dir = path.resolve(start);
  for (;;) {
    const f = path.join(dir, 'aipdk-workspace.json');
    if (fs.existsSync(f)) return f;
    const up = path.dirname(dir);
    if (up === dir) return null;
    dir = up;
  }
}

const git = (cwd, args) => { try { return execFileSync('git', ['-C', cwd, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch { return null; } };

/** One row per member: worktree state and its changes; dependencies resolved across members. */
export function boardWorkspace(file, { gitInfo = true, now = Date.now() } = {}) {
  const ws = JSON.parse(fs.readFileSync(file, 'utf8'));
  const base = path.dirname(file);
  const members = (ws.members ?? []).map((m) => {
    const tree = m.worktree ? path.resolve(base, m.worktree) : null;
    const root = tree && m.root ? path.resolve(tree, m.root) : null;
    const row = { name: m.name, owns: m.owns ?? [], worktree: tree, root, problems: [], changes: [], archived: [] };
    if (!tree || !fs.existsSync(tree)) { row.problems.push(tree ? `worktree missing: ${tree}` : 'no worktree configured'); return row; }
    if (gitInfo) {
      row.branch = git(tree, ['rev-parse', '--abbrev-ref', 'HEAD']);
      const dirty = git(tree, ['status', '--porcelain']);
      row.dirty = dirty == null ? null : dirty.split('\n').filter(Boolean).length;
      const behind = ws.mainBranch ? git(tree, ['rev-list', '--count', `HEAD..${ws.mainBranch}`]) : null;
      row.behindMain = behind == null ? null : Number(behind);
      // last sign of work: the newest of the last commit and the uncommitted files (a stopped worker leaves both still)
      const times = [Number(git(tree, ['log', '-1', '--format=%ct']) ?? 0) * 1000];
      for (const l of (dirty ?? '').split('\n').filter(Boolean)) {
        const f = path.join(tree, l.slice(3).replace(/^"|"$/g, '').split(' -> ').pop());
        try { times.push(fs.statSync(f).mtimeMs); } catch { /* deleted file */ }
      }
      const last = Math.max(...times);
      row.idleMinutes = last > 0 ? Math.max(0, Math.floor((now - last) / 60000)) : null;
    }
    if (!root || !isDeliveryRoot(root)) { if (m.root) row.problems.push(`no delivery root at ${m.root} (run aipdk init there)`); return row; }
    row.archived = listDirs(path.join(root, 'changes', 'archive')).map((d) => d.replace(/^\d{4}-\d{2}-\d{2}-/, ''));
    row.changes = activeChanges(root).map((id) => {
      const c = loadChange(root, id); const st = parseStatus(c.status); const t = parseTasks(c.tasks);
      return { id, stage: st.stage, size: st.size, next: st.next, tasks: `${t.filter((x) => x.done).length}/${t.length}`, dependsOn: st.dependsOn, blockedBy: [], open: openItems(c) };
    });
    return row;
  });
  const byName = Object.fromEntries(members.map((m) => [m.name, m]));
  for (const m of members) for (const c of m.changes) for (const d of c.dependsOn) {
    const [who, id] = d.includes('/') ? d.split('/') : [m.name, d];
    const other = byName[who];
    if (!other) { c.blockedBy.push(`${d} (unknown member)`); continue; }
    if (other.archived.includes(id)) continue;
    const open = other.changes.find((x) => x.id === id);
    c.blockedBy.push(open ? `${d} (${open.stage})` : `${d} (not found)`);
  }
  const inbox = readInbox(path.resolve(base, ws.inbox ?? 'INBOX.md'));
  return { name: ws.name ?? path.basename(base), file, mainBranch: ws.mainBranch ?? null, staleMinutes: ws.staleMinutes ?? 60, members, inbox: { new: inbox.New, taken: inbox.Taken.length } };
}

const age = (min) => (min >= 60 ? `${Math.floor(min / 60)}h ${min % 60}m` : `${min}m`);

export const HELP = `aipdk — AI Product Delivery Kit spec/change tool (05_RULES/SPEC-CHANGE-CONTRACT.md)
Created by ${CREATOR}

Usage: node aipdk.mjs <command> [options]
  version                           kit version and creator
  init                              create delivery/{specs,changes/archive} and the project files LESSONS.md,
                                    KNOWLEDGE-REGISTER.md, DOCS-MAP.md (only those missing: safe to re-run after an upgrade)
  rollback <id>                     print a change's rollback plan, its restore point and the git commands to inspect
                                    what a rollback would undo; runs nothing (rolling back production data is a FATAL gate)
  evidence [--apply] [--json]       FACT claims (specs, deltas, Known register rows) whose evidence names nothing or a file/line
                                    that does not exist; --apply demotes them: Source FACT → INFERRED, Known → Unknown
  known [add "<statement>" --evidence "<path:line | record>" [--decision]] [--json]
                                    list the Known register, or add a statement; refused without checkable evidence
  unknown [add "<question>" [--why "…"] [--how "…"] | resolve <U-id> --evidence "…" [--as "<statement>"]] [--json]
                                    list the Unknown register, add an open question, or move one to Known once evidence exists
  lessons [add --type mistake|improvement|feature|kit "<title>" --evidence "…" [--observation "…"] [--factor "…"]
          [--proposal "…"] [--check "…"] | set <L-id> <status> [--destination "…"] | reviewed | --kit] [--json]
                                    LESSONS.md: list (and whether a review is due), add an entry, record the owner's decision
                                    at review, mark the review done, or print approved Kit lessons as a proposal for the Kit Maintainer
  new <id> [--workflow W] [--capability a,b] [--no-spec-impact] [--risk low|medium|high] [--light] [--depends m/id,…]
                                    scaffold a change (default workflow: change-to-production);
                                    --depends: changes (member/id in a workspace) that must be archived first;
                                    --no-spec-impact: behavior-preserving, no delta files;
                                    --light: small low-risk change, context.md optional (contract §11)
  plan <id>                         add tasks.md (and context.md unless light) templates to a change
  advance <id> <stage> [--reason "…"] [--next "…"]
                                    move STATUS to <stage> only if that stage's conditions hold;
                                    a backward move needs --reason; --next sets STATUS Next (default: the usual next step of that stage)
  trace [--change <id>] [--tests <dir>] [--strict] [--json]
                                    requirements with no test naming them (tests default: the app folder);
                                    --change: only the capabilities that change touches;
                                    exemptions: <delivery-root>/test-exemptions.md
  check-commit (--file <msgfile> | --message "…")
                                    commit must say "change: <id>" or "no-change: typo|format|deps|docs"
  list [--json]                     active changes with stage and task progress
  usage [record --agent <id> [--change m/id] | record --coordinator | backfill [--apply]] [--change m/id] [--member m] [--all] [--json]
                                    token ledger (numbers and ids only): record a returned worker (or the coordinator's
                                    sessions) from the Claude Code transcripts into <change>/USAGE.jsonl; report per change,
                                    member, model; TOTAL = input + output + cache-write, cache-read shown apart;
                                    cost estimate only when <workspace>/usage-prices.json exists; --projects <dir> overrides ~/.claude/projects
  notify "<message>" | notify whoami | notify pull
                                    Telegram (env AIPDK_TELEGRAM_TOKEN, AIPDK_TELEGRAM_CHAT): send a message to the
                                    owner; list chat ids that wrote to the bot; pull the owner's messages into the
                                    inbox (/status, /limits and /questions get a reply; a voice is transcribed when AIPDK_CF_ACCOUNT_ID and AIPDK_CF_AI_TOKEN are set); notify questions: send the open
                                    questions and gates not sent before; notify menu: set the bot's command menu (watch sets it once). A no-op when not configured.
  limits [--notify] [--json]        usage in the 5-hour and weekly windows from local transcripts, limit hits with
                                    reset time, and an ESTIMATED percentage (calibrated on earlier hits); --notify
                                    sends it to Telegram only when a window gets worse than last sent
  watch [--workspace <file>] [--listen <seconds>]
                                    one tick for a scheduled task outside Claude Code: limits --notify (also a
                                    message when a limit opens again), notify pull and notify questions;
                                    --listen keeps long-polling Telegram that long, so the bot answers at once
  progress [--workspace <file>]     last steps of the newest coordinator session and its active workers, in Persian,
                                    from the local transcripts (no model call); Telegram /progress
  go [--workspace <file>]           start one headless coordinator round (claude -p, auto mode) in the workspace folder:
                                    inbox, dispatch, workers; no merge, ship, deploy or production; questions and the
                                    report go to Telegram. One at a time (.aipdk-go.json); output in .aipdk-go.log
  deploy wait <host> --change <id>  queue for the site and block until it is this change's turn (run it in the background):
                                    exit 0 your turn, 4 still waiting (run again), 5 a stuck deploy needs the owner
  deploy start <host> [--token <turn>] [--change <id>] [--live <commit> | --first] | done <host> <token> | abort <host> <token> | status
                                    one deploy at a time per site, shared by all worktrees of the clone: start takes the lock
                                    and exits 3 when another session is deploying, or when the commit that is live is not in
                                    yours; done records what is live and says when main lacks it; it runs no deploy itself.
                                    On the owner's word only: --rollback "…" (an older version), --take-over "…" (a dead session)
  coordinator start | check <token> | (no argument: show)
                                    one coordinator per workspace: start takes over (newest wins) and prints
                                    a token; check exits 3 when another session has taken over
  inbox [add "<request>" | take <n> --change m/id | done <n|m/id> [--note "…"]] [--json]
                                    the owner's request inbox of a workspace (INBOX.md next to aipdk-workspace.json):
                                    list New items; take: move item n to Taken with the change it became;
                                    done: move a Taken item (by number, or every item naming m/id) to Done
  note <id> [--next "…"] [--log "…"]   set STATUS Next and/or add a log line without changing the stage
  board [--workspace <file>] [--questions] [--json]
                                    every member of aipdk-workspace.json: branch, uncommitted files, commits
                                    behind main, active changes, changes blocked by an unfinished dependency,
                                    and what waits on the owner (--questions prints each open question and gate in full)
  show <id>                         print a change's status, gates and tasks
  validate [<id>] [--all] [--specs] [--strict] [--json] [--for <stage>]
                                    check contract conformance (default: --all);
                                    --for checks a change against the stage it is about to enter
  archive <id> [--apply] [--abandon]
                                    merge deltas into specs and move to archive (dry run without --apply)
Options: --root <delivery-dir>  (default: $AIPDK_ROOT, else nearest ./delivery upward from cwd)`;

export function main(argv = process.argv.slice(2), cwd = process.cwd(), out = console.log) {
  const a = parseArgs(argv);
  const cmd = a._[0];
  if (!cmd || a.help || cmd === 'help') { out(HELP); return 0; }
  if (cmd === 'board') {
    const f = findWorkspace(cwd, typeof a.workspace === 'string' ? a.workspace : undefined);
    if (!f) { out('no aipdk-workspace.json found (see 04_TEMPLATES/aipdk-workspace.json)'); return 2; }
    const b = boardWorkspace(f);
    const tok = boardLines(loadWorkspace(f));
    if (a.json) b.usage = tok;
    const waiting = b.members.flatMap((m) => m.changes).reduce((n, c) => n + c.open.questions.length + c.open.gates.length, 0);
    if (a.json) { out(JSON.stringify(b, null, 2)); return 0; }
    out(`${b.name}  (${path.relative(cwd, f) || f})`);
    const cl = coordinatorInfo(f);
    if (cl) out(`coordinator: ${cl.token} since ${cl.since}`);
    else out('NO COORDINATOR LOCK — a coordinator session must run "aipdk coordinator start" now, before any dispatch, relay, merge or deploy (coordinate step 0)');
    for (const m of b.members) {
      const g = [m.branch, m.dirty ? `${m.dirty} uncommitted` : m.dirty === 0 ? 'clean' : null, m.behindMain ? `${m.behindMain} behind ${b.mainBranch}` : null].filter(Boolean).join(', ');
      out(`\n${m.name}${g ? `  [${g}]` : ''}`);
      m.problems.forEach((p) => out(`  !  ${p}`));
      if (tok[m.name]) out(`  ${tok[m.name]}`);
      if (m.dirty && m.idleMinutes != null && m.idleMinutes >= b.staleMinutes) out(`  !  STALLED? ${m.dirty} uncommitted file(s), no activity for ${age(m.idleMinutes)} — if no worker of yours runs here, tell the owner and resume a worker on the change (coordinate §15)`);
      if (!m.changes.length && !m.problems.length) out('  (no active change)');
      for (const c of m.changes) {
        out(`  ${c.id}  ${c.stage}  ${c.tasks}${c.blockedBy.length ? `  BLOCKED by ${c.blockedBy.join(', ')}` : ''}`);
        if (c.next) out(`     next: ${c.next}`);
        if (c.stage === 'shipped') out(`     !  shipped but not archived — a worker runs: aipdk archive ${c.id} --apply`);
        const nq = c.open.questions.length, ng = c.open.gates.length;
        if (nq || ng) {
          out(`     WAITING ON OWNER: ${nq} open question(s), ${ng} open gate(s)${a.questions ? '' : ' — show them with: board --questions'}`);
          if (a.questions) {
            c.open.questions.forEach((q) => out(`       ${q.id} (${q.cls}): ${q.text}`));
            c.open.gates.forEach((g) => out(`       ${g.id} ${g.sev}: ${g.text}`));
          }
        }
        if (c.open.later?.length) {
          out(`     LATER FOR OWNER (planned): ${c.open.later.map((g) => g.id).join(', ')}${a.questions ? '' : ' — show them with: board --questions'}`);
          if (a.questions) c.open.later.forEach((g) => out(`       ${g.id} ${g.sev}: ${g.text}`));
        }
      }
    }
    if (tok['(coordinator)']) out(`\n${tok['(coordinator)']}`);
    if (b.inbox.new.length) { out(`\nINBOX: ${b.inbox.new.length} new request(s) from the owner — triage them (aipdk inbox):`); b.inbox.new.forEach((it, i) => out(`  ${i + 1}. ${it.raw.split('\n')[0].replace(/^- /, '')}`)); }
    if (waiting) out(`\n${waiting} item(s) wait for the owner. Ask them with their full text, options and recommendation; never only their ids.`);
    return 0;
  }
  if (cmd === 'notify' || cmd === 'limits' || cmd === 'watch') return asyncCommand(cmd, a, cwd, out);
  if (cmd === 'progress') {
    const f = findWorkspace(cwd, typeof a.workspace === 'string' ? a.workspace : undefined);
    if (!f) { out('no aipdk-workspace.json found'); return 2; }
    out(progressOf(f, typeof a.projects === 'string' ? { projectsDir: a.projects } : {}));
    return 0;
  }
  if (cmd === 'go') {
    const f = findWorkspace(cwd, typeof a.workspace === 'string' ? a.workspace : undefined);
    if (!f) { out('no aipdk-workspace.json found'); return 2; }
    out(startHeadlessRound(f).text);
    return 0;
  }
  if (cmd === 'deploy') return deployMain(a, out, cwd);
  if (cmd === 'coordinator') {
    const f = findWorkspace(cwd, typeof a.workspace === 'string' ? a.workspace : undefined);
    if (!f) { out('no aipdk-workspace.json found'); return 2; }
    const sub = a._[1];
    if (sub === 'start') {
      const l = coordinatorStart(f);
      out(`COORDINATOR TOKEN ${l.token} (keep it; pass it to "coordinator check" before every dispatch, relay and ship)`);
      if (l.previous) out(`took over from ${l.previous.token} (since ${l.previous.since}); that session retires at its next check — the owner can close its window`);
      return 0;
    }
    if (sub === 'check') {
      const r = coordinatorCheck(f, a._[2]);
      if (r.current) { out('current coordinator'); return 0; }
      out(`RETIRE: ${r.reason}. Do not dispatch, relay or ship; tell the owner this session is retired and can be closed.`); return 3;
    }
    const l = coordinatorInfo(f);
    out(l ? `coordinator ${l.token} since ${l.since}` : 'no coordinator lock'); return 0;
  }
  if (cmd === 'inbox') {
    const f = findWorkspace(cwd, typeof a.workspace === 'string' ? a.workspace : undefined);
    if (!f) { out('no aipdk-workspace.json found'); return 2; }
    const file = inboxPath(f);
    if (a._[1] === 'add') { out(`added: ${addInbox(file, a._.slice(2).join(' '))}`); return 0; }
    if (a._[1] === 'done') { doneInbox(file, a._[2], { note: typeof a.note === 'string' ? a.note : undefined, date: a.date }).forEach((m) => out('done: ' + m.split(String.fromCharCode(10))[0].trim())); return 0; }
    if (a._[1] === 'take') { out(`taken: ${takeInbox(file, Number(a._[2]), { change: typeof a.change === 'string' ? a.change : undefined, date: a.date })}`); return 0; }
    const items = readInbox(file);
    if (a.json) { out(JSON.stringify(items, null, 2)); return 0; }
    out(`${path.relative(cwd, file) || file}: ${items.New.length} new, ${items.Taken.length} taken, ${items.Done.length} done`);
    items.New.forEach((it, i) => out(`  ${i + 1}. ${it.raw.replace(/^- /, '')}`));
    return 0;
  }
  if (cmd === 'usage') {
    const f = findWorkspace(cwd, typeof a.workspace === 'string' ? a.workspace : undefined);
    if (!f) { out('no aipdk-workspace.json found'); return 2; }
    return usageMain(a, f, out, cwd);
  }
  if (cmd === 'version') { out(`aipdk ${kitVersion()} — AI Product Delivery Kit, created by ${CREATOR}`); return 0; }
  if (cmd === 'init') {
    const r = path.resolve(cwd, a.root ?? 'delivery');
    const before = [LESSONS, REGISTER, 'DOCS-MAP.md'].filter((n) => fs.existsSync(path.join(r, n)));
    initRoot(r);
    const added = [LESSONS, REGISTER, 'DOCS-MAP.md'].filter((n) => !before.includes(n));
    out(`initialised ${r}${added.length ? ` (added ${added.join(', ')})` : ''}`); return 0;
  }
  const root = findRoot(cwd, a.root && path.resolve(cwd, a.root));
  if (!root) { out('no delivery root found (run "aipdk init" or pass --root)'); return 2; }
  switch (cmd) {
    case 'new': {
      const id = a._[1]; if (!id) { out('usage: new <id>'); return 2; }
      const caps = typeof a.capability === 'string' ? a.capability.split(',').map((s) => s.trim()).filter(Boolean) : [];
      const dir = newChange(root, id, { workflow: typeof a.workflow === 'string' ? a.workflow : undefined, capabilities: caps, date: a.date,
        noSpecImpact: !!a['no-spec-impact'], risk: typeof a.risk === 'string' ? a.risk : undefined, light: !!a.light,
        dependsOn: typeof a.depends === 'string' ? parseDeps(a.depends) : [] });
      out(`created ${path.relative(cwd, dir) || dir}`); return 0;
    }
    case 'advance': {
      const [, id, stage] = a._;
      if (!id || !stage) { out('usage: advance <id> <stage> [--reason "…"]'); return 2; }
      const r = advanceChange(root, id, stage, { reason: typeof a.reason === 'string' ? a.reason : undefined, next: typeof a.next === 'string' ? a.next : undefined, date: a.date });
      r.warnings.forEach((w) => out(`WARN  ${w}`));
      out(`${id}: ${r.from} → ${r.to}`);
      if (r.restorePoint) out(`restore point: ${r.restorePoint} (STATUS "Restore point"; aipdk rollback ${id})`);
      return 0;
    }
    case 'rollback': {
      const id = a._[1]; if (!id) { out('usage: rollback <id>'); return 2; }
      const r = rollbackInfo(root, id);
      out(`Rollback of ${id} (stage ${r.stage}, risk ${r.risk})`);
      out(r.plan.ok ? r.plan.text.split('\n').map((l) => `  ${l}`).join('\n') : `  NO ROLLBACK PLAN — write proposal.md "## Rollback plan" (missing ${r.plan.missing.join(', ')}) before anything else`);
      out(`Restore point: ${r.restorePoint ?? 'none recorded'}`);
      if (r.sha) {
        out(`What a rollback would undo:   git log --oneline ${r.sha}..HEAD`);
        out(`Revert it on a shared branch: git revert --no-edit ${r.sha}..HEAD`);
      }
      out('aipdk runs none of this. The owner approves the rollback; production data is a FATAL gate (contract §7); deploy per the project rules; then run the plan\'s check.');
      return 0;
    }
    case 'evidence': {
      const r = evidenceAudit(root, { apply: !!a.apply, date: a.date });
      if (a.json) { out(JSON.stringify(r, null, 2)); return 0; }
      r.ambiguous.forEach((f) => out(`AMBIGUOUS  ${f} — write the path from the app folder (never demoted)`));
      if (!r.found.length) { out(`every FACT names evidence that exists${r.ambiguous.length ? ` (${r.ambiguous.length} ambiguous)` : ''}`); return 0; }
      r.found.forEach((f) => out(`${r.applied ? 'DEMOTED' : 'UNSUPPORTED'}  ${f}`));
      out(r.applied ? `${r.found.length} claim(s) demoted (FACT → INFERRED, Known → Unknown)` : `${r.found.length} claim(s) without evidence — fix the citation, or run: aipdk evidence --apply`);
      return 0;
    }
    case 'known': case 'unknown': {
      if (a._[1] === 'add' && cmd === 'known') { out(`added ${addKnown(root, a._.slice(2).join(' '), { evidence: typeof a.evidence === 'string' ? a.evidence : '', decision: !!a.decision, date: a.date })}`); return 0; }
      if (a._[1] === 'add') { out(`added ${addUnknown(root, a._.slice(2).join(' '), { why: typeof a.why === 'string' ? a.why : '', how: typeof a.how === 'string' ? a.how : '', date: a.date })}`); return 0; }
      if (a._[1] === 'resolve' && cmd === 'unknown') { out(`${a._[2]} → ${resolveUnknown(root, a._[2], { evidence: typeof a.evidence === 'string' ? a.evidence : '', as: typeof a.as === 'string' ? a.as : undefined, decision: !!a.decision, date: a.date })}`); return 0; }
      const reg = readRegister(root);
      if (!reg) { out(`no ${REGISTER} — run "aipdk init"`); return 2; }
      const rows = cmd === 'known' ? reg.known : reg.unknown;
      if (a.json) { out(JSON.stringify(rows, null, 2)); return 0; }
      out(`${cmd === 'known' ? 'Known' : 'Unknown'}: ${rows.length} (${cmd === 'known' ? `${reg.unknown.length} unknown` : `${reg.known.length} known`})`);
      rows.forEach((r) => out(cmd === 'known' ? `  ${r.id}  ${r.statement}  — ${r.evidence}` : `  ${r.id}  ${r.question}${r.how ? `  — how: ${r.how}` : ''}`));
      return 0;
    }
    case 'lessons': {
      const s = (k) => (typeof a[k] === 'string' ? a[k] : undefined);
      if (a._[1] === 'add') { out(`added ${addLesson(root, a._.slice(2).join(' '), { type: s('type'), evidence: s('evidence'), observation: s('observation'), factor: s('factor'), proposal: s('proposal'), check: s('check'), date: a.date })}`); return 0; }
      if (a._[1] === 'set') { setLesson(root, a._[2], a._[3], { destination: s('destination') }); out(`${a._[2]}: ${a._[3]}`); return 0; }
      if (a._[1] === 'reviewed') { markLessonsReviewed(root, a.date); out('lessons review recorded'); return 0; }
      if (a.kit) { const p = kitProposal(root); out(p ?? 'no approved Kit lessons'); return 0; }
      const r = lessonsReview(root);
      if (!r) { out(`no ${LESSONS} — run "aipdk init"`); return 2; }
      if (a.json) { out(JSON.stringify(r, null, 2)); return 0; }
      const by = (st) => r.entries.filter((e) => e.status === st).length;
      out(`${r.entries.length} lesson(s): ${LESSON_STATES.map((st) => `${by(st)} ${st}`).join(', ')}`);
      out(`review: ${r.since} change(s) archived since ${r.lastReview ?? 'the start'} (every ${r.every})${r.due ? ' — DUE: run the knowledge skill\'s review mode with the owner' : ''}`);
      r.open.forEach((e) => out(`  ${e.id} [${e.type}] ${e.title}`));
      if (r.unread.length) out(`not read (wrong format, see aipdk validate): ${r.unread.join(', ')}`);
      return 0;
    }
    case 'note': {
      const id = a._[1]; if (!id) { out('usage: note <id> [--next "…"] [--log "…"]'); return 2; }
      noteChange(root, id, { next: typeof a.next === 'string' ? a.next : undefined, log: typeof a.log === 'string' ? a.log : undefined, date: a.date });
      out(`${id}: STATUS updated`); return 0;
    }
    case 'plan': { const made = planFiles(root, a._[1], a.date); out(made.length ? `added ${made.join(', ')}` : 'tasks.md and context.md already exist'); return 0; }
    case 'list': {
      const rows = activeChanges(root).map((id) => {
        const c = loadChange(root, id); const st = parseStatus(c.status); const t = parseTasks(c.tasks);
        return { id, stage: st.stage, workflow: st.workflow, tasks: `${t.filter((x) => x.done).length}/${t.length}`, next: st.next };
      });
      if (a.json) { out(JSON.stringify(rows, null, 2)); return 0; }
      if (!rows.length) { out('no active changes'); return 0; }
      const w = Math.max(...rows.map((r) => r.id.length), 6);
      rows.forEach((r) => out(`${r.id.padEnd(w)}  ${String(r.stage).padEnd(12)}  ${r.tasks.padStart(5)}  ${r.next ?? ''}`));
      return 0;
    }
    case 'show': {
      const id = a._[1]; const c = loadChange(root, id);
      if (c.status == null) { out(`no active change "${id}"`); return 2; }
      const st = parseStatus(c.status);
      out(`${id}\n  stage: ${st.stage}   workflow: ${st.workflow}   risk: ${st.risk}\n  next: ${st.next}`);
      out(`  deltas: ${Object.entries(c.deltas).map(([k, d]) => `${k} (+${d.ADDED.length} ~${d.MODIFIED.length} -${d.REMOVED.length} r${d.RENAMED.length})`).join(', ') || 'none'}`);
      out(`  gates: ${parseGates(c.gates).map((g) => `${g.id} ${g.sev} ${g.state}`).join(', ') || 'none'}`);
      out(`  clarifications: ${parseClarifications(c.clar).map((q) => `${q.id} ${q.cls} ${q.state}`).join(', ') || 'none'}`);
      const t = parseTasks(c.tasks); out(`  tasks: ${t.filter((x) => x.done).length}/${t.length}`);
      return 0;
    }
    case 'validate': {
      const res = { errors: [], warnings: [] };
      const add = (r) => { res.errors.push(...r.errors); res.warnings.push(...r.warnings); };
      const one = a._[1];
      if (a.for && !one) { out('--for needs a change id: validate <id> --for <stage>'); return 2; }
      if (one) add(validateChange(root, one, { asStage: typeof a.for === 'string' ? a.for : undefined }));
      else {
        if (!a.specs || a.all) activeChanges(root).forEach((id) => add(validateChange(root, id)));
        add(validateSpecs(root));
        if (!a.specs || a.all) { add(validateRegister(root)); add(validateLessons(root)); }
      }
      if (a.strict) { res.errors.push(...res.warnings); res.warnings = []; }
      if (a.json) out(JSON.stringify(res, null, 2));
      else {
        res.errors.forEach((e) => out(`ERROR ${e}`)); res.warnings.forEach((w) => out(`WARN  ${w}`));
        out(res.errors.length ? `FAIL: ${res.errors.length} error(s), ${res.warnings.length} warning(s)` : `PASS (${res.warnings.length} warning(s))`);
      }
      return res.errors.length ? 1 : 0;
    }
    case 'trace': {
      const t = traceRequirements(root, { testsDir: typeof a.tests === 'string' ? path.resolve(cwd, a.tests) : undefined, change: typeof a.change === 'string' ? a.change : undefined });
      if (a.json) { out(JSON.stringify(t, null, 2)); return t.uncovered.length && a.strict ? 1 : 0; }
      out(`${t.rows.length} requirements, ${t.testFiles} test files scanned, ${t.rows.length - t.uncovered.length} covered or exempt`);
      t.uncovered.forEach((r) => out(`NO TEST  ${r.id}  ${r.cap}: ${r.title}${r.change ? ` (change ${r.change})` : ''}`));
      return t.uncovered.length && a.strict ? 1 : 0;
    }
    case 'check-commit': {
      const msg = typeof a.file === 'string' ? fs.readFileSync(path.resolve(cwd, a.file), 'utf8') : typeof a.message === 'string' ? a.message : null;
      if (msg == null) { out('usage: check-commit --file <msgfile> | --message "…"'); return 2; }
      const r = checkCommitMessage(root, msg);
      out(`${r.ok ? 'OK' : 'REJECTED'}: ${r.reason}`); return r.ok ? 0 : 1;
    }
    case 'archive': {
      const r = archiveChange(root, a._[1], { apply: !!a.apply, abandon: !!a.abandon, date: a.date });
      r.plan.forEach((p) => out(`  ${p}`));
      out(r.applied ? 'applied' : 'dry run — re-run with --apply to write');
      const due = r.applied ? reviewDueLine(root) : null;
      if (due) out(due);
      return 0;
    }
    default: out(`unknown command "${cmd}"\n\n${HELP}`); return 2;
  }
}

/** Short Persian status of a workspace for Telegram. */
const STAGE_FA = { proposed: 'پیشنهاد', clarified: 'روشن‌شده', planned: 'برنامه‌ریزی‌شده', implementing: 'در حال ساخت', verifying: 'در حال آزمون', shipped: 'ارسال‌شده' };
const KIND_FA = { bug: 'باگ', feature: 'قابلیت', change: 'تغییر' };
const faDigits = (v) => String(v).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
const agoFa = (min) => (min < 60 ? `${faDigits(min)} دقیقه` : min < 48 * 60 ? `${faDigits(Math.round(min / 60))} ساعت` : `${faDigits(Math.round(min / 1440))} روز`);

/**
 * Which members are worked on now, from the local transcripts: a session opened in the member's worktree, or a
 * worker of a coordinator session (opened in the workspace folder) whose description starts with the member's name,
 * wrote within `minutes`. { <member>: <what> } for the active ones.
 */
export function memberActivity(ws, { projectsDir = path.join(os.homedir(), '.claude', 'projects'), now = Date.now(), minutes = 10 } = {}) {
  const spec = JSON.parse(fs.readFileSync(ws, 'utf8'));
  const base = path.dirname(path.resolve(ws));
  const dirOf = (p) => path.join(projectsDir, path.resolve(p).replace(/[^a-zA-Z0-9]/g, '-'));
  const recent = (dir) => { try { return fs.readdirSync(dir).filter((f) => f.endsWith('.jsonl')).map((f) => path.join(dir, f)).filter((f) => now - fs.statSync(f).mtimeMs <= minutes * 60000); } catch { return []; } };
  const out = {};
  for (const m of spec.members ?? []) if (m.worktree && recent(dirOf(path.resolve(base, m.worktree))).length) out[m.name] = 'session';
  for (const s of recent(dirOf(base))) {
    for (const w of recent(path.join(s.replace(/\.jsonl$/, ''), 'subagents'))) {
      let desc = '';
      try { desc = JSON.parse(fs.readFileSync(w.replace(/\.jsonl$/, '.meta.json'), 'utf8')).description ?? ''; } catch { /* no meta */ }
      const m = (spec.members ?? []).find((x) => desc.toLowerCase().startsWith(x.name.toLowerCase()));
      if (m && !out[m.name]) out[m.name] = desc;
    }
  }
  return out;
}

/**
 * The status the owner reads on Telegram, laid out as the «پایش» pane: usage, what waits on the owner, members at
 * work, open changes with no progress, the inbox, idle members in one line, the last merge. Every line starts with
 * a Persian word or a mark, so a Latin name never turns a line left to right.
 */
export function statusTextOf(ws, { projectsDir, limits = null, now = Date.now() } = {}) {
  const b = boardWorkspace(ws, { now });
  let goRunning = false;
  try { const g = JSON.parse(fs.readFileSync(goFile(ws), 'utf8')); goRunning = !!g.pid && alive(g.pid); } catch { /* none */ }
  const active = memberActivity(ws, { now, ...(projectsDir ? { projectsDir } : {}) });
  const stale = b.staleMinutes ?? 60;
  const members = b.members.map((m) => {
    const by = active[m.name] ?? (m.idleMinutes != null && m.idleMinutes <= 10 ? 'files' : null);
    return { ...m, by, stalled: !by && m.changes.length > 0 && (m.idleMinutes ?? 0) > stale };
  });
  const pct = (w) => (w ? `${faDigits(Math.round(w.pct * 100))}٪${w.level === 'warn' ? ' ⚠️' : w.level === 'critical' || w.activeHit ? ' 🔴' : ''}` : '؟');
  const decide = members.flatMap((m) => m.changes.filter((c) => c.open.questions.length || c.open.gates.length).map((c) => ({ m, c })));
  const block = (m) => [
    `• اپ ${m.name}${m.by && m.by !== 'files' && m.by !== 'session' ? ` — ${m.by}` : ''}`,
    ...m.changes.map((c) => `   تغییر ${c.id} · ${STAGE_FA[c.stage] ?? c.stage}${c.blockedBy.length ? ` · منتظر ${c.blockedBy.join(', ')}` : ''}`),
    `   شاخهٔ ${m.branch ?? '?'}${m.dirty ? ` · ${faDigits(m.dirty)} فایل ذخیره‌نشده` : ''}${m.behindMain ? ` · ${faDigits(m.behindMain)} کامیت عقب` : ''}${!m.by && m.idleMinutes != null ? ` · ${agoFa(m.idleMinutes)} بی‌حرکت` : ''}`,
    ...m.problems.map((p) => `   ⚠️ ${p}`),
  ];
  const lines = [`📋 پایش · ${faDigits(new Date(now).toTimeString().slice(0, 5))}`];
  if (limits) lines.push(`مصرف ۵ ساعته ${pct(limits.session)} · هفتگی ${pct(limits.weekly)}`);
  lines.push(`منتظر شما ${faDigits(decide.reduce((n, { c }) => n + c.open.questions.length + c.open.gates.length, 0))} · صندوق ${faDigits(b.inbox.new.length)} (${faDigits(b.inbox.taken)} در کار)`);
  if (decide.length) {
    lines.push('', '⚠️ نیاز به تصمیم شما');
    for (const { m, c } of decide) {
      const parts = [c.open.questions.length ? `${faDigits(c.open.questions.length)} سؤال` : '', c.open.gates.length ? `دروازهٔ ${c.open.gates.map((g) => g.id).join(', ')}` : ''].filter(Boolean);
      lines.push(`• ${parts.join(' و ')} در ${m.name} / ${c.id}`);
    }
  }
  const working = members.filter((m) => m.by);
  if (working.length) lines.push('', '🟢 در حال کار', ...working.flatMap(block));
  const stalled = members.filter((m) => m.stalled);
  if (stalled.length) lines.push('', '🟠 تغییر باز، بدون پیشرفت', ...stalled.flatMap(block));
  if (b.inbox.new.length) {
    lines.push('', '📥 صندوق');
    for (const i of b.inbox.new) lines.push(`• ${KIND_FA[i.type] ?? 'درخواست'}${i.member ? ` · ${i.member}` : ''}: ${i.text}`);
  }
  const idle = members.filter((m) => !m.by && !m.stalled);
  if (idle.length) {
    lines.push('', `⚪ بی‌کار: ${idle.map((m) => `${m.name} (${m.idleMinutes != null ? agoFa(m.idleMinutes) : '؟'})`).join('، ')}`);
    for (const m of idle) for (const p of m.problems) lines.push(`   ⚠️ ${m.name}: ${p}`);
  }
  const tree = members.find((m) => m.worktree && fs.existsSync(m.worktree))?.worktree;
  const last = tree && b.mainBranch ? git(tree, ['log', '-1', '--format=%ct %s', b.mainBranch]) : null;
  if (last) {
    const sp = last.indexOf(' ');
    lines.push('', `آخرین ادغام در ${b.mainBranch}، ${agoFa(Math.max(0, Math.round((now - Number(last.slice(0, sp)) * 1000) / 60000)))} پیش: ${last.slice(sp + 1)}`);
  }
  if (goRunning) lines.push('دور پس‌زمینه (/go) در حال اجراست.');
  lines.push('', 'جزئیات کار: /progress · سؤال‌ها: /questions');
  return lines.join('\n');
}
const ownerItemsOf = (ws) => notify.ownerItems(boardWorkspace(ws, { gitInfo: false }));

// ---------- headless coordinator round (Telegram /go, `aipdk go`) ----------
export const GO_PROMPT = [
  '/aipdk:coordinate continue',
  '',
  'HEADLESS ROUND started by the owner from Telegram (/go). Nobody watches this session and the question tool is not available.',
  'Do one full round: take over (coordinator start), board, inbox (take every New item that is clear), dispatch every ready item, wait for the workers and record their usage.',
  'Start the workers in parallel in ONE message and NOT in the background, so this run does not end before they report.',
  'Not in this round: merging to main, ship, deploy, any production command (D1 --remote, Cloudflare resources), archiving. Those wait for the owner in an interactive session.',
  'Every question or gate for the owner: make sure it is written in its change (open question or open gate with options and your recommendation), then run `aipdk notify questions`. An unclear inbox item stays New and becomes such a question.',
  'At the end send `aipdk notify "<3 to 6 short Persian lines: what started, what finished, what waits on the owner>"` and stop.',
].join('\n');
const goFile = (ws) => path.join(path.dirname(ws), '.aipdk-go.json');
const alive = (pid) => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };

/** Start one headless coordinator round in the workspace folder, unless one is still running. Returns a Persian reply. */
export function startHeadlessRound(ws, { spawnImpl = spawn, env = process.env, now = new Date() } = {}) {
  const dir = path.dirname(ws);
  let prev = null;
  try { prev = JSON.parse(fs.readFileSync(goFile(ws), 'utf8')); } catch { /* none */ }
  if (prev?.pid && alive(prev.pid)) return { started: false, text: `یک دور هماهنگ‌کننده از ${prev.started.slice(11, 16)} (UTC) در حال اجراست؛ گزارشش به همین‌جا می‌آید.` };
  const log = fs.openSync(path.join(dir, '.aipdk-go.log'), 'w');
  try {
    const child = spawnImpl(env.AIPDK_CLAUDE || 'claude', ['-p', GO_PROMPT, '--permission-mode', 'auto'], { cwd: dir, detached: true, windowsHide: true, stdio: ['ignore', log, log], env });
    child.on?.('error', (e) => fs.appendFileSync(path.join(dir, '.aipdk-go.log'), `\nspawn error: ${e.message}\n`));
    child.unref?.();
    fs.writeFileSync(goFile(ws), JSON.stringify({ pid: child.pid, started: now.toISOString() }, null, 2) + '\n');
    return { started: true, pid: child.pid, text: 'یک دور هماهنگ‌کننده در پس‌زمینه شروع شد: صندوق را برمی‌دارد و کارگرها را راه می‌اندازد (بدون ادغام، deploy یا کار روی تولید). سؤال‌ها و گزارش پایانی به همین‌جا می‌آید.' };
  } catch (e) {
    return { started: false, text: `شروع نشد: ${e.message}` };
  } finally { fs.closeSync(log); }
}

/** Persian progress of the workspace's coordinator for Telegram /progress (reads transcripts; no model call). */
export function progressOf(ws, opts = {}) {
  let goRunning = false;
  try { const g = JSON.parse(fs.readFileSync(goFile(ws), 'utf8')); goRunning = !!g.pid && alive(g.pid); } catch { /* none */ }
  return notify.progressText({ dir: path.dirname(ws), goRunning, ...opts });
}

/** Send the open questions and gates the owner has not been told about yet; returns the output line. */
async function notifyOwnerItems(ws, { env, fetchImpl }) {
  const dir = path.dirname(ws);
  const al = notify.ownerAlert(ownerItemsOf(ws), notify.ownerState(dir));
  let line = 'no new items waiting on the owner';
  if (al.send) { const r = await notify.sendTelegram(al.text, { env, fetchImpl }); if (!r.sent) return r.reason; line = 'sent new owner items to Telegram'; }
  notify.saveOwnerState(dir, al.next);
  return line;
}

/** notify / limits: they talk to Telegram, so they return a Promise of the exit code. Never throw for a missing setup. */
export async function asyncCommand(cmd, a, cwd, out, { env = process.env, fetchImpl = fetch, projectsDir, now } = {}) {
  const ws = findWorkspace(cwd, typeof a.workspace === 'string' ? a.workspace : undefined);
  const dir = ws ? path.dirname(ws) : cwd;
  const usage = () => notify.limitStatus(notify.readUsage(notify.transcriptFiles(projectsDir, { now })), { now });
  const limitNotify = async (st, report) => {
    const al = notify.limitAlert(st, notify.limitState(dir));
    const msgs = [];
    if (al.send) msgs.push(['session', 'weekly'].some((k) => st[k].level === 'hit') ? `${notify.hitMessage(st)}\n\n${report}` : report);
    if (al.reopened.length) msgs.push(notify.reopenMessage(al.reopened));
    for (const m of msgs) { const r = await notify.sendTelegram(m, { env, fetchImpl }); out(r.sent ? 'sent to Telegram' : r.reason); }
    notify.saveLimitState(dir, al.next);
  };
  if (cmd === 'limits') {
    const st = usage();
    if (a.json) { out(JSON.stringify(st, null, 2)); return 0; }
    const report = notify.limitReport(st);
    out(report);
    if (a.notify) await limitNotify(st, report);
    return 0;
  }
  if (cmd === 'watch') {
    // one tick of the watcher a scheduled task runs while Claude may be stopped: limits, then the phone inbox
    const st = usage();
    await limitNotify(st, notify.limitReport(st));
    if (ws) {
      await notify.ensureMenu({ dir, env, fetchImpl }).catch(() => null);
      const pull = (wait) => notify.pullTelegram({ dir, addInbox: (t) => addInbox(inboxPath(ws), t), status: () => statusTextOf(ws, { limits: usage() }), limits: () => notify.limitReport(usage()), questions: () => notify.ownerMessage(ownerItemsOf(ws)), go: () => startHeadlessRound(ws, { env }).text, progress: () => progressOf(ws), apps: membersAbout(ws), wait, env, fetchImpl });
      const r = await pull(0);
      if (r.configured) {
        out(`pulled: ${r.added.length} request(s), ${r.replies} reply(ies)`);
        out(await notifyOwnerItems(ws, { env, fetchImpl }));
        // --listen <seconds>: keep long-polling so the bot answers at once (the scheduled task starts the next tick after this one ends)
        const until = Date.now() + Math.max(0, Number(a.listen) || 0) * 1000;
        while (Date.now() + 1000 < until) {
          try { const x = await pull(Math.min(25, Math.floor((until - Date.now()) / 1000))); if (x.added.length) out(await notifyOwnerItems(ws, { env, fetchImpl })); }
          catch { await new Promise((res) => setTimeout(res, 5000)); }
        }
      }
    }
    return 0;
  }
  const sub = a._[1];
  if (sub === 'whoami') {
    const w = await notify.whoami({ env, fetchImpl });
    if (!w.configured) { out('AIPDK_TELEGRAM_TOKEN is not set'); return 0; }
    if (!w.chats.length) out('no messages yet: send any message to your bot in Telegram, then run this again');
    w.chats.forEach((c) => out(`chat id ${c.id}  ${c.name}`));
    return 0;
  }
  if (sub === 'pull') {
    if (!ws) { out('no aipdk-workspace.json found'); return 2; }
    const file = inboxPath(ws);
    const statusText = () => statusTextOf(ws, { limits: usage() });
    const r = await notify.pullTelegram({ dir, addInbox: (t) => addInbox(file, t), status: statusText, limits: () => notify.limitReport(usage()), questions: () => notify.ownerMessage(ownerItemsOf(ws)), go: () => startHeadlessRound(ws, { env }).text, progress: () => progressOf(ws), apps: membersAbout(ws), env, fetchImpl });
    if (!r.configured) { out('telegram not configured (AIPDK_TELEGRAM_TOKEN / AIPDK_TELEGRAM_CHAT)'); return 0; }
    out(`pulled: ${r.added.length} request(s) added to the inbox, ${r.replies} reply(ies)`);
    return 0;
  }
  if (sub === 'menu') {
    const r = await notify.ensureMenu({ dir, env, fetchImpl, force: true });
    out(r.configured ? 'bot menu set: /questions /status /limits /help' : 'telegram not configured (AIPDK_TELEGRAM_TOKEN / AIPDK_TELEGRAM_CHAT)');
    return 0;
  }
  if (sub === 'questions') {
    if (!ws) { out('no aipdk-workspace.json found'); return 2; }
    if (!notify.telegramConfig(env).token || !notify.telegramConfig(env).chat) { out('telegram not configured (AIPDK_TELEGRAM_TOKEN / AIPDK_TELEGRAM_CHAT)'); return 0; }
    out(await notifyOwnerItems(ws, { env, fetchImpl }));
    return 0;
  }
  const text = a._.slice(1).join(' ').trim();
  if (!text) { out('usage: notify "<message>" | notify whoami | notify pull | notify questions | notify menu'); return 2; }
  const r = await notify.sendTelegram(text, { env, fetchImpl });
  out(r.sent ? 'sent' : r.reason);
  return 0;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  Promise.resolve().then(() => main())
    .then((code) => { process.exitCode = code; })
    .catch((e) => { console.error(`error: ${e.message}`); process.exitCode = 1; });
}
