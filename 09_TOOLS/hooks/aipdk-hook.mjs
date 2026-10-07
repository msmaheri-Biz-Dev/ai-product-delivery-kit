#!/usr/bin/env node
// Claude Code hooks for the Kit's non-negotiable rules (05_RULES/SPEC-CHANGE-CONTRACT.md §15).
// Reads the hook event as JSON on stdin; prints a JSON decision on stdout (or nothing to allow).
//   node aipdk-hook.mjs pre-bash   PreToolUse on Bash: production D1 needs the owner; no skipped git hooks; no force-push
//   node aipdk-hook.mjs pre-edit   PreToolUse on Edit/Write/MultiEdit: INBOX.md only through `aipdk inbox`
//   node aipdk-hook.mjs stop       Stop: no finishing a turn while a changed delivery root fails `aipdk validate`
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { findRoot, findWorkspace, boardWorkspace, validateSpecs, validateChange, activeChanges } from '../aipdk.mjs';

const ask = (reason) => ({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'ask', permissionDecisionReason: reason } });
const deny = (reason) => ({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: reason } });

/** Bash commands the project rules never allow silently. */
export function preBash(input) {
  const cmd = String(input?.tool_input?.command ?? '');
  if (/\bd1\b[^\n|;&]*--remote\b/.test(cmd) || /--remote\b[^\n|;&]*\bd1\b/.test(cmd))
    return ask('Production D1 (--remote): the project rules require the owner\'s explicit approval for this exact command. Show the owner what will run and take a restore point first.');
  if (/\bgit\b[^\n|;&]*\s--no-verify\b/.test(cmd) || /\bgit\b[^\n|;&]*\scommit\b[^\n|;&]*\s-n\b/.test(cmd) || /core\.hooksPath=/.test(cmd))
    return deny('Skipping git hooks is not allowed. Fix what the hook reports instead.');
  if (/\bgit\b[^\n|;&]*\spush\b[^\n|;&]*(\s--force\b|\s-f\b|\s--force-with-lease\b)/.test(cmd))
    return deny('Force-push is not allowed. Pull, merge and push normally, or ask the owner.');
  return null;
}

/** The owner's inbox is changed only through `aipdk inbox add|take|done`. */
export function preEdit(input) {
  const p = String(input?.tool_input?.file_path ?? input?.tool_input?.path ?? '');
  if (path.basename(p).toLowerCase() === 'inbox.md')
    return deny('INBOX.md is changed only through the CLI: `aipdk inbox add "<request>"`, `aipdk inbox take <n> --change <member>/<id>`, `aipdk inbox done <member>/<id>`.');
  return null;
}

const git = (cwd, args) => { try { return execFileSync('git', ['-C', cwd, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); } catch { return null; } };

/** Delivery roots under cwd (a workspace's members, or the nearest root) that have uncommitted changes. */
export function changedRoots(cwd) {
  const roots = [];
  const ws = findWorkspace(cwd);
  if (ws) for (const m of boardWorkspace(ws, { gitInfo: false }).members) { if (m.root && fs.existsSync(m.root)) roots.push({ root: m.root, tree: m.worktree }); }
  else { const r = findRoot(cwd); if (r) roots.push({ root: r, tree: path.dirname(r) }); }
  return roots.filter(({ root, tree }) => {
    const out = git(tree, ['status', '--porcelain', '--', path.relative(tree, root) || '.']);
    return out == null ? false : out.trim().length > 0;
  }).map((r) => r.root);
}

/** Errors (not warnings) of `aipdk validate --all` for the given roots. */
export function validationErrors(roots) {
  const errors = [];
  for (const root of roots) {
    errors.push(...validateSpecs(root).errors.map((e) => `${root}: ${e}`));
    for (const id of activeChanges(root)) errors.push(...validateChange(root, id).errors.map((e) => `${root}: ${e}`));
  }
  return errors;
}

export function stop(input, { roots } = {}) {
  if (input?.stop_hook_active) return null; // already blocked once this turn: let it finish
  const errors = validationErrors(roots ?? changedRoots(input?.cwd ?? process.cwd()));
  if (!errors.length) return null;
  return { decision: 'block', reason: `aipdk validate fails on a delivery root you changed. Fix these, or tell the owner why they stay, before finishing:\n- ${errors.slice(0, 12).join('\n- ')}${errors.length > 12 ? `\n- … ${errors.length - 12} more` : ''}` };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  let raw = '';
  process.stdin.on('data', (d) => { raw += d; }).on('end', () => {
    let input = {};
    try { input = JSON.parse(raw || '{}'); } catch { /* malformed input: allow */ }
    const mode = process.argv[2];
    let res = null;
    try { res = mode === 'pre-bash' ? preBash(input) : mode === 'pre-edit' ? preEdit(input) : mode === 'stop' ? stop(input) : null; }
    catch { res = null; } // a hook must never break the session
    if (res) process.stdout.write(JSON.stringify(res));
  });
}
