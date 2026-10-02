// Tests for the installer: run with `node --test 09_TOOLS/install.test.mjs`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { install } from './install.mjs';

const tree = (dir) => {
  const out = {};
  const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else out[path.relative(dir, p)] = fs.readFileSync(p, 'utf8'); } };
  walk(dir);
  return out;
};
const project = () => {
  const target = fs.mkdtempSync(path.join(os.tmpdir(), 'aipdk-inst-'));
  fs.mkdirSync(path.join(target, '.claude'), { recursive: true });
  fs.writeFileSync(path.join(target, '.claude', 'launch.json'), '{"keep":true}\n');
  const opts = { target, skillsDir: path.join(target, '.claude', 'skills'), runtimeDir: path.join(target, '.claude', 'aipdk'), runtime: 'claude' };
  return { target, opts };
};

test('install, then --force refresh, leaves non-kit files alone', () => {
  const { target, opts } = project();
  const r = install(opts);
  assert.equal(fs.readdirSync(opts.skillsDir).length, r.count);
  assert.throws(() => install(opts), /re-run with --force/);
  install({ ...opts, force: true });
  assert.equal(fs.readFileSync(path.join(target, '.claude', 'launch.json'), 'utf8'), '{"keep":true}\n');
  assert.deepEqual(fs.readdirSync(path.join(target, '.claude')).sort(), ['aipdk', 'launch.json', 'skills']);
});

test('a locked folder during --force leaves the previous install exactly as it was', () => {
  const { target, opts } = project();
  install(opts);
  fs.writeFileSync(path.join(opts.runtimeDir, 'VERSION'), 'previous\n');
  const before = tree(path.join(target, '.claude'));
  const real = fs.renameSync;
  // fail while moving the old install aside (20), moving the runtime aside (26), placing skills (40), placing the runtime (52)
  for (const failAt of [20, 26, 40, 52]) {
    let calls = 0;
    fs.renameSync = (a, b) => { if (++calls === failAt) { const e = new Error('locked'); e.code = 'ENOTEMPTY'; throw e; } return real(a, b); };
    try {
      assert.throws(() => install({ ...opts, force: true }), /nothing was changed/);
    } finally { fs.renameSync = real; }
    assert.deepEqual(tree(path.join(target, '.claude')), before, `failure at rename ${failAt}`);
  }
});

test('a transient EPERM is retried', () => {
  const { opts } = project();
  install(opts);
  const real = fs.renameSync;
  let failed = 0;
  fs.renameSync = (a, b) => { if (failed < 2 && b.endsWith(`${path.sep}aipdk`)) { failed++; const e = new Error('busy'); e.code = 'EPERM'; throw e; } return real(a, b); };
  try { install({ ...opts, force: true }); } finally { fs.renameSync = real; }
  assert.equal(failed, 2);
  assert.notEqual(fs.readFileSync(path.join(opts.runtimeDir, 'VERSION'), 'utf8'), 'previous\n');
});
