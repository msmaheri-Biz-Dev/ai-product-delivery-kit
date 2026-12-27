#!/usr/bin/env node
// Generates every runtime layer from the canonical sources (02_SKILLS + core folders).
// Adapters are build output: edit 02_SKILLS, then run `node 09_TOOLS/build.mjs`.
//   node 09_TOOLS/build.mjs           regenerate 08_ADAPTERS/CLAUDE_CODE_LAYER
//   node 09_TOOLS/build.mjs --check   exit 1 if the committed layer is out of date
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const KIT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const LAYER = path.join(KIT, '08_ADAPTERS', 'CLAUDE_CODE_LAYER');
export const RUNTIME_DIRS = ['00_CORE', '01_PERSONAS', '03_WORKFLOWS', '04_TEMPLATES', '05_RULES'];
export const RUNTIME_TOOLS = ['09_TOOLS/aipdk.mjs', '09_TOOLS/hooks/commit-msg', '09_TOOLS/hooks/aipdk-hook.mjs', '09_TOOLS/notify.mjs', '09_TOOLS/usage.mjs', '09_TOOLS/deploy.mjs'];
export const AGENTS = ['aipdk-worker.md'];

export const lf = (s) => s.replace(/\r\n/g, '\n');
export const version = () => fs.readFileSync(path.join(KIT, 'VERSION'), 'utf8').trim();
export const runtimeDocs = (v = version()) => ['README.md', 'SKILL-MAP.md', 'VERSION', `RELEASE-MANIFEST-v${v}.md`, `SKILL-COVERAGE-v${v}.md`, 'RAG-FAMILY-DEEP-AUDIT-v0.5.0.md'];

/** All canonical skills: 02_SKILLS/<FAMILY>/<name>/SKILL.md, flattened by name. */
export function discoverSkills(kit = KIT) {
  const base = path.join(kit, '02_SKILLS');
  const skills = [];
  for (const family of fs.readdirSync(base).sort()) {
    const fdir = path.join(base, family);
    if (!fs.statSync(fdir).isDirectory()) continue;
    for (const name of fs.readdirSync(fdir).sort()) {
      const file = path.join(fdir, name, 'SKILL.md');
      if (!fs.existsSync(file)) continue;
      const body = lf(fs.readFileSync(file, 'utf8'));
      const refDir = path.join(fdir, name, 'references');
      const references = fs.existsSync(refDir) ? fs.readdirSync(refDir).filter((f) => f.endsWith('.md')).sort() : [];
      skills.push({ name, family, file, dir: path.join(fdir, name), rel: `02_SKILLS/${family}/${name}/SKILL.md`, body, references, description: describe(family, body) });
    }
  }
  const dup = skills.map((s) => s.name).filter((n, i, a) => a.indexOf(n) !== i);
  if (dup.length) throw new Error(`skill names are not unique after flattening: ${dup.join(', ')}`);
  return skills;
}

const section = (body, n) => new RegExp(`^## ${n}\\. [^\\n]*\\n([\\s\\S]*?)(?=^## |(?![\\s\\S]))`, 'm').exec(body)?.[1].trim() ?? '';
const firstSentence = (s) => (s.split(/\n\s*\n/)[0].replace(/\s+/g, ' ').match(/^.*?[.!?](?=\s|$)/)?.[0] ?? s.replace(/\s+/g, ' ')).trim();

/** Frontmatter description: purpose + when-to-use, so the runtime can auto-select the skill. */
export function describe(family, body) {
  const purpose = firstSentence(section(body, 1));
  const when = section(body, 2).split('\n').map((l) => l.replace(/^[-*]\s*/, '').trim()).filter(Boolean)[0] ?? '';
  let d = `AIPDK ${family} skill. ${purpose}`;
  if (when) d += ` Use when: ${when}`;
  return d.length > 600 ? d.slice(0, 597).replace(/\s+\S*$/, '') + '...' : d;
}

const PRELUDE = {
  claude: (v) => `## Claude Layer Runtime\nAIPDK v${v}. **First skill of the session: read \`05_RULES/COMMON-PROTOCOL.md\` once** — sections saying "Common protocol §N applies" depend on it. Resolve kit-relative references (\`00_CORE/\`, \`03_WORKFLOWS/\`, \`04_TEMPLATES/\`, \`05_RULES/\`, \`09_TOOLS/\`) against \`.claude/aipdk/\` (installed project) or this plugin's \`runtime/\` folder (plugin mode). For every RAG skill, read \`05_RULES/RAG-CROSS-SKILL-CONTRACT.md\` first; for SPEC skills and \`deliver\`, read \`05_RULES/SPEC-CHANGE-CONTRACT.md\` first. The spec/change CLI is \`node .claude/aipdk/09_TOOLS/aipdk.mjs\` in an installed project; in plugin mode the session-start message gives the runtime folder and the exact CLI path (\`<plugin>/runtime/09_TOOLS/aipdk.mjs\`); when that message is missing (some hosts do not run plugin hooks), the runtime is the \`installPath\` of \`aipdk@aipdk-kit\` in \`~/.claude/plugins/installed_plugins.json\` plus \`/runtime\`, never the \`plugins/marketplaces/\` clone.\n\n`,
  codex: (v) => `## Codex Layer Runtime\nAIPDK v${v}. **First skill of the session: read \`aipdk/v${v}/05_RULES/COMMON-PROTOCOL.md\` once** — sections saying "Common protocol §N applies" depend on it. Resolve kit-relative references against the Codex home under \`aipdk/v${v}/\`. For RAG work, read \`aipdk/v${v}/05_RULES/RAG-CROSS-SKILL-CONTRACT.md\` first; for SPEC skills and \`deliver\`, read \`aipdk/v${v}/05_RULES/SPEC-CHANGE-CONTRACT.md\` first. The spec/change CLI is \`node <codex-home>/aipdk/v${v}/09_TOOLS/aipdk.mjs\`.\n\n`,
};

export function renderSkill(skill, runtime, v = version()) {
  return `---\nname: ${skill.name}\ndescription: ${JSON.stringify(skill.description)}\n---\n\n${PRELUDE[runtime](v)}${skill.body}`;
}

export function renderWrapper(skill) {
  return `---\nname: ${skill.name}\ndescription: ${JSON.stringify(skill.description)}\n---\n\n# ${skill.name}\n\nThis is a Claude Code wrapper (kit in the same workspace). The canonical protocol is the source of truth:\n\n\`${skill.rel}\`\n\n## Adapter protocol\n1. Read the canonical \`SKILL.md\` above before executing this skill.\n2. Treat all of its sections, gates and routing as authoritative.\n3. Read \`05_RULES/COMMON-PROTOCOL.md\` once per session. Load \`00_CORE/ORCHESTRATOR.md\` and the active project's \`CONTEXT.md\`, \`DECISIONS.md\` and \`HANDOFF.md\` when applicable.\n4. Preserve all FATAL/QUALITY human-gate behavior. Do not weaken or reclassify gates here.\n5. Use only tools/MCP servers actually configured in the current environment.\n6. Generated file — edit the canonical skill and run \`node 09_TOOLS/build.mjs\`.\n`;
}

/** Map of relative path → content for a runtime folder (installer and plugin share it). */
export function runtimeFiles(kit = KIT, v = version()) {
  const files = {};
  const walk = (rel) => {
    const abs = path.join(kit, rel);
    for (const e of fs.readdirSync(abs, { withFileTypes: true })) {
      const r = `${rel}/${e.name}`;
      if (e.isDirectory()) walk(r); else files[r] = fs.readFileSync(path.join(kit, r));
    }
  };
  RUNTIME_DIRS.forEach(walk);
  for (const f of [...RUNTIME_TOOLS, ...runtimeDocs(v)]) files[f] = fs.readFileSync(path.join(kit, f));
  return files;
}

/** Full expected content of the generated parts of the Claude layer. */
export function expectedLayer(kit = KIT) {
  const v = version();
  const skills = discoverSkills(kit);
  const out = {};
  for (const s of skills) {
    out[`generated/${s.name}/SKILL.md`] = renderWrapper(s);
    out[`skills/${s.name}/SKILL.md`] = renderSkill(s, 'claude', v);
    for (const r of s.references) out[`skills/${s.name}/references/${r}`] = fs.readFileSync(path.join(s.dir, 'references', r));
  }
  for (const [r, c] of Object.entries(runtimeFiles(kit, v))) out[`runtime/${r}`] = c;
  for (const a of AGENTS) out[`agents/${a}`] = fs.readFileSync(path.join(kit, '04_TEMPLATES', 'agents', a));
  const manifest = JSON.parse(fs.readFileSync(path.join(LAYER, '.claude-plugin', 'plugin.json'), 'utf8'));
  manifest.name = PLUGIN;
  manifest.version = v;
  manifest.description = `Claude Code layer for the ${skills.length}-skill AI Product Delivery Kit: delivery workflows with human gates, spec/change work units, and the deep-audited RAG family.`;
  out['.claude-plugin/plugin.json'] = JSON.stringify(manifest, null, 2) + '\n';
  out['hooks/hooks.json'] = JSON.stringify(pluginHooks(kit), null, 2) + '\n';
  out[MARKETPLACE_KEY] = JSON.stringify({
    name: MARKETPLACE,
    owner: { name: 'AI Product Delivery Kit' },
    description: 'AI Product Delivery Kit: spec-driven delivery skills, a multi-app coordinator, rule hooks and the aipdk CLI for Claude Code.',
    plugins: [{ name: PLUGIN, source: './08_ADAPTERS/CLAUDE_CODE_LAYER', description: manifest.description, version: v }],
  }, null, 2) + '\n';
  return out;
}

const GENERATED_ROOTS = ['generated', 'skills', 'runtime', 'agents', 'hooks'];
export const PLUGIN = 'aipdk';
export const MARKETPLACE = 'aipdk-kit';
// the marketplace file lives at the repository root, two levels above the layer
const MARKETPLACE_KEY = '../../.claude-plugin/marketplace.json';

/** Plugin hooks: the project hooks with plugin paths, plus a session-start message that says where the Kit is. */
export function pluginHooks(kit = KIT) {
  const project = JSON.parse(fs.readFileSync(path.join(kit, '04_TEMPLATES', 'claude-hooks.json'), 'utf8')).hooks;
  const toPlugin = (cmd) => cmd.replace('"$CLAUDE_PROJECT_DIR/.claude/aipdk/', '"${CLAUDE_PLUGIN_ROOT}/runtime/');
  const hooks = {};
  for (const [event, groups] of Object.entries(project)) hooks[event] = groups.map((g) => ({ ...g, hooks: g.hooks.map((h) => ({ ...h, command: toPlugin(h.command) })) }));
  hooks.SessionStart = [{ hooks: [{ type: 'command', command: 'node "${CLAUDE_PLUGIN_ROOT}/runtime/09_TOOLS/hooks/aipdk-hook.mjs" session-start' }] }];
  return { hooks };
}
function listFiles(dir, base = dir, acc = []) {
  if (!fs.existsSync(dir)) return acc;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) listFiles(p, base, acc); else acc.push(path.relative(base, p).split(path.sep).join('/'));
  }
  return acc;
}
const same = (a, b) => lf(Buffer.isBuffer(a) ? a.toString('latin1') : a) === lf(Buffer.isBuffer(b) ? b.toString('latin1') : b);
const asBuf = (c) => (Buffer.isBuffer(c) ? c : Buffer.from(c, 'utf8'));

/** Compare the layer on disk with what the build would produce. Returns a list of problems. */
export function checkLayer(layer = LAYER) {
  const exp = expectedLayer();
  const problems = [];
  for (const [r, c] of Object.entries(exp)) {
    const p = path.join(layer, r);
    if (!fs.existsSync(p)) problems.push(`missing ${r}`);
    else if (!same(fs.readFileSync(p), asBuf(c))) problems.push(`stale ${r}`);
  }
  for (const root of GENERATED_ROOTS) for (const r of listFiles(path.join(layer, root))) if (!exp[`${root}/${r}`]) problems.push(`unexpected ${root}/${r}`);
  return problems;
}

export function writeLayer(layer = LAYER) {
  const exp = expectedLayer();
  for (const root of GENERATED_ROOTS) fs.rmSync(path.join(layer, root), { recursive: true, force: true });
  for (const [r, c] of Object.entries(exp)) {
    const p = path.join(layer, r);
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, asBuf(c));
  }
  return Object.keys(exp).length;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  if (process.argv.includes('--check')) {
    const p = checkLayer();
    if (p.length) { p.slice(0, 40).forEach((x) => console.error(`  ${x}`)); console.error(`FAIL: Claude layer is out of date (${p.length} difference(s)); run: node 09_TOOLS/build.mjs`); process.exitCode = 1; }
    else console.log(`PASS: Claude layer matches canonical sources (v${version()}, ${discoverSkills().length} skills)`);
  } else {
    const n = writeLayer();
    console.log(`built ${path.relative(KIT, LAYER)}: ${n} files, ${discoverSkills().length} skills, v${version()}`);
  }
}
