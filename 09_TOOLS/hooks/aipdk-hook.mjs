#!/usr/bin/env node
// Claude Code hooks for the Kit's non-negotiable rules (05_RULES/SPEC-CHANGE-CONTRACT.md §15).
// Reads the hook event as JSON on stdin; prints a JSON decision on stdout (or nothing to allow).
//   node aipdk-hook.mjs pre-bash   PreToolUse on Bash and context-mode ctx_execute/ctx_execute_file/ctx_batch_execute: production D1 needs the owner; no skipped git hooks; no force-push
//   node aipdk-hook.mjs pre-edit   PreToolUse on Edit/Write/MultiEdit: INBOX.md only through `aipdk inbox`
//   node aipdk-hook.mjs stop       Stop: no finishing a turn while a delivery root this session changed fails `aipdk validate`
//   node aipdk-hook.mjs session-start   SessionStart (plugin): tell the agent where the Kit runtime and CLI are
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { findRoot, findWorkspace, boardWorkspace, validateSpecs, validateChange, activeChanges } from '../aipdk.mjs';

const ask = (reason) => ({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'ask', permissionDecisionReason: reason } });
const deny = (reason) => ({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: reason } });

/**
 * The command text a tool call will run: Bash `command`, or the code of a sandbox tool that runs it outside Bash
 * (context-mode `ctx_execute` / `ctx_execute_file` `code`, `ctx_batch_execute` `commands[].command`).
 */
export function commandsOf(input) {
  const ti = input?.tool_input ?? {};
  const out = [ti.command, ti.code];
  if (Array.isArray(ti.commands)) for (const c of ti.commands) out.push(typeof c === 'string' ? c : c?.command);
  return out.filter((c) => c != null && c !== '').map(String);
}

function checkCommand(cmd) {
  if (/\bd1\b[^\n|;&]*--remote\b/.test(cmd) || /--remote\b[^\n|;&]*\bd1\b/.test(cmd))
    return ask('Production D1 (--remote): the project rules require the owner\'s explicit approval for this exact command. Show the owner what will run and take a restore point first.');
  if (/\bgit\b[^\n|;&]*\s--no-verify\b/.test(cmd) || /\bgit\b[^\n|;&]*\scommit\b[^\n|;&]*\s-n\b/.test(cmd) || /core\.hooksPath=/.test(cmd))
    return deny('Skipping git hooks is not allowed. Fix what the hook reports instead.');
  if (/\bgit\b[^\n|;&]*\spush\b[^\n|;&]*(\s--force\b|\s-f\b|\s--force-with-lease\b)/.test(cmd))
    return deny('Force-push is not allowed. Pull, merge and push normally, or ask the owner.');
  return null;
}

/** Commands the project rules never allow silently, whichever tool runs them; a deny anywhere beats an ask. */
export function preBash(input) {
  const results = commandsOf(input).map(checkCommand).filter(Boolean);
  return results.find((r) => r.hookSpecificOutput.permissionDecision === 'deny') ?? results[0] ?? null;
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

/** Plugin mode: the runtime folder is two levels above this file (runtime/09_TOOLS/hooks/). */
export function sessionStart(input, { hookFile = fileURLToPath(import.meta.url) } = {}) {
  const runtime = path.resolve(path.dirname(hookFile), '..', '..');
  const cli = path.join(runtime, '09_TOOLS', 'aipdk.mjs');
  const local = input?.cwd && fs.existsSync(path.join(input.cwd, '.claude', 'aipdk', 'VERSION'));
  let version = '';
  try { version = fs.readFileSync(path.join(runtime, 'VERSION'), 'utf8').trim(); } catch { /* unknown */ }
  const lines = [
    `AIPDK v${version} is installed as a plugin. Its runtime folder is ${runtime}: kit-relative paths (00_CORE/, 03_WORKFLOWS/, 04_TEMPLATES/, 05_RULES/, 09_TOOLS/) resolve there.`,
    `The spec/change CLI is: node "${cli}"`,
    'Skills are invoked as /aipdk:<name> (for example /aipdk:deliver, /aipdk:coordinate); the worker agent is aipdk:aipdk-worker.',
  ];
  if (local) lines.push('This project also has a copied install in .claude/aipdk; the plugin is the current one, the copy may be older.');
  return { hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: lines.join('\n') } };
}

/**
 * Files this session wrote, from its transcript: Edit/Write/MultiEdit/NotebookEdit paths, plus Bash commands
 * (kept as text, matched against root paths). null when the transcript cannot be read.
 */
export function sessionTouches(transcriptPath) {
  let text;
  try { text = fs.readFileSync(transcriptPath, 'utf8'); } catch { return null; }
  const files = [];
  const commands = [];
  for (const line of text.split('\n')) {
    if (!line.includes('"tool_use"')) continue;
    let r; try { r = JSON.parse(line); } catch { continue; }
    for (const x of Array.isArray(r.message?.content) ? r.message.content : []) {
      if (x.type !== 'tool_use') continue;
      if (['Edit', 'Write', 'MultiEdit', 'NotebookEdit'].includes(x.name)) files.push(String(x.input?.file_path ?? x.input?.notebook_path ?? ''));
      else if (x.name === 'Bash' || x.name === 'PowerShell') commands.push(String(x.input?.command ?? ''));
    }
  }
  return { files, commands };
}

const norm = (p) => path.resolve(p).replace(/\\/g, '/').toLowerCase();
/** Keep the roots this session changed itself; a session that only watched (a monitor, a coordinator whose workers edit) is not blocked. */
export function rootsTouched(roots, touches) {
  if (!touches) return roots; // no transcript: be strict
  const files = touches.files.filter(Boolean).map(norm);
  const cmds = touches.commands.join('\n').replace(/\\/g, '/').toLowerCase();
  return roots.filter((root) => {
    const r = norm(root);
    const tree = norm(path.dirname(root));
    return files.some((f) => f.startsWith(r + '/')) || cmds.includes(r) || (cmds.includes(tree) && /aipdk|delivery\//.test(cmds));
  });
}

export function stop(input, { roots } = {}) {
  if (input?.stop_hook_active) return null; // already blocked once this turn: let it finish
  const candidates = roots ?? rootsTouched(changedRoots(input?.cwd ?? process.cwd()), input?.transcript_path ? sessionTouches(input.transcript_path) : null);
  const errors = validationErrors(candidates);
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
    try { res = mode === 'pre-bash' ? preBash(input) : mode === 'pre-edit' ? preEdit(input) : mode === 'stop' ? stop(input) : mode === 'session-start' ? sessionStart(input) : null; }
    catch { res = null; } // a hook must never break the session
    if (res) process.stdout.write(JSON.stringify(res));
  });
}
