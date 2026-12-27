// One deploy at a time per site, and never over a version the candidate does not contain (SPEC-CHANGE-CONTRACT §18).
// The state is shared by every worktree of a clone: <git common dir>/aipdk-deploy/<target>.json (what is live) and
// <target>.lock.json (who is deploying). It runs no deploy itself. Another clone or computer does not see it.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';

const git = (cwd, ...args) => { try { return execFileSync('git', ['-C', cwd, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch { return null; } };
const readJson = (p) => { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return null; } };
const short = (sha) => sha.slice(0, 7);
const commitOf = (cwd, ref) => (/^[\w./-]+$/.test(ref) && !ref.startsWith('-') ? git(cwd, 'rev-parse', '--verify', '--quiet', `${ref}^{commit}`) : null);
const contains = (cwd, sha, ref) => git(cwd, 'merge-base', '--is-ancestor', sha, ref) !== null;

/** Everything `sha` runs is in `ref`: an ancestor, or a merge commit whose files equal a parent that is an ancestor. */
function includes(cwd, sha, ref) {
  if (contains(cwd, sha, ref)) return true;
  const tree = (c) => git(cwd, 'rev-parse', `${c}^{tree}`);
  const parents = (git(cwd, 'rev-list', '--parents', '-n', '1', sha) ?? '').split(' ').slice(1);
  return parents.length > 1 && parents.some((p) => tree(p) === tree(sha) && contains(cwd, p, ref));
}

/** Folder shared by all worktrees of the clone; null outside git. */
export function deployDir(cwd) {
  const common = git(cwd, 'rev-parse', '--git-common-dir');
  return common ? path.join(path.resolve(cwd, common), 'aipdk-deploy') : null;
}

/** The target is the production host name, so two sessions cannot call one site by two spellings. */
export function targetName(raw) {
  const t = String(raw ?? '').trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/+$/, '');
  if (!/^[a-z0-9]([a-z0-9.-]*[a-z0-9])?$/.test(t) || t.endsWith('.lock')) throw new Error(`"${raw ?? ''}" is not a deploy target; use the production host name, for example trip.example.com`);
  return t;
}

const files = (cwd) => {
  const dir = deployDir(cwd);
  if (!dir) throw new Error('deploy needs a git repository');
  return { dir, live: (t) => path.join(dir, `${t}.json`), lock: (t) => path.join(dir, `${t}.lock.json`) };
};

/** Every known target with what is live and who is deploying. */
export function deployState(cwd) {
  const dir = deployDir(cwd);
  if (!dir || !fs.existsSync(dir)) return [];
  const names = [...new Set(fs.readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => f.replace(/(\.lock)?\.json$/, '')))].sort();
  return names.map((target) => ({ target, live: readJson(path.join(dir, `${target}.json`)), lock: readJson(path.join(dir, `${target}.lock.json`)) }));
}

/** The main branch: given, else origin's default, else main or master. */
export function mainRef(cwd, given) {
  if (given) { if (!commitOf(cwd, given)) throw new Error(`main branch "${given}" not found`); return given; }
  const origin = git(cwd, 'symbolic-ref', '--short', 'refs/remotes/origin/HEAD')?.replace(/^origin\//, '');
  return [origin, 'main', 'master'].find((b) => b && commitOf(cwd, `refs/heads/${b}`)) ?? null;
}

/**
 * Take the deploy lock of a target and check that HEAD contains what is live there. Returns { ok: true, lock, … }
 * or { ok: false, reason }; a refusal leaves no lock behind.
 */
export function deployStart(cwd, rawTarget, { change = null, live, first = false, rollback, takeOver, now = new Date() } = {}) {
  const target = targetName(rawTarget);
  const f = files(cwd);
  const head = commitOf(cwd, 'HEAD');
  if (!head) throw new Error('no commit to deploy');
  const lock = { token: randomBytes(6).toString('hex'), target, sha: head, branch: git(cwd, 'rev-parse', '--abbrev-ref', 'HEAD'), change, tree: git(cwd, 'rev-parse', '--show-toplevel'), since: now.toISOString() };
  fs.mkdirSync(f.dir, { recursive: true });
  const held = readJson(f.lock(target));
  if (takeOver) { fs.rmSync(f.lock(target), { force: true }); lock.takeOver = { reason: takeOver, from: held }; }
  try { fs.writeFileSync(f.lock(target), JSON.stringify(lock, null, 2) + '\n', { flag: 'wx' }); } // atomic: of two sessions, one wins
  catch (e) {
    if (e.code !== 'EEXIST') throw e;
    const h = readJson(f.lock(target));
    return { ok: false, reason: `another deploy to ${target} is running: ${h ? `${h.change ?? h.branch} (${short(h.sha)}) from ${h.tree} since ${h.since}` : 'its lock file cannot be read'}. Wait for it, then merge what it shipped. Only when the owner says that session is stopped: --take-over "<his words>".` };
  }
  const refuse = (reason) => { fs.rmSync(f.lock(target), { force: true }); return { ok: false, reason }; };

  const dirty = (git(cwd, 'status', '--porcelain') ?? '').split('\n').filter(Boolean);
  if (dirty.some((l) => !l.startsWith('??'))) return refuse('tracked files have uncommitted changes, so the site would run something no commit describes. Commit them first.');
  const warnings = dirty.length ? [`${dirty.length} untracked file(s) or folder(s): make sure the build does not pick them up`] : [];

  const record = readJson(f.live(target));
  const known = live ?? record?.sha;
  if (!known && !first) {
    const others = deployState(cwd).filter((s) => s.live).map((s) => s.target);
    return refuse(`what runs on ${target} is not recorded. Find the commit the site runs (version endpoint, deployment list, last deployment record) and pass --live <commit>; only when nothing was ever deployed there: --first.${others.length ? ` Recorded targets: ${others.join(', ')}.` : ''}`);
  }
  let liveSha = null;
  if (known) {
    liveSha = commitOf(cwd, known);
    if (!liveSha) return refuse(`the live commit ${known} is not in this clone. Run git fetch, or pass the right one with --live <commit>.`);
    if (record && record.sha !== liveSha) warnings.push(`the record said ${short(record.sha)} was live, you say ${short(liveSha)}: someone deployed without "aipdk deploy"`);
    if (!includes(cwd, liveSha, head) && !rollback) {
      const missing = (git(cwd, 'log', '--format=%h %s', `${head}..${liveSha}`) ?? '').split('\n').filter(Boolean);
      return refuse(`${target} runs ${short(liveSha)}${record?.sha === liveSha && record.change ? ` (${record.change})` : ''}, which ${short(head)} does not contain. Deploying would take ${missing.length} commit(s) off the site:\n${missing.slice(0, 10).map((m) => `  ${m}`).join('\n')}${missing.length > 10 ? `\n  … ${missing.length - 10} more` : ''}\nMerge ${short(liveSha)} into this branch, test again, then start again. Going back on purpose, on the owner's order: --rollback "<his words>".`);
    }
  }
  if (rollback) { lock.rollback = rollback; fs.writeFileSync(f.lock(target), JSON.stringify(lock, null, 2) + '\n'); }
  return { ok: true, lock, live: liveSha, warnings };
}

const owned = (f, target, token) => {
  const lock = readJson(f.lock(target));
  if (!lock) throw new Error(`no deploy to ${target} is running`);
  if (lock.token !== token) throw new Error(`this token does not hold the deploy lock of ${target}; another session took over (${lock.change ?? lock.branch} since ${lock.since})`);
  return lock;
};

/** The deploy succeeded: record what is live, give the lock back, and say whether main has it. */
export function deployDone(cwd, rawTarget, token, { main, now = new Date() } = {}) {
  const target = targetName(rawTarget);
  const f = files(cwd);
  const lock = owned(f, target, token);
  const ref = mainRef(cwd, main);
  const before = readJson(f.live(target));
  const entry = { sha: lock.sha, change: lock.change, branch: lock.branch, at: now.toISOString(), ...(lock.rollback ? { rollback: lock.rollback } : {}) };
  const history = [...(before?.history ?? []), ...(before ? [{ sha: before.sha, change: before.change, at: before.at }] : [])].slice(-20);
  fs.writeFileSync(f.live(target), JSON.stringify({ ...entry, history }, null, 2) + '\n');
  fs.rmSync(f.lock(target), { force: true });
  return { sha: lock.sha, main: ref, onMain: ref ? contains(cwd, lock.sha, ref) : null, rollback: !!lock.rollback };
}

/** Nothing new is live (not deployed, or rolled back): give the lock back and keep the record. */
export function deployAbort(cwd, rawTarget, token) {
  const target = targetName(rawTarget);
  const f = files(cwd);
  owned(f, target, token);
  fs.rmSync(f.lock(target), { force: true });
}

export function deployMain(a, out, cwd) {
  const [, sub, target, token] = a._;
  const str = (k) => (typeof a[k] === 'string' ? a[k] : undefined);
  for (const k of ['live', 'main', 'rollback', 'take-over']) if (a[k] === true) { out(`--${k} needs a value`); return 2; }
  if (sub === 'start') {
    const r = deployStart(cwd, target, { change: str('change'), live: str('live'), first: !!a.first, rollback: str('rollback'), takeOver: str('take-over') });
    if (!r.ok) { out(`DO NOT DEPLOY: ${r.reason}`); return 3; }
    r.warnings.forEach((w) => out(`WARN  ${w}`));
    out(`DEPLOY TOKEN ${r.lock.token} — ${r.lock.target}: ${r.live ? short(r.live) : 'nothing'} → ${short(r.lock.sha)}${r.lock.rollback ? ' (rollback)' : ''}`);
    out(`after the smoke checks pass: aipdk deploy done ${r.lock.target} ${r.lock.token}; when nothing new went live: aipdk deploy abort ${r.lock.target} ${r.lock.token}`);
    return 0;
  }
  if (sub === 'done') {
    const r = deployDone(cwd, target, token, { main: str('main') });
    out(`live on ${targetName(target)}: ${short(r.sha)}`);
    if (r.onMain === false && !r.rollback) out(`MERGE NOW: ${short(r.sha)} is live but not on ${r.main}. Merge it before any other work, or the next change starts from an old version.`);
    if (r.onMain === null) out('WARN  no main branch found; pass --main <branch> to check that the live version is merged');
    return 0;
  }
  if (sub === 'abort') { deployAbort(cwd, target, token); out(`deploy to ${targetName(target)} given up; the record of what is live is unchanged`); return 0; }
  if (sub && sub !== 'status') { out('usage: deploy start <host> | done <host> <token> | abort <host> <token> | status'); return 2; }
  const state = deployState(cwd);
  if (a.json) { out(JSON.stringify(state.map(({ lock, ...s }) => ({ ...s, lock: lock && { ...lock, token: undefined } })), null, 2)); return 0; }
  if (!state.length) out('no deploy recorded in this repository');
  const ref = mainRef(cwd, str('main'));
  for (const s of state) {
    out(`${s.target}  ${s.live ? `live ${short(s.live.sha)}${s.live.change ? ` (${s.live.change})` : ''} since ${s.live.at}${ref && !s.live.rollback && commitOf(cwd, s.live.sha) && !contains(cwd, s.live.sha, ref) ? `  NOT ON ${ref}` : ''}` : 'live version not recorded'}`);
    if (s.lock) out(`  DEPLOYING ${s.lock.change ?? s.lock.branch} (${short(s.lock.sha)}) from ${s.lock.tree} since ${s.lock.since}`);
  }
  return 0;
}
