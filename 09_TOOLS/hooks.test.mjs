// Tests for the Kit's Claude Code hooks and their installation: node --test 09_TOOLS/hooks.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { preBash, preEdit, stop, validationErrors, sessionStart, rootsTouched, sessionTouches, noChangeWarning } from './hooks/aipdk-hook.mjs';
import { pluginHooks, expectedLayer, PLUGIN, MARKETPLACE } from './build.mjs';
import { initRoot, newChange, addInbox, readInbox } from './aipdk.mjs';
import { mergeHooks, installAgents, install, uninstallClaude, main as installMain } from './install.mjs';

const bash = (command) => preBash({ tool_input: { command } });

test('pre-bash: production D1 asks the owner; skipped hooks and force-push are denied; normal work passes', () => {
  assert.equal(bash('npx wrangler d1 execute trip-planner --remote --command "select 1"').hookSpecificOutput.permissionDecision, 'ask');
  assert.equal(bash('pnpm exec wrangler d1 migrations apply ma-planner --remote').hookSpecificOutput.permissionDecision, 'ask');
  assert.equal(bash('wrangler d1 execute trip-planner --local --command "select 1"'), null);
  assert.equal(bash('git commit --no-verify -m x').hookSpecificOutput.permissionDecision, 'deny');
  assert.equal(bash('git -c core.hooksPath= commit -m x').hookSpecificOutput.permissionDecision, 'deny');
  assert.equal(bash('git push --force origin main').hookSpecificOutput.permissionDecision, 'deny');
  assert.equal(bash('git push -f').hookSpecificOutput.permissionDecision, 'deny');
  assert.equal(bash('git push origin main && pnpm -C Prj-trip run deploy'), null);
  assert.equal(bash('pnpm check'), null);
});

test('pre-bash: the same rules hold for commands run through context-mode sandbox tools', () => {
  const decision = (tool_input) => preBash({ tool_input })?.hookSpecificOutput.permissionDecision ?? null;
  assert.equal(decision({ language: 'shell', code: 'git push --force origin main' }), 'deny');
  assert.equal(decision({ language: 'shell', code: 'npx wrangler d1 execute x --remote --command "select 1"' }), 'ask');
  assert.equal(decision({ path: 'log.txt', language: 'shell', code: 'git commit --no-verify -m x' }), 'deny');
  assert.equal(decision({ commands: [{ label: 'ok', command: 'pnpm check' }, { label: 'push', command: 'git push -f' }], queries: ['x'] }), 'deny');
  assert.equal(decision({ commands: [{ label: 'd1', command: 'wrangler d1 migrations apply db --remote' }, { label: 'push', command: 'git push --force' }] }), 'deny');
  assert.equal(decision({ commands: ['wrangler d1 execute db --remote'] }), 'ask');
  assert.equal(decision({ language: 'javascript', code: 'console.log(1)' }), null);
  assert.equal(decision({ commands: [{ label: 'ok', command: 'pnpm check' }] }), null);
  const matcher = new RegExp(`^(?:${JSON.parse(fs.readFileSync(new URL('../04_TEMPLATES/claude-hooks.json', import.meta.url), 'utf8')).hooks.PreToolUse[0].matcher})$`);
  for (const t of ['Bash', 'mcp__plugin_context-mode_context-mode__ctx_execute', 'mcp__context-mode__ctx_execute_file', 'mcp__plugin_context-mode_context-mode__ctx_batch_execute']) assert.ok(matcher.test(t), t);
  for (const t of ['mcp__plugin_context-mode_context-mode__ctx_search', 'Read', 'mcp__other__execute']) assert.ok(!matcher.test(t), t);
});

test('pre-edit: INBOX.md only through the CLI', () => {
  assert.equal(preEdit({ tool_input: { file_path: 'C:/Prj/Prj-Ma-wt/INBOX.md' } }).hookSpecificOutput.permissionDecision, 'deny');
  assert.equal(preEdit({ tool_input: { file_path: 'C:/x/README.md' } }), null);
});

test('stop: blocks once when a changed delivery root fails validate, never twice in a row', () => {
  const root = initRoot(path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'aipdk-hk-')), 'delivery'));
  newChange(root, 'bad-one', { noSpecImpact: true, risk: 'low' });
  const sp = path.join(root, 'changes', 'bad-one', 'STATUS.md');
  fs.writeFileSync(sp, fs.readFileSync(sp, 'utf8').replace(/^- Stage:.*$/m, '- Stage: planned'));
  assert.ok(validationErrors([root]).length > 0);
  const r = stop({ stop_hook_active: false }, { roots: [root] });
  assert.equal(r.decision, 'block');
  assert.match(r.reason, /bad-one/);
  assert.equal(stop({ stop_hook_active: true }, { roots: [root] }), null);
  assert.equal(stop({}, { roots: [] }), null);
});

test('hook script runs end to end on stdin and never fails the session on bad input', () => {
  const script = path.join(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), 'hooks', 'aipdk-hook.mjs');
  const run = (mode, input) => execFileSync(process.execPath, [script, mode], { input, encoding: 'utf8' });
  assert.match(run('pre-bash', JSON.stringify({ tool_input: { command: 'wrangler d1 execute x --remote' } })), /"permissionDecision":"ask"/);
  assert.equal(run('pre-bash', 'not json'), '');
  assert.equal(run('unknown', '{}'), '');
});

test('inbox add puts the request under New', () => {
  const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'aipdk-ib-')), 'INBOX.md');
  fs.writeFileSync(f, '# Inbox\n<!-- guide -->\n\n## New\n- [bug] a: old\n\n## Taken\n\n## Done\n');
  addInbox(f, '[change] shared: update the kit');
  const it = readInbox(f);
  assert.equal(it.New.length, 2);
  assert.equal(it.New[0].raw, '- [change] shared: update the kit');
  assert.throws(() => addInbox(f, '  '), /needs the request text/);
});

test('install: worker agent copied; hooks merged once, other settings kept', () => {
  const target = fs.mkdtempSync(path.join(os.tmpdir(), 'aipdk-inst-'));
  fs.mkdirSync(path.join(target, '.claude'));
  fs.writeFileSync(path.join(target, '.claude', 'settings.json'), JSON.stringify({ permissions: { allow: ['Bash(pnpm check)'] }, hooks: { Stop: [{ hooks: [{ type: 'command', command: 'echo mine' }] }] } }));
  assert.deepEqual(installAgents(target), ['aipdk-worker.md']);
  assert.match(fs.readFileSync(path.join(target, '.claude', 'agents', 'aipdk-worker.md'), 'utf8'), /^---\nname: aipdk-worker/);
  assert.deepEqual(installAgents(target), [], 'kept without --force');
  assert.equal(mergeHooks(target).added, 3);
  assert.equal(mergeHooks(target).added, 0, 'idempotent');
  const s = JSON.parse(fs.readFileSync(path.join(target, '.claude', 'settings.json'), 'utf8'));
  assert.deepEqual(s.permissions.allow, ['Bash(pnpm check)']);
  assert.equal(s.hooks.Stop.length, 2);
  assert.equal(s.hooks.PreToolUse.length, 2);
});

test('plugin: hooks use the plugin root; session start tells where the runtime and CLI are; marketplace points at the layer', () => {
  const h = pluginHooks().hooks;
  const cmds = Object.values(h).flat().flatMap((g) => g.hooks.map((x) => x.command));
  assert.ok(cmds.length === 4 && cmds.every((c) => c.includes('${CLAUDE_PLUGIN_ROOT}/runtime/09_TOOLS/hooks/aipdk-hook.mjs')));
  assert.ok(!cmds.some((c) => c.includes('CLAUDE_PROJECT_DIR')));
  assert.equal(h.SessionStart[0].hooks[0].command.endsWith(' session-start'), true);
  const fakeHook = path.join(os.tmpdir(), 'plug', 'runtime', '09_TOOLS', 'hooks', 'aipdk-hook.mjs');
  const ctx = sessionStart({}, { hookFile: fakeHook }).hookSpecificOutput;
  assert.equal(ctx.hookEventName, 'SessionStart');
  assert.ok(ctx.additionalContext.includes(`node "${path.join(os.tmpdir(), 'plug', 'runtime', '09_TOOLS', 'aipdk.mjs')}"`));
  assert.match(ctx.additionalContext, /\/aipdk:deliver/);
  const layer = expectedLayer();
  const manifest = JSON.parse(layer['.claude-plugin/plugin.json']);
  const market = JSON.parse(layer['../../.claude-plugin/marketplace.json']);
  assert.equal(manifest.name, PLUGIN);
  assert.equal(market.name, MARKETPLACE);
  assert.deepEqual([market.plugins[0].name, market.plugins[0].source, market.plugins[0].version], [PLUGIN, './08_ADAPTERS/CLAUDE_CODE_LAYER', manifest.version]);
  assert.ok(layer['hooks/hooks.json'] && layer['agents/aipdk-worker.md']);
});

test('install agents mode copies only the worker agent', () => {
  const target = fs.mkdtempSync(path.join(os.tmpdir(), 'aipdk-ag-'));
  const log = console.log; console.log = () => {};
  try { assert.equal(installMain(['agents', target]), 0); } finally { console.log = log; }
  assert.deepEqual(fs.readdirSync(path.join(target, '.claude', 'agents')), ['aipdk-worker.md']);
  assert.equal(fs.existsSync(path.join(target, '.claude', 'skills')), false);
});

test('uninstall-claude removes only the Kit copy: its skills, runtime, agent and hook entries', () => {
  const target = fs.mkdtempSync(path.join(os.tmpdir(), 'aipdk-un-'));
  fs.mkdirSync(path.join(target, '.claude', 'skills', 'my-own-skill'), { recursive: true });
  fs.writeFileSync(path.join(target, '.claude', 'settings.json'), JSON.stringify({ permissions: { allow: ['Bash(pnpm check)'] }, hooks: { Stop: [{ hooks: [{ type: 'command', command: 'echo mine' }] }] } }));
  const r0 = install({ target, skillsDir: path.join(target, '.claude', 'skills'), runtimeDir: path.join(target, '.claude', 'aipdk'), runtime: 'claude' });
  installAgents(target);
  mergeHooks(target);
  const r = uninstallClaude(target);
  assert.equal(r.skills, r0.count);
  assert.equal(r.agents, 1);
  assert.equal(r.hooks, 3);
  assert.deepEqual(fs.readdirSync(path.join(target, '.claude', 'skills')), ['my-own-skill']);
  assert.equal(fs.existsSync(path.join(target, '.claude', 'aipdk')), false);
  const s = JSON.parse(fs.readFileSync(path.join(target, '.claude', 'settings.json'), 'utf8'));
  assert.deepEqual(s.permissions.allow, ['Bash(pnpm check)']);
  assert.deepEqual(s.hooks, { Stop: [{ hooks: [{ type: 'command', command: 'echo mine' }] }] });
  assert.throws(() => uninstallClaude(target), /no AIPDK copy installed/);
});

test('stop: only roots this session changed itself; a watching session is not blocked by a worker in progress', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'aipdk-touch-'));
  const root = path.join(dir, 'trip', 'Prj-trip', 'delivery');
  const other = path.join(dir, 'planner', 'Prj-planner', 'delivery');
  const tx = path.join(dir, 't.jsonl');
  const row = (name, input) => JSON.stringify({ type: 'assistant', message: { content: [{ type: 'tool_use', name, input }] } });
  fs.writeFileSync(tx, [row('Bash', { command: 'git status' }), row('Read', { file_path: path.join(root, 'x.md') })].join('\n'));
  assert.deepEqual(rootsTouched([root, other], sessionTouches(tx)), [], 'reading is not changing');
  fs.appendFileSync(tx, '\n' + row('Edit', { file_path: path.join(root, 'changes', 'a', 'proposal.md') }));
  assert.deepEqual(rootsTouched([root, other], sessionTouches(tx)), [root]);
  assert.deepEqual(rootsTouched([root], null), [root], 'no transcript: strict');
  assert.equal(sessionTouches(path.join(dir, 'missing.jsonl')), null);
});

test('inbox add: a request with description lines keeps the file line endings and reads back as one item', () => {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'aipdk-inbox-')), 'INBOX.md');
  fs.writeFileSync(file, '# Inbox\r\n\r\n## New\r\n- [bug] trip: old\r\n\r\n## Taken\r\n\r\n## Done\r\n');
  addInbox(file, '[change] planner: title (voice)\n  details\n  transcript');
  const text = fs.readFileSync(file, 'utf8');
  assert.ok(!/[^\r]\n/.test(text), 'every line ends with CRLF');
  const items = readInbox(file).New;
  assert.equal(items.length, 2);
  assert.equal(items[0].raw.split('\n').length, 3);
});

test('code without an open change: warned once per session and commit, never blocked; scripts are seen by git status', () => {
  const repo = fs.mkdtempSync(path.join(os.tmpdir(), 'aipdk-nc-'));
  const stateDir = fs.mkdtempSync(path.join(os.tmpdir(), 'aipdk-nc-state-'));
  const g = (...a) => execFileSync('git', ['-C', repo, '-c', 'user.name=t', '-c', 'user.email=t@t', ...a], { stdio: 'pipe' });
  g('init', '-q');
  const app = path.join(repo, 'برنامه');
  const root = initRoot(path.join(app, 'delivery'));
  fs.mkdirSync(path.join(app, 'src'));
  fs.writeFileSync(path.join(app, 'src', 'a.ts'), '1');
  g('add', '-A'); g('commit', '-qm', 'x');
  const edit = (file, session_id) => noChangeWarning({ session_id, cwd: app, tool_input: { file_path: path.join(app, file) } }, { stateDir });
  const cmd = (session_id) => noChangeWarning({ session_id, cwd: app, tool_input: { command: 'pnpm test' } }, { stateDir });
  assert.equal(edit('README.md', 's1'), null);
  assert.equal(edit('delivery/LESSONS.md', 's1'), null);
  assert.equal(cmd('s1'), null, 'clean tree');
  const w = edit('src/a.ts', 's1').hookSpecificOutput;
  assert.match(w.additionalContext, /src\/a\.ts.*no open change/);
  assert.equal(w.permissionDecision, undefined, 'a warning, not a decision');
  assert.equal(edit('src/a.ts', 's1'), null, 'once');
  fs.writeFileSync(path.join(app, 'src', 'a.ts'), '2');
  assert.match(cmd('s2').hookSpecificOutput.additionalContext, /src\/a\.ts/, 'edited by a script, in a folder with a Persian name');
  g('commit', '-qam', 'y');
  assert.ok(edit('src/a.ts', 's1'), 'new commit: warned again');
  newChange(root, 'do-it', { risk: 'low' });
  const stage = (id, s) => { const f = path.join(root, 'changes', id, 'STATUS.md'); fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace(/^- Stage:.*$/m, `- Stage: ${s}`)); };
  assert.match(edit('src/a.ts', 's3').hookSpecificOutput.additionalContext, /"do-it" is still at "proposed".*owner's approval/);
  assert.equal(edit('src/a.ts', 's3'), null, 'once');
  fs.writeFileSync(path.join(app, 'src', 'a.ts'), '3');
  stage('do-it', 'approved');
  assert.match(cmd('s5').hookSpecificOutput.additionalContext, /src\/a\.ts.*"do-it" is still at "approved"/, 'seen although delivery/changes is uncommitted too');
  stage('do-it', 'implementing');
  assert.equal(edit('src/a.ts', 's6'), null, 'the change is being implemented');
  newChange(root, 'next-one', { risk: 'low' });
  assert.equal(edit('src/a.ts', 's6'), null, 'another change is being implemented');
  g('switch', '-qc', 'change/next-one');
  assert.match(edit('src/a.ts', 's6').hookSpecificOutput.additionalContext, /"next-one" is still at/, 'the branch names the change');
  assert.equal(noChangeWarning({ session_id: 's4', cwd: os.tmpdir(), tool_input: { command: 'ls' } }, { stateDir }), null, 'no delivery root');
});
