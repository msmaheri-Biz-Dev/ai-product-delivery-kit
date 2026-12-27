// One deploy at a time per site, in turn, and never over a version the candidate does not contain (SPEC-CHANGE-CONTRACT §18).
// The state is shared by every worktree of a clone, in <git common dir>/aipdk-deploy/: <target>.json (what is live),
// <target>.lock.json (whose turn it is: "preparing" until deploy start, then "deploying") and <target>.queue/ (who waits).
// It runs no deploy itself. Another clone or computer does not see it.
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

const LEASE = 45 * 60e3; // a turn that never reached "deploy start" passes on after this
const STUCK = 60 * 60e3; // a running deploy older than this needs the owner
const QUIET = 5 * 60e3; // a waiting session that gave no sign for this long is passed over

const sleep = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

/** Run fn while no other process changes the state of this clone; a mutex left by a dead process is broken after 30 s. */
function exclusive(dir, fn) {
  const m = path.join(dir, '.mutex');
  fs.mkdirSync(dir, { recursive: true });
  for (let i = 0; ; i++) {
    try { fs.mkdirSync(m); break; }
    catch (e) {
      if (!['EEXIST', 'EPERM', 'EACCES'].includes(e.code) || i > 1200) throw e;
      let age = 0; try { age = Date.now() - fs.statSync(m).mtimeMs; } catch { /* just released */ }
      if (age > 30e3) { try { fs.rmdirSync(m); } catch { /* another process broke it */ } } else sleep(50);
    }
  }
  try { return fn(); } finally { try { fs.rmdirSync(m); } catch { /* already gone */ } }
}

const files = (cwd) => {
  const dir = deployDir(cwd);
  if (!dir) throw new Error('deploy needs a git repository');
  return { dir, live: (t) => path.join(dir, `${t}.json`), lock: (t) => path.join(dir, `${t}.lock.json`), queue: (t) => path.join(dir, `${t}.queue`) };
};

const save = (p, v) => fs.writeFileSync(p, JSON.stringify(v, null, 2) + '\n');

/** Sessions waiting for a target, first come first; a quiet one keeps its place but is passed over. */
function waiting(dir, target, now = Date.now()) {
  const q = path.join(dir, `${target}.queue`);
  if (!fs.existsSync(q)) return [];
  return fs.readdirSync(q).filter((n) => n.endsWith('.json')).map((n) => readJson(path.join(q, n))).filter(Boolean)
    .map((t) => ({ ...t, quiet: now - Date.parse(t.seen) > QUIET }))
    .sort((a, b) => a.since.localeCompare(b.since) || a.change.localeCompare(b.change));
}

/** Every known target with what is live, whose turn it is and who waits. */
export function deployState(cwd) {
  const dir = deployDir(cwd);
  if (!dir || !fs.existsSync(dir)) return [];
  const names = [...new Set(fs.readdirSync(dir).map((f) => /^(.+?)(?:\.lock\.json|\.queue|\.json)$/.exec(f)?.[1]).filter(Boolean))].sort();
  return names.map((target) => ({ target, live: readJson(path.join(dir, `${target}.json`)), lock: readJson(path.join(dir, `${target}.lock.json`)), queue: waiting(dir, target) }))
    .filter((s) => s.live || s.lock || s.queue.length);
}

const topOf = (cwd) => git(cwd, 'rev-parse', '--show-toplevel');
/** Is a deploy started from this very worktree? Another session's lock is no permission. */
export const deployingHere = (cwd) => { const top = topOf(cwd); return deployState(cwd).some((s) => s.lock?.sha && s.lock.tree === top); };

/** One look at the queue: 'turn' (this change now holds the site), 'wait', or 'stuck' (a running deploy that needs the owner). */
export function takeTurn(cwd, rawTarget, change, { now = Date.now() } = {}) {
  const target = targetName(rawTarget);
  if (!/^[a-z0-9][a-z0-9-]*$/.test(change ?? '')) throw new Error('deploy wait needs --change <change-id>');
  const f = files(cwd);
  const tree = topOf(cwd);
  return exclusive(f.dir, () => {
    const iso = new Date(now).toISOString();
    const mine = path.join(f.queue(target), `${change}.json`);
    const lock = readJson(f.lock(target));
    if (lock && !lock.sha && lock.change === change && lock.tree === tree) { // asked again: same turn, fresh lease
      save(f.lock(target), { ...lock, since: iso });
      return { state: 'turn', target, token: lock.token, live: readJson(f.live(target)) };
    }
    const old = readJson(mine);
    if (old && old.tree !== tree && now - Date.parse(old.seen) <= QUIET) throw new Error(`${change} already waits from ${old.tree}; one session per change`);
    fs.mkdirSync(f.queue(target), { recursive: true });
    save(mine, { change, tree, since: old?.since ?? iso, seen: iso });
    const ahead = waiting(f.dir, target, now).filter((t) => !t.quiet).findIndex((t) => t.change === change);
    const lapsed = lock && !lock.sha && now - Date.parse(lock.since) > LEASE;
    if (ahead === 0 && lock?.sha && now - Date.parse(lock.since) > STUCK) return { state: 'stuck', target, lock };
    if (ahead > 0 || (lock && !lapsed)) return { state: 'wait', target, ahead, lock };
    const turn = { token: randomBytes(6).toString('hex'), target, change, tree, since: iso };
    save(f.lock(target), turn);
    fs.rmSync(mine, { force: true });
    return { state: 'turn', target, token: turn.token, live: readJson(f.live(target)) };
  });
}

/** Wait in the queue until it is this change's turn. Blocks: an agent runs it in the background and is woken by its exit. */
export function deployWait(cwd, target, change, { minutes = 720, pollMs = 5000, onWait = () => {} } = {}) {
  const until = Date.now() + minutes * 60e3;
  let last = '';
  for (;;) {
    const r = takeTurn(cwd, target, change);
    if (r.state !== 'wait') return r;
    const key = `${r.lock?.token} ${r.ahead}`;
    if (key !== last) { last = key; onWait(r); }
    if (Date.now() + pollMs > until) return { ...r, state: 'timeout' };
    sleep(pollMs);
  }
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
export function deployStart(cwd, rawTarget, { change = null, live, first = false, rollback, takeOver, token, now = new Date() } = {}) {
  const target = targetName(rawTarget);
  const f = files(cwd);
  return exclusive(f.dir, () => startLocked(cwd, target, f, { change, live, first, rollback, takeOver, token, now }));
}

function startLocked(cwd, target, f, { change, live, first, rollback, takeOver, token, now }) {
  const head = commitOf(cwd, 'HEAD');
  if (!head) throw new Error('no commit to deploy');
  const lock = { token: randomBytes(6).toString('hex'), target, sha: head, branch: git(cwd, 'rev-parse', '--abbrev-ref', 'HEAD'), change, tree: topOf(cwd), since: now.toISOString() };
  const held = readJson(f.lock(target));
  const turn = token && held?.token === token && !held.sha ? held : null;
  if (token && !turn) return { ok: false, reason: held?.token === token ? 'this deploy is already started' : `your turn on ${target} has passed on (a turn lasts ${LEASE / 60e3} minutes until deploy start). Run deploy wait again; nothing was deployed.` };
  const later = 'Run "aipdk deploy wait <host> --change <id>" in the background: it ends when it is your turn.';
  if (turn) { lock.token = turn.token; lock.change = change ?? turn.change; }
  else if (takeOver) lock.takeOver = { reason: takeOver, from: held && { ...held, token: undefined } };
  else if (held) return { ok: false, reason: `another deploy to ${target} is running: ${held.change ?? held.branch} from ${held.tree} since ${held.since}. ${later}` };
  else {
    const first = waiting(f.dir, target, now.getTime()).find((t) => !t.quiet);
    if (first && first.change !== change) return { ok: false, reason: `${first.change} waits for ${target} before you. ${later}` };
  }
  // a refusal keeps the turn, so the session can merge or commit and start again
  const refuse = (reason) => ({ ok: false, reason: turn ? `${reason}\nIt is still your turn.` : reason });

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
  if (rollback) lock.rollback = rollback;
  save(f.lock(target), lock);
  if (lock.change) fs.rmSync(path.join(f.queue(target), `${lock.change}.json`), { force: true });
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
  return exclusive(f.dir, () => doneLocked(cwd, target, f, token, main, now));
}

function doneLocked(cwd, target, f, token, main, now) {
  const lock = owned(f, target, token);
  if (!lock.sha) throw new Error('deploy start was not run for this turn, so nothing is recorded as deployed');
  const ref = mainRef(cwd, main);
  const before = readJson(f.live(target));
  const entry = { sha: lock.sha, change: lock.change, branch: lock.branch, at: now.toISOString(), ...(lock.rollback ? { rollback: lock.rollback } : {}) };
  const history = [...(before?.history ?? []), ...(before ? [{ sha: before.sha, change: before.change, at: before.at }] : [])].slice(-20);
  save(f.live(target), { ...entry, history });
  fs.rmSync(f.lock(target), { force: true });
  return { sha: lock.sha, main: ref, onMain: ref ? contains(cwd, lock.sha, ref) : null, rollback: !!lock.rollback };
}

/** Nothing new is live (not deployed, or rolled back): give the lock back and keep the record. */
export function deployAbort(cwd, rawTarget, token) {
  const target = targetName(rawTarget);
  const f = files(cwd);
  exclusive(f.dir, () => { owned(f, target, token); fs.rmSync(f.lock(target), { force: true }); });
}

export function deployMain(a, out, cwd) {
  const [, sub, target, token] = a._;
  const str = (k) => (typeof a[k] === 'string' ? a[k] : undefined);
  for (const k of ['live', 'main', 'rollback', 'take-over', 'token', 'minutes', 'change']) if (a[k] === true) { out(`--${k} needs a value`); return 2; }
  if (sub === 'wait') {
    const minutes = a.minutes === undefined ? 720 : Number(a.minutes);
    if (!(minutes >= 0)) { out('--minutes needs a number'); return 2; }
    const r = deployWait(cwd, target, str('change'), { minutes, onWait: (w) => out(`waiting for ${w.target}: ${w.lock ? `${w.lock.change ?? w.lock.branch} is ${w.lock.sha ? 'deploying' : 'preparing'}` : 'another session goes first'}${w.ahead ? `, ${w.ahead} before you` : ', you are next'}`) });
    if (r.state === 'turn') {
      out(`YOUR TURN on ${r.target}, token ${r.token}, for ${LEASE / 60e3} minutes (run this command again to renew).`);
      out(r.live ? `live now: ${short(r.live.sha)}${r.live.change ? ` (${r.live.change})` : ''}${contains(cwd, r.live.sha, 'HEAD') ? ', already in your branch' : ` — git merge ${short(r.live.sha)}`}` : 'what is live is not recorded: find the commit the site runs and merge it');
      out(`then: take the version number after the live one, test again, aipdk deploy start ${r.target} --token ${r.token}${r.live ? '' : ' --live <commit>'}. If you must wait for the owner: aipdk deploy abort ${r.target} ${r.token}, so the next session can go.`);
      return 0;
    }
    if (r.state === 'stuck') { out(`ASK THE OWNER: the deploy of ${r.lock.change ?? r.lock.branch} to ${r.target} started ${r.lock.since} from ${r.lock.tree} and never ended. Check what the site runs; only when he says that session is stopped: deploy start --take-over "<his words>".`); return 5; }
    out('still waiting; run the same command again to keep your place'); return 4;
  }
  if (sub === 'start') {
    const r = deployStart(cwd, target, { change: str('change'), live: str('live'), first: !!a.first, rollback: str('rollback'), takeOver: str('take-over'), token: str('token') });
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
  if (sub && sub !== 'status') { out('usage: deploy wait <host> --change <id> | start <host> | done <host> <token> | abort <host> <token> | status'); return 2; }
  const state = deployState(cwd);
  if (a.json) { out(JSON.stringify(state.map(({ lock, ...s }) => ({ ...s, lock: lock && { ...lock, token: undefined } })), null, 2)); return 0; }
  if (!state.length) out('no deploy recorded in this repository');
  const ref = mainRef(cwd, str('main'));
  for (const s of state) {
    out(`${s.target}  ${s.live ? `live ${short(s.live.sha)}${s.live.change ? ` (${s.live.change})` : ''} since ${s.live.at}${ref && !s.live.rollback && commitOf(cwd, s.live.sha) && !contains(cwd, s.live.sha, ref) ? `  NOT ON ${ref}` : ''}` : 'live version not recorded'}`);
    if (s.lock) out(`  ${s.lock.sha ? `DEPLOYING ${s.lock.change ?? s.lock.branch} (${short(s.lock.sha)})` : `PREPARING ${s.lock.change}`} from ${s.lock.tree} since ${s.lock.since}`);
    s.queue.forEach((t, i) => out(`  ${i + 1}. ${t.change} waits since ${t.since}${t.quiet ? ' (no sign of its session; passed over)' : ''}`));
  }
  return 0;
}
