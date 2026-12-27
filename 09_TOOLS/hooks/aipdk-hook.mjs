#!/usr/bin/env node
// Claude Code hooks for the Kit's non-negotiable rules (05_RULES/SPEC-CHANGE-CONTRACT.md §15).
// Reads the hook event as JSON on stdin; prints a JSON decision on stdout (or nothing to allow).
//   node aipdk-hook.mjs pre-bash   PreToolUse on Bash and context-mode ctx_execute/ctx_execute_file/ctx_batch_execute: production D1 needs the owner; no skipped git hooks; no force-push; no production deploy without `aipdk deploy start`
//   node aipdk-hook.mjs pre-edit   PreToolUse on Edit/Write/MultiEdit: INBOX.md only through `aipdk inbox`
//   both pre-* modes also warn (never block) when code changes while no change is open, or before the open change is at implementing
//   node aipdk-hook.mjs stop       Stop: no finishing a turn while a delivery root this session changed fails `aipdk validate`
//   node aipdk-hook.mjs session-start   SessionStart (plugin): tell the agent where the Kit runtime and CLI are
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { findRoot, findWorkspace, boardWorkspace, validateSpecs, validateChange, activeChanges, parseStatus } from '../aipdk.mjs';
import { deployingHere } from '../deploy.mjs';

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

const ARG = String.raw`(?:"[^"]*"|'[^']*'|[^\s;&|]+)`;
const RUNNER = String.raw`(?:^|[\n;&|(])\s*(?:\w+=${ARG}?\s+)*(?:(?:npx|pnpx|bunx)\s+(?:-\S+\s+)*|(?:pnpm|npm|yarn)\s+(?:-\S+\s+${ARG}\s+)*(?:exec|dlx)\s+(?:--\s+)?)?`;
const DEPLOYS = [
  new RegExp(`${RUNNER}wrangler(?:@\\S+)?\\s+(?:pages\\s+|versions\\s+)?(?:deploy|publish)\\b(?![^\\n;&|]*--dry-run)`),
  new RegExp(`${RUNNER}vercel(?:@\\S+)?\\b(?:(?!\\s+(?:ls|list|build|env|logs?|pull|inspect|alias|domains?|dev|link|projects?|curl|open)\\b)[^\\n;&|]*\\s(?:--prod(?![\\w-])|--target[ =]production\\b)|\\s+(?:promote|rollback)\\b(?!\\s+status))`),
  new RegExp(`(?:^|[\\n;&|(])\\s*(?:pnpm|npm|yarn)\\s+(?:-\\S+\\s+${ARG}\\s+)*run\\s+deploy(?![\\w-])`),
];
/** A known production deploy command; build scripts with other names and deploys made by a git push are not seen. */
export const isDeploy = (cmd) => DEPLOYS.some((re) => re.test(cmd));

/** In a project the Kit runs, a production deploy needs the deploy lock, which also proves the live version is included. */
function checkDeploy(cmd, cwd) {
  if (!cwd || !isDeploy(cmd) || /\bdeploy\s+start\s/.test(cmd)) return null;
  const to = /^\s*cd\s+(?:"([^"]+)"|'([^']+)'|([^\s;&|]+))\s*(?:&&|;|\n)/.exec(cmd);
  let dir = to ? to[1] ?? to[2] ?? to[3] : '.';
  if (process.platform === 'win32') dir = dir.replace(/^\/([a-zA-Z])\//, '$1:/');
  dir = path.resolve(cwd, dir);
  if (!findRoot(dir) || git(dir, ['rev-parse', '--git-dir']) == null) return null;
  if (deployingHere(dir)) return null;
  return deny('No deploy is started from this worktree. Run `aipdk deploy wait <production host> --change <id>` in the background; when it says YOUR TURN, merge what is live, test, and run `aipdk deploy start`. Another session\'s turn does not count for you. After the smoke checks: `aipdk deploy done`.');
}

/** Commands the project rules never allow silently, whichever tool runs them; a deny anywhere beats an ask. */
export function preBash(input) {
  const results = commandsOf(input).flatMap((c) => [checkCommand(c), checkDeploy(c, input?.cwd)]).filter(Boolean);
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

/** Product code: everything in the app folder except the delivery root, documents and agent or git settings. */
const isCode = (rel) => !!rel && !/^(\.\.|delivery\/|docs\/|\.claude\/|\.git|\.vscode\/)/.test(rel) && !/\.(md|mdx|txt)$/i.test(rel);
const slash = (p) => p.replace(/\\/g, '/');

/** Uncommitted code files of the app around a delivery root; null when git cannot tell or a change was just archived with them. */
export function uncommittedCode(root, { archiving = true } = {}) {
  const tree = path.dirname(root);
  const out = git(tree, ['status', '--porcelain', '-z', '--', '.']);
  if (out == null) return null;
  const prefix = (git(tree, ['rev-parse', '--show-prefix']) ?? '').trim();
  const rels = out.split('\0').filter((l) => /^[ MADRCU?!]{2} /.test(l)).map((l) => l.slice(3)).map((f) => (f.startsWith(prefix) ? f.slice(prefix.length) : f));
  if (archiving && rels.some((f) => f.startsWith('delivery/changes/'))) return null; // a change is being archived or removed in the same commit
  return rels.filter(isCode);
}

/** One warning per session, branch and commit; the state is a small file in the temp folder. */
function warnedOnce(session, root, stateDir, kind = '') {
  const head = `${(git(path.dirname(root), ['rev-parse', '--abbrev-ref', 'HEAD']) ?? '').trim()}@${(git(path.dirname(root), ['rev-parse', 'HEAD']) ?? '').trim()}`;
  const file = path.join(stateDir, `aipdk-no-change-${createHash('sha1').update(`${session}|${root}|${head}${kind && `|${kind}`}`).digest('hex').slice(0, 16)}`);
  if (fs.existsSync(file)) return true;
  try { fs.writeFileSync(file, ''); } catch { /* cannot remember: warn anyway */ }
  return false;
}

const EARLY = ['proposed', 'clarified', 'approved', 'planned'];
/** The open change this code belongs to, when it is not at implementing yet: the one the branch names, else only if every open change is that early. */
function earlyChange(root, open) {
  const stageOf = (id) => { try { return parseStatus(fs.readFileSync(path.join(root, 'changes', id, 'STATUS.md'), 'utf8')).stage; } catch { return null; } };
  const branch = (git(path.dirname(root), ['rev-parse', '--abbrev-ref', 'HEAD']) ?? '').trim();
  const mine = open.filter((id) => branch === id || branch.endsWith(`/${id}`));
  const list = (mine.length ? mine : open).map((id) => ({ id, stage: stageOf(id) }));
  return list.every((c) => EARLY.includes(c.stage)) ? list[0] : null;
}

/**
 * Code changes while the app's delivery root has no open change, or before its change is at implementing: tell the agent once, and let the tool run. With an Edit or
 * Write the file decides; with a command, the uncommitted files do, so edits made by scripts are seen at the next command.
 */
export function noChangeWarning(input, { stateDir = os.tmpdir() } = {}) {
  const p = input?.tool_input?.file_path;
  const cwd = input?.cwd ?? process.cwd();
  const root = findRoot(p ? path.dirname(path.resolve(cwd, String(p))) : cwd);
  if (!root) return null;
  const open = activeChanges(root);
  const early = open.length ? earlyChange(root, open) : null;
  if (open.length && !early) return null;
  const code = p ? [slash(path.relative(path.dirname(root), path.resolve(cwd, String(p))))].filter(isCode) : uncommittedCode(root, { archiving: !early });
  if (!code?.length || warnedOnce(input?.session_id ?? '', root, stateDir, early ? `${early.id}:early` : '')) return null;
  const files = `${code.slice(0, 3).join(', ')}${code.length > 3 ? `, +${code.length - 3} more` : ''}`;
  if (early) return { hookSpecificOutput: { hookEventName: 'PreToolUse', additionalContext: `AIPDK: code is changing (${files}) but change "${early.id}" is still at "${early.stage}". Before more code: ${['proposed', 'clarified'].includes(early.stage) ? "the owner's approval, then " : ''}write tasks.md and context.md, then aipdk advance ${early.id} ${early.stage === 'planned' ? '' : 'planned, then '}implementing, which records the restore point. If code was already written, say so in the STATUS log. Code of another change or a throwaway spike: go on.` } };
  return { hookSpecificOutput: { hookEventName: 'PreToolUse', additionalContext: `AIPDK: code is changing (${files}) but ${root} has no open change. Create it now, before more code: aipdk new <id> (--light for a small one), then the proposal, acceptance criteria and gates, and the owner's approval. If the code already exists, write them from it and say so in the STATUS log. Only a typo, format, dependency or docs fix goes without a change (commit with "no-change: <reason>").` } };
}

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
    try { res = mode === 'pre-bash' ? preBash(input) ?? noChangeWarning(input) : mode === 'pre-edit' ? preEdit(input) ?? noChangeWarning(input) : mode === 'stop' ? stop(input) : mode === 'session-start' ? sessionStart(input) : null; }
    catch { res = null; } // a hook must never break the session
    if (res) process.stdout.write(JSON.stringify(res));
  });
}
