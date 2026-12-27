// Tests for deploy.mjs and its hook: node --test 09_TOOLS/deploy.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { deployStart, deployDone, deployAbort, deployState, targetName, takeTurn, deployWait } from './deploy.mjs';
import { main } from './aipdk.mjs';
import { preBash, isDeploy } from './hooks/aipdk-hook.mjs';

const HOST = 'seminar.example.com';
const CLI = fileURLToPath(new URL('./aipdk.mjs', import.meta.url));

/** A repository on master with two linked worktrees, a and b, each on its own change branch. */
function repo() {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'aipdk-dep-'));
  const dir = path.join(base, 'main');
  fs.mkdirSync(path.join(dir, 'delivery', 'changes'), { recursive: true });
  const g = (cwd, ...x) => execFileSync('git', ['-C', cwd, '-c', 'user.name=t', '-c', 'user.email=t@example.com', ...x], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  const commit = (cwd, name) => { fs.writeFileSync(path.join(cwd, `${name}.txt`), name); g(cwd, 'add', '-A'); g(cwd, 'commit', '-qm', name); return g(cwd, 'rev-parse', 'HEAD'); };
  g(dir, 'init', '-q', '-b', 'master');
  fs.writeFileSync(path.join(dir, 'delivery', 'changes', '.gitkeep'), '');
  const v210 = commit(dir, 'v2.1.0');
  const a = path.join(base, 'a');
  const b = path.join(base, 'b');
  g(dir, 'worktree', 'add', '-q', '-b', 'change/telegram', a);
  g(dir, 'worktree', 'add', '-q', '-b', 'change/desktop', b);
  return { dir, a, b, g, commit, v210 };
}

test('the field case: a release that lacks the live version is refused until it is merged', () => {
  const { dir, a, b, g, commit, v210 } = repo();
  const v211 = commit(a, 'v2.1.1');
  const s = deployStart(a, HOST, { change: 'telegram', live: v210 });
  assert.equal(s.ok, true);
  const d = deployDone(a, HOST, s.lock.token);
  assert.deepEqual([d.sha, d.main, d.onMain], [v211, 'master', false], 'live but not merged');

  commit(b, 'v2.2.0');
  const refused = deployStart(b, HOST, { change: 'desktop' });
  assert.equal(refused.ok, false);
  assert.match(refused.reason, /telegram/);
  assert.match(refused.reason, /v2\.1\.1/, 'names what would be lost');
  assert.equal(deployState(b)[0].lock, null, 'a refusal leaves no lock');

  g(b, 'merge', '-q', '--no-edit', v211);
  const ok = deployStart(b, HOST, { change: 'desktop' });
  assert.equal(ok.ok, true);
  g(dir, 'merge', '-q', 'change/desktop');
  assert.equal(deployDone(b, HOST, ok.lock.token).onMain, true);
  assert.equal(deployState(dir)[0].live.history.at(-1).sha, v211);
});

test('a live merge commit that adds nothing is included; one that brings other work is not', () => {
  const { dir, a, b, g, commit } = repo();
  const work = commit(b, 'desktop');
  g(dir, 'merge', '-q', '--no-ff', '--no-edit', 'change/desktop');
  g(a, 'merge', '-q', work);
  commit(a, 'receipt');
  const s = deployStart(a, HOST, { live: 'master' });
  assert.equal(s.ok, true);
  deployAbort(a, HOST, s.lock.token);
  commit(dir, 'on-main');
  commit(b, 'more');
  g(dir, 'merge', '-q', '--no-edit', 'change/desktop');
  g(a, 'merge', '-q', '--no-edit', 'change/desktop');
  assert.equal(deployStart(a, HOST, { live: 'master' }).ok, false, 'on-main would be lost');
});

test('one deploy at a time across worktrees; only the holder ends it; take-over needs a reason', () => {
  const { a, b, commit, v210 } = repo();
  commit(a, 'one');
  const s = deployStart(a, HOST, { live: v210 });
  const other = deployStart(b, `https://${HOST.toUpperCase()}/`, { live: v210 });
  assert.equal(other.ok, false);
  assert.match(other.reason, /another deploy/);
  assert.ok(!other.reason.includes(s.lock.token), 'the token is not handed to the other session');
  assert.equal(deployStart(b, 'other.example.com', { first: true }).ok, true, 'another site is independent');
  assert.throws(() => deployDone(b, HOST, 'wrong'), /does not hold/);
  const t = deployStart(b, HOST, { live: v210, takeOver: 'session closed' });
  assert.equal(t.ok, true);
  assert.throws(() => deployDone(a, HOST, s.lock.token), /took over/);
  deployAbort(b, HOST, t.lock.token);
  assert.equal(deployState(a).find((x) => x.target === HOST), undefined, 'abort records nothing');
});

test('two processes that start together: exactly one wins', async () => {
  const { a, b, v210 } = repo();
  const run = (cwd) => new Promise((res) => spawn(process.execPath, [CLI, 'deploy', 'start', HOST, '--live', v210], { cwd, stdio: 'ignore' }).on('exit', res));
  const codes = await Promise.all([run(a), run(b), run(a), run(b)]);
  assert.deepEqual(codes.sort(), [0, 3, 3, 3]);
});

test('unknown live version, foreign commit, uncommitted files and rollback', () => {
  const { a, commit, v210 } = repo();
  assert.match(deployStart(a, HOST).reason, /not recorded/);
  assert.match(deployStart(a, HOST, { live: 'deadbeef' }).reason, /not in this clone/);
  fs.writeFileSync(path.join(a, 'v2.1.0.txt'), 'edited');
  assert.match(deployStart(a, HOST, { first: true }).reason, /uncommitted/);
  fs.writeFileSync(path.join(a, 'v2.1.0.txt'), 'v2.1.0');
  fs.writeFileSync(path.join(a, 'note.tmp'), 'x');
  const s = deployStart(a, HOST, { first: true });
  assert.equal(s.ok, true);
  assert.equal(s.warnings.length, 1, 'untracked files only warn');
  deployAbort(a, HOST, s.lock.token);
  const newer = commit(a, 'newer');
  execFileSync('git', ['-C', a, 'checkout', '-q', '--detach', v210]);
  assert.equal(deployStart(a, HOST, { live: newer }).ok, false);
  const back = deployStart(a, HOST, { live: newer, rollback: 'go back' });
  assert.equal(back.ok, true);
  assert.equal(deployDone(a, HOST, back.lock.token).rollback, true);
  assert.equal(deployState(a)[0].live.rollback, 'go back');
});

test('CLI: exit codes, MERGE NOW, status without the token', () => {
  const { a, commit } = repo();
  commit(a, 'x');
  const out = [];
  const run = (...argv) => { out.length = 0; return main(argv, a, (l) => out.push(l)); };
  assert.equal(run('deploy', 'start', HOST), 3);
  assert.equal(run('deploy', 'start', HOST, '--rollback'), 2, 'a reason is required');
  assert.equal(run('deploy', 'start', HOST, '--first', '--change', 'x'), 0);
  const token = /DEPLOY TOKEN (\w+)/.exec(out.join('\n'))[1];
  assert.equal(run('deploy', 'status'), 0);
  assert.match(out.join('\n'), /DEPLOYING x/);
  run('deploy', 'status', '--json');
  assert.ok(!out.join('').includes(token));
  assert.equal(run('deploy', 'done', HOST, token), 0);
  assert.match(out.join('\n'), /MERGE NOW/);
  run('deploy', 'status');
  assert.match(out.join('\n'), /NOT ON master/);
  for (const bad of ['', '../x', 'a b', 'x.lock']) assert.throws(() => targetName(bad));
});

test('hook: production deploys need the lock, only in a project the Kit runs', () => {
  for (const c of ['npx wrangler deploy', 'pnpm exec wrangler deploy', 'cd x && vercel --prod --yes', 'npx vercel@latest deploy --prod', 'vercel promote abc', 'pnpm -C Prj-trip run deploy', 'pnpm -C "a b" run deploy', 'CI=1 vercel deploy --target=production', 'git push && npm run deploy']) assert.ok(isDeploy(c), c);
  for (const c of ['vercel', 'vercel ls --prod', 'vercel build --prod', 'vercel --prod-x', 'vercel env ls production', 'wrangler deploy --dry-run', 'grep "wrangler deploy" docs', 'git commit -m "npm run deploy"', 'npm run deploy-docs', 'wrangler deployments list', 'vercel rollback status']) assert.ok(!isDeploy(c), c);
  const { dir, a, b } = repo();
  const decide = (command, cwd) => preBash({ tool_input: { command }, cwd })?.hookSpecificOutput.permissionDecision ?? null;
  assert.equal(decide('vercel --prod', a), 'deny');
  assert.equal(decide(`cd "${a.replace(/\\/g, '/')}" && vercel --prod`, os.tmpdir()), 'deny');
  assert.equal(decide('vercel --prod', os.tmpdir()), null, 'not a Kit project');
  assert.equal(decide(`node aipdk.mjs deploy start ${HOST} --first && vercel --prod`, a), null);
  const s = deployStart(a, HOST, { first: true });
  assert.equal(decide('vercel --prod', a), null);
  assert.equal(decide('vercel --prod', b), 'deny', 'the lock of another session is no permission');
  assert.equal(decide('vercel --prod', dir), 'deny');
  deployDone(b, HOST, s.lock.token);
  assert.equal(decide('vercel --prod', a), 'deny');
});

const MIN = 60e3;

test('queue: first come first served; the turn covers merge and tests; a refusal keeps it', () => {
  const { a, b, g, commit, v210 } = repo();
  const one = takeTurn(a, HOST, 'one');
  assert.equal(one.state, 'turn');
  assert.equal(takeTurn(a, HOST, 'one').token, one.token, 'asking again renews the same turn');
  const w = takeTurn(b, HOST, 'two');
  assert.deepEqual([w.state, w.ahead], ['wait', 0]);
  assert.match(deployStart(b, HOST, { change: 'two', live: v210 }).reason, /deploy wait/, 'nobody jumps the queue');
  assert.throws(() => deployDone(a, HOST, one.token), /deploy start was not run/);
  const sha = commit(a, 'one');
  const s = deployStart(a, HOST, { token: one.token, live: v210 });
  assert.equal(s.ok, true);
  assert.equal(takeTurn(b, HOST, 'two').state, 'wait');
  deployDone(a, HOST, one.token);
  const two = takeTurn(b, HOST, 'two');
  assert.equal(two.state, 'turn');
  assert.equal(two.live.sha, sha);
  commit(b, 'two');
  const refused = deployStart(b, HOST, { token: two.token });
  assert.match(refused.reason, /still your turn/);
  g(b, 'merge', '-q', '--no-edit', sha);
  assert.equal(deployStart(b, HOST, { token: two.token }).ok, true);
});

test('queue: a turn left unused passes on, a quiet session is passed over, a running deploy is never taken', () => {
  const { dir, a, b, v210 } = repo();
  const t0 = Date.now();
  const one = takeTurn(a, HOST, 'one', { now: t0 });
  takeTurn(b, HOST, 'two', { now: t0 + 1 });
  takeTurn(dir, HOST, 'three', { now: t0 + 2 });
  assert.equal(takeTurn(dir, HOST, 'three', { now: t0 + MIN }).state, 'wait', 'two is alive and first');
  const late = t0 + 46 * MIN;
  const three = takeTurn(dir, HOST, 'three', { now: late });
  assert.equal(three.state, 'turn', 'one ran out, two is quiet');
  assert.match(deployStart(a, HOST, { token: one.token, live: v210 }).reason, /passed on/);
  assert.equal(deployStart(dir, HOST, { token: three.token, live: v210, now: new Date(late) }).ok, true);
  assert.equal(takeTurn(b, HOST, 'two', { now: late + 59 * MIN }).state, 'wait');
  assert.equal(takeTurn(b, HOST, 'two', { now: late + 61 * MIN }).state, 'stuck', 'the owner decides');
  assert.throws(() => takeTurn(a, HOST, 'two', { now: late + 61 * MIN }), /one session per change/);
  assert.equal(deployWait(b, HOST, 'two', { minutes: 0, pollMs: 10 }).state, 'timeout');
});

test('four sessions told to release at the same moment: all ship in turn, nothing leaves the site, nobody is asked', async () => {
  const { dir, g, commit, v210 } = repo();
  const site = path.join(path.dirname(dir), 'site.json');
  fs.writeFileSync(path.join(dir, 'version'), '1');
  const base = commit(dir, 'base');
  fs.writeFileSync(site, JSON.stringify([{ sha: base, version: 1 }]));
  const s = deployStart(dir, HOST, { live: v210 });
  deployDone(dir, HOST, s.lock.token);
  const session = fileURLToPath(new URL('./deploy.session.fixture.mjs', import.meta.url));
  const names = ['w-one', 'w-two', 'w-three', 'w-four'];
  const trees = names.map((n) => { const t = path.join(path.dirname(dir), n); g(dir, 'worktree', 'add', '-q', '-b', `change/${n}`, t, base); commit(t, n); return t; });
  const codes = await Promise.all(names.map((n, i) => new Promise((res) => spawn(process.execPath, [session, CLI, HOST, n, site], { cwd: trees[i], stdio: 'inherit' }).on('exit', res))));
  assert.deepEqual(codes, [0, 0, 0, 0]);
  const ships = JSON.parse(fs.readFileSync(site, 'utf8'));
  assert.deepEqual(ships.map((x) => x.version), [1, 2, 3, 4, 5], 'every release has its own number');
  for (let i = 1; i < ships.length; i++) g(dir, 'merge-base', '--is-ancestor', ships[i - 1].sha, ships[i].sha); // throws when a release lacks the one before
  for (const n of names) assert.ok(g(dir, 'ls-tree', '--name-only', ships.at(-1).sha).includes(`${n}.txt`), n);
  assert.deepEqual(deployState(dir)[0].queue, []);
  assert.equal(deployState(dir)[0].lock, null);
});
