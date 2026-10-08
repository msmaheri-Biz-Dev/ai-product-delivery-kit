#!/usr/bin/env node
// Install the Kit into a Claude Code project or a Codex home, straight from canonical sources.
//   node 09_TOOLS/install.mjs agents <project-dir> [--force]   (only the worker agent, for hosts that do not load plugin agents)
//   node 09_TOOLS/install.mjs uninstall-claude <project-dir>   (remove a copied install, e.g. before using the plugin)
//   node 09_TOOLS/install.mjs claude <project-dir> [--force] [--hooks]   (--hooks: merge 04_TEMPLATES/claude-hooks.json into .claude/settings.json)
//   node 09_TOOLS/install.mjs codex [--home <codex-home>] [--force]
// Collision-safe: refuses to overwrite without --force; stages first, then moves into place.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { discoverSkills, renderSkill, runtimeFiles, version, AGENTS, KIT } from './build.mjs';

function readReceipt(p) {
  try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return null; }
}

export function install({ target, skillsDir, runtimeDir, runtime, force = false }) {
  const v = version();
  const skills = discoverSkills();
  const names = skills.map((s) => s.name);
  const receiptPath = path.join(runtimeDir, 'LAYER-RECEIPT.json');
  const previous = readReceipt(receiptPath);

  if (!force) {
    const collisions = names.filter((n) => fs.existsSync(path.join(skillsDir, n)));
    if (collisions.length || fs.existsSync(runtimeDir)) {
      throw new Error(`existing AIPDK content in ${target} (${collisions.length} skill collision(s)${fs.existsSync(runtimeDir) ? ', runtime present' : ''}); re-run with --force to refresh`);
    }
  }

  fs.mkdirSync(path.dirname(runtimeDir), { recursive: true });
  fs.mkdirSync(skillsDir, { recursive: true });
  const stage = fs.mkdtempSync(path.join(path.dirname(runtimeDir), '.aipdk-stage-'));
  try {
    for (const s of skills) {
      fs.mkdirSync(path.join(stage, 'skills', s.name), { recursive: true });
      fs.writeFileSync(path.join(stage, 'skills', s.name, 'SKILL.md'), renderSkill(s, runtime, v));
      if (s.references.length) {
        fs.mkdirSync(path.join(stage, 'skills', s.name, 'references'), { recursive: true });
        for (const r of s.references) fs.copyFileSync(path.join(s.dir, 'references', r), path.join(stage, 'skills', s.name, 'references', r));
      }
    }
    for (const [rel, content] of Object.entries(runtimeFiles(undefined, v))) {
      const p = path.join(stage, 'runtime', rel);
      fs.mkdirSync(path.dirname(p), { recursive: true });
      fs.writeFileSync(p, content);
    }
    const receipt = { layer: `aipdk-${runtime}-layer`, version: v, installed_at: new Date().toISOString(), skills: names.length, skill_names: names, contracts: ['05_RULES/RAG-CROSS-SKILL-CONTRACT.md', '05_RULES/SPEC-CHANGE-CONTRACT.md'] };
    fs.writeFileSync(path.join(stage, 'runtime', 'LAYER-RECEIPT.json'), JSON.stringify(receipt, null, 2) + '\n');

    swapIn({ stage, names, skillsDir, runtimeDir, old: force ? [...new Set([...names, ...(previous?.skill_names ?? [])])] : [] });
  } catch (e) {
    if (!e.keepStage) fs.rmSync(stage, { recursive: true, force: true });
    throw e;
  }
  fs.rmSync(stage, { recursive: true, force: true });
  return { version: v, count: names.length, skillsDir, runtimeDir };
}

// Windows: an editor or indexer watching a folder makes rename fail for a moment (EPERM/EBUSY).
function renameRetry(from, to) {
  for (let i = 0; ; i++) {
    try { return fs.renameSync(from, to); } catch (e) {
      if (i >= 4 || !['EPERM', 'EBUSY', 'EACCES'].includes(e.code)) throw e;
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 200 * (i + 1));
    }
  }
}

/** Move the old install aside, move the new one in; on any failure put everything back. */
function swapIn({ stage, names, skillsDir, runtimeDir, old }) {
  const backup = path.join(stage, 'backup');
  fs.mkdirSync(path.join(backup, 'skills'), { recursive: true });
  const asideSkills = [], asideRuntime = [], placed = [];
  try {
    for (const n of old) if (fs.existsSync(path.join(skillsDir, n))) { renameRetry(path.join(skillsDir, n), path.join(backup, 'skills', n)); asideSkills.push(n); }
    if (old.length && fs.existsSync(runtimeDir)) { renameRetry(runtimeDir, path.join(backup, 'runtime')); asideRuntime.push(1); }
    for (const n of names) { renameRetry(path.join(stage, 'skills', n), path.join(skillsDir, n)); placed.push(path.join(skillsDir, n)); }
    renameRetry(path.join(stage, 'runtime'), runtimeDir); placed.push(runtimeDir);
  } catch (e) {
    const problems = [];
    for (const p of placed.reverse()) try { fs.rmSync(p, { recursive: true, force: true }); } catch (x) { problems.push(`${p}: ${x.code ?? x.message}`); }
    for (const n of asideSkills) try { renameRetry(path.join(backup, 'skills', n), path.join(skillsDir, n)); } catch (x) { problems.push(`${n}: ${x.code ?? x.message}`); }
    if (asideRuntime.length) try { renameRetry(path.join(backup, 'runtime'), runtimeDir); } catch (x) { problems.push(`runtime: ${x.code ?? x.message}`); }
    const err = problems.length
      ? new Error(`install failed (${e.code ?? e.message}) and could not fully restore the previous install: ${problems.join('; ')}. The previous files are kept in ${backup}; close editors that have the folder open, then copy them back or re-run with --force.`)
      : new Error(`install failed (${e.code ?? e.message}); nothing was changed. Close editors or terminals that have ${path.dirname(runtimeDir)} open and run the install again.`);
    err.keepStage = problems.length > 0;
    throw err;
  }
}

/** Copy the Kit's agent definitions (Claude Code) into <project>/.claude/agents/. */
export function installAgents(target, { force = false } = {}) {
  const dir = path.join(target, '.claude', 'agents');
  fs.mkdirSync(dir, { recursive: true });
  const done = [];
  for (const a of AGENTS) {
    const dest = path.join(dir, a);
    if (fs.existsSync(dest) && !force) continue;
    fs.copyFileSync(path.join(KIT, '04_TEMPLATES', 'agents', a), dest);
    done.push(a);
  }
  return done;
}

/** Merge the Kit hooks (04_TEMPLATES/claude-hooks.json) into <project>/.claude/settings.json without touching other settings. */
export function mergeHooks(target) {
  const file = path.join(target, '.claude', 'settings.json');
  const kitHooks = JSON.parse(fs.readFileSync(path.join(KIT, '04_TEMPLATES', 'claude-hooks.json'), 'utf8')).hooks;
  let settings = {};
  if (fs.existsSync(file)) settings = JSON.parse(fs.readFileSync(file, 'utf8'));
  settings.hooks ??= {};
  let added = 0;
  for (const [event, groups] of Object.entries(kitHooks)) {
    settings.hooks[event] ??= [];
    for (const g of groups) {
      const cmd = g.hooks[0].command;
      const has = settings.hooks[event].some((x) => (x.hooks ?? []).some((h) => h.command === cmd));
      if (!has) { settings.hooks[event].push(g); added++; }
    }
  }
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(settings, null, 2) + '\n');
  return { file, added };
}

/**
 * Remove a copied Claude install (for example before switching the project to the plugin): the skills the receipt
 * names, the runtime folder, the Kit's agents, and the Kit's hook entries in .claude/settings.json. Nothing else.
 */
export function uninstallClaude(target) {
  const claude = path.join(target, '.claude');
  const runtimeDir = path.join(claude, 'aipdk');
  const receipt = readReceipt(path.join(runtimeDir, 'LAYER-RECEIPT.json'));
  if (!receipt) throw new Error(`no AIPDK copy installed in ${target} (no .claude/aipdk/LAYER-RECEIPT.json)`);
  const removed = { skills: 0, agents: 0, hooks: 0 };
  for (const n of receipt.skill_names ?? []) {
    const d = path.join(claude, 'skills', n);
    if (fs.existsSync(d)) { fs.rmSync(d, { recursive: true, force: true }); removed.skills++; }
  }
  for (const a of AGENTS) {
    const f = path.join(claude, 'agents', a);
    if (fs.existsSync(f)) { fs.rmSync(f); removed.agents++; }
  }
  const sf = path.join(claude, 'settings.json');
  if (fs.existsSync(sf)) {
    const s = JSON.parse(fs.readFileSync(sf, 'utf8'));
    const isKit = (h) => /\.claude\/aipdk\/09_TOOLS\/hooks\/aipdk-hook\.mjs/.test(h.command ?? '');
    for (const [event, groups] of Object.entries(s.hooks ?? {})) {
      const kept = groups.map((g) => ({ ...g, hooks: (g.hooks ?? []).filter((h) => { if (isKit(h)) { removed.hooks++; return false; } return true; }) })).filter((g) => g.hooks.length);
      if (kept.length) s.hooks[event] = kept; else delete s.hooks[event];
    }
    if (s.hooks && !Object.keys(s.hooks).length) delete s.hooks;
    fs.writeFileSync(sf, JSON.stringify(s, null, 2) + '\n');
  }
  fs.rmSync(runtimeDir, { recursive: true, force: true });
  return { version: receipt.version, ...removed };
}

export function main(argv = process.argv.slice(2)) {
  const [mode, ...rest] = argv;
  const force = rest.includes('--force');
  const positional = rest.filter((a, i) => !a.startsWith('--') && rest[i - 1] !== '--home');
  if (mode === 'agents') {
    const target = path.resolve(positional[0] ?? '');
    if (!positional[0] || !fs.existsSync(target)) throw new Error('usage: install.mjs agents <project-dir> [--force]');
    const ag = installAgents(target, { force });
    console.log(ag.length ? `Agents: ${ag.join(', ')} -> ${path.join(target, '.claude', 'agents')} (start a new session to load them)` : 'Agents already installed (use --force to replace)');
    return 0;
  }
  if (mode === 'uninstall-claude') {
    const target = path.resolve(positional[0] ?? '');
    const r = uninstallClaude(target);
    console.log(`Removed AIPDK copy v${r.version} from ${target}: ${r.skills} skills, ${r.agents} agent(s), ${r.hooks} hook entr(ies), runtime folder`);
    return 0;
  }
  if (mode === 'claude') {
    const project = positional[0];
    if (!project) throw new Error('usage: install.mjs claude <project-dir> [--force] [--hooks]');
    const target = path.resolve(project);
    if (!fs.existsSync(target) || !fs.statSync(target).isDirectory()) throw new Error(`target project does not exist: ${target}`);
    const r = install({ target, skillsDir: path.join(target, '.claude', 'skills'), runtimeDir: path.join(target, '.claude', 'aipdk'), runtime: 'claude', force });
    console.log(`Installed AIPDK Claude layer v${r.version}: ${r.count} skills -> ${r.skillsDir}`);
    const ag = installAgents(target, { force });
    if (ag.length) console.log(`Agents: ${ag.join(', ')} -> ${path.join(target, '.claude', 'agents')}`);
    if (rest.includes('--hooks')) { const h = mergeHooks(target); console.log(`Hooks: ${h.added} added -> ${h.file} (restart Claude Code to load them)`); }
    console.log('Open the project in Claude Code and run /deliver (or /skills to list them).');
    return 0;
  }
  if (mode === 'codex') {
    const i = rest.indexOf('--home');
    const home = path.resolve(i >= 0 ? rest[i + 1] : process.env.CODEX_HOME || path.join(os.homedir(), '.codex'));
    const v = version();
    const r = install({ target: home, skillsDir: path.join(home, 'skills'), runtimeDir: path.join(home, 'aipdk', `v${v}`), runtime: 'codex', force });
    console.log(`Installed AIPDK Codex layer v${r.version}: ${r.count} skills -> ${r.skillsDir}`);
    console.log('Restart Codex, open a project, then invoke $deliver.');
    return 0;
  }
  throw new Error('usage: install.mjs claude <project-dir> [--force] | install.mjs codex [--home <dir>] [--force]');
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  try { process.exitCode = main(); } catch (e) { console.error(`error: ${e.message}`); process.exitCode = 1; }
}
