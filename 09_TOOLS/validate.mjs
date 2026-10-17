#!/usr/bin/env node
// Release validation for the Kit itself (not for projects — use aipdk.mjs for those).
//   node 09_TOOLS/validate.mjs
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { KIT, LAYER, discoverSkills, checkLayer, version, runtimeDocs, lf } from './build.mjs';
import { personaMap, PERSONA_FILES } from './personas.mjs';

const errors = [];
const pass = [];
const E = (m) => errors.push(m);
const read = (r) => fs.readFileSync(path.join(KIT, r), 'utf8');
const exists = (r) => fs.existsSync(path.join(KIT, r));
const v = version();
const skills = discoverSkills();
const byName = Object.fromEntries(skills.map((s) => [s.name, s]));

// 1. Every canonical skill has the 18 mandatory sections (05_RULES/skill-authoring-standard.md).
const MANDATORY = ['Purpose', 'When to Use', 'When NOT to Use', 'Required Inputs', 'Missing-Input Protocol', 'Preconditions', 'Roles / Persona', 'Tools / Capabilities', 'Step-by-Step Execution Protocol', 'Decision Rules', 'Evidence & Assumption Rules', 'Output Contract', 'Quality Checklist', 'Quality / Fatal Gates', 'Failure & Escalation Rules', 'Dependencies', 'Next-Skill Routing', 'Minimal Execution Example'];
for (const s of skills) {
  MANDATORY.forEach((h, i) => { if (!s.body.includes(`## ${i + 1}. ${h}`)) E(`${s.name}: missing "## ${i + 1}. ${h}"`); });
  if (!s.body.includes(`**Source of truth:** \`${s.rel}\``)) E(`${s.name}: "Source of truth" does not point at ${s.rel}`);
}
pass.push(`${skills.length} canonical skills with all 18 mandatory sections`);

// 1a. Common protocol: shared rules live once; skills point to them and never restate them.
{
  const proto = lf(read('05_RULES/COMMON-PROTOCOL.md'));
  const protoLines = proto.split('\n').map((l) => l.trim()).filter((l) => l.length > 25 && !l.startsWith('#') && !l.startsWith('|'));
  const MAP = { 5: 1, 6: 2, 7: 3, 8: 4, 10: 5, 11: 6, 12: 7, 13: 8, 14: 9, 15: 10, 16: 11, 17: 11 };
  for (let i = 1; i <= 14; i++) if (!proto.includes(`## §${i} `)) E(`COMMON-PROTOCOL.md missing §${i}`);
  for (const sk of skills) {
    const lines = new Set(sk.body.split('\n').map((l) => l.trim()));
    const copied = protoLines.filter((l) => lines.has(l));
    if (copied.length) E(`${sk.name}: restates common-protocol text (${copied.length} line(s), e.g. "${copied[0].slice(0, 60)}")`);
    for (const [n, p] of Object.entries(MAP)) {
      const sec = new RegExp(`^## ${n}\\. [^\\n]*\\n([^\\n]*)`, 'm').exec(sk.body)?.[1] ?? '';
      if (!sec.startsWith(`Common protocol §${p} applies`)) E(`${sk.name}: section ${n} must start with "Common protocol §${p} applies"`);
    }
  }
  const layerSkill = lf(fs.readFileSync(path.join(LAYER, 'skills', 'deliver', 'SKILL.md'), 'utf8'));
  if (!layerSkill.includes('COMMON-PROTOCOL.md')) E('runtime prelude does not tell the agent to read COMMON-PROTOCOL.md');
  pass.push(`common protocol: 14 sections defined once; ${skills.length} skills point to it and restate none of it`);
}

// 1b. Maturity and consolidation: status labels, audit addenda, references.
const CONSOLIDATED = {
  discovery: ['product-discovery', 'problem-framing'], requirements: ['requirement-analysis', 'prd-generation', 'product-metrics'],
  backlog: ['user-story-generation', 'backlog-prioritization'], release: ['release-management', 'deployment', 'change-archive'],
  deliver: ['handoff'], 'change-proposal': ['clarify'], knowledge: ['documentation', 'lessons-learned'],
};
const AUDIT_TOKENS = ['### Primary / Reviewer Personas', '### Mandatory Output Schema', '### Exit Criteria', '### Anti-patterns', '### Worked Example'];
const V060_AUDITED_REFS = ['problem-framing', 'user-story-generation', 'backlog-prioritization', 'product-metrics', 'deployment', 'documentation', 'release-management', 'handoff', 'lessons-learned'];
const V060_AUDITED_SKILLS = ['api-design', 'database-design', 'project-bootstrap', 'decision-management'];
const refText = (skill, ref) => { const p = `${skill.dir}/references/${ref}.md`; return fs.existsSync(p) ? lf(fs.readFileSync(p, 'utf8')) : null; };
for (const s of skills) {
  const status = /^\*\*Status:\*\* (.+?)\s*$/m.exec(s.body)?.[1] ?? '';
  if (!status.startsWith('Agent-Executable')) E(`${s.name}: status "${status}" is not Agent-Executable`);
  if (!/pending field audit/.test(status) && !/^## 19\. /m.test(s.body)) E(`${s.name}: audited status but no "## 19." audit addendum`);
  const mentioned = [...new Set([...s.body.matchAll(/references\/([a-z0-9-]+)\.md/g)].map((m) => m[1]))];
  for (const r of mentioned) if (!s.references.includes(`${r}.md`)) E(`${s.name}: mentions references/${r}.md, which does not exist`);
  for (const r of s.references) if (!mentioned.includes(r.replace(/\.md$/, ''))) E(`${s.name}: references/${r} is never mentioned in SKILL.md (orphan)`);
}
for (const [skill, former] of Object.entries(CONSOLIDATED)) {
  const sk = byName[skill];
  if (!sk) { E(`missing consolidated skill ${skill}`); continue; }
  for (const r of former) if (!refText(sk, r)) E(`${skill}: missing references/${r}.md`);
}
for (const r of V060_AUDITED_REFS) {
  const owner = Object.entries(CONSOLIDATED).find(([, v]) => v.includes(r))?.[0];
  const t = owner && byName[owner] ? refText(byName[owner], r) : null;
  for (const tok of AUDIT_TOKENS) if (!t?.includes(tok)) E(`references/${r}.md (in ${owner}) lost audit section ${tok}`);
}
for (const n of V060_AUDITED_SKILLS) {
  const b = byName[n]?.body ?? '';
  if (!b.includes('## 19. Agent Execution Addendum — Delivery Completion (v0.6.0)')) E(`${n}: missing v0.6.0 delivery-completion addendum`);
  for (const t of AUDIT_TOKENS) if (!b.includes(t)) E(`${n}: addendum missing ${t}`);
}
const pending = skills.filter((s) => /pending field audit/.test(s.body.split('\n', 4).join('\n'))).map((s) => s.name);
pass.push(`maturity and consolidation: ${skills.length - pending.length} audited or consolidated from audited skills, ${pending.length} pending field audit (${pending.join(', ')}); all former methods present in references/`);

// 1c. Personas: only formal personas or defined human roles; persona files agree with the skills.
{
  const { map, problems } = personaMap(skills);
  problems.forEach(E);
  const listed = (text, heading) => [...((new RegExp(`## ${heading}[^\\n]*\\n([^#]*)`).exec(text)?.[1] ?? '').matchAll(/`([a-z0-9-]+)`/g))].map((m) => m[1]).sort();
  for (const [name, slug] of Object.entries(PERSONA_FILES)) {
    const f = `01_PERSONAS/${slug}.md`;
    if (!exists(f)) { E(`missing persona file ${f}`); continue; }
    const t = lf(read(f));
    for (const h of ['## Mission', '## Responsibilities', '## Decision rights', '## Leads', '## Reviews', '## Standing questions', '## Anti-patterns']) if (!t.includes(h)) E(`${f}: missing ${h}`);
    const same = (a, b) => JSON.stringify(a) === JSON.stringify([...new Set(b)].sort());
    if (!same(listed(t, 'Leads'), map[name].leads)) E(`${f}: "Leads" does not match skills (expected ${[...new Set(map[name].leads)].sort().join(', ')})`);
    if (!same(listed(t, 'Reviews'), map[name].reviews)) E(`${f}: "Reviews" does not match skills (expected ${[...new Set(map[name].reviews)].sort().join(', ')})`);
  }
  if (!exists('01_PERSONAS/human-roles.md')) E('missing 01_PERSONAS/human-roles.md');
  else {
    const hr = lf(read('01_PERSONAS/human-roles.md'));
    for (const r of ['Owner', 'Domain Expert', 'Data Steward', 'Consumer Owner', 'Kit Maintainer']) {
      const re = r === 'Owner' ? /(?<!Consumer )\bOwner\b/ : new RegExp(`\\b${r}\\b`);
      const expected = skills.filter((x) => re.test(x.body)).map((x) => x.name).sort();
      const row = new RegExp(`^\\| \\*\\*${r}\\*\\* \\|.*$`, 'm').exec(hr)?.[0] ?? '';
      const listed = [...row.split('|').at(-2)?.matchAll(/`([a-z0-9-]+)`/g) ?? []].map((m) => m[1]).sort();
      if (JSON.stringify(listed) !== JSON.stringify(expected)) E(`human-roles.md: "${r}" named-in list does not match skills (expected ${expected.join(', ')})`);
    }
  }
  const noLead = Object.entries(map).filter(([, v]) => !v.leads.length).map(([k]) => k);
  if (noLead.length) E(`personas with no skill to lead: ${noLead.join(', ')}`);
  pass.push(`personas: ${Object.keys(map).length} formal personas each lead ≥1 skill; persona files match skills; no undefined roles`);
}

// 2. SKILL-MAP lists exactly the canonical skills, with the right family.
const mapRows = [...read('SKILL-MAP.md').matchAll(/^\| ([A-Z]+) \| `\$([a-z0-9-]+)` \|/gm)].map((m) => ({ family: m[1], name: m[2] }));
for (const r of mapRows) {
  if (!byName[r.name]) E(`SKILL-MAP lists unknown skill ${r.name}`);
  else if (byName[r.name].family !== r.family) E(`SKILL-MAP family for ${r.name} is ${r.family}, folder says ${byName[r.name].family}`);
}
for (const s of skills) if (!mapRows.some((r) => r.name === s.name)) E(`SKILL-MAP is missing ${s.name}`);
pass.push('SKILL-MAP matches canonical skills');

// 3. RAG: stage references keep their v0.5.0 deep audit; contract route and stage map intact.
const ragOrder = ['document-ingestion', 'document-processing', 'chunking-strategy', 'metadata-design', 'embedding-selection', 'vector-store-design', 'indexing', 'semantic-retrieval', 'hybrid-retrieval', 'query-rewriting', 'query-routing', 'reranking', 'context-construction', 'grounded-generation', 'citation-grounding', 'rag-evaluation', 'rag-observability', 'agentic-rag'];
const RAG_SKILLS = {
  'rag-ingestion': ['document-ingestion', 'document-processing', 'chunking-strategy', 'metadata-design'],
  'rag-indexing': ['embedding-selection', 'vector-store-design', 'indexing'],
  'rag-retrieval': ['semantic-retrieval', 'hybrid-retrieval', 'query-rewriting', 'query-routing', 'reranking', 'agentic-rag'],
  'rag-generation': ['context-construction', 'grounded-generation', 'citation-grounding'],
  'rag-evaluation': ['rag-evaluation', 'rag-observability'],
};
const ragFamily = skills.filter((x) => x.family === 'RAG').map((x) => x.name).sort();
const ragExpected = ['rag-architecture', ...Object.keys(RAG_SKILLS)].sort();
if (JSON.stringify(ragFamily) !== JSON.stringify(ragExpected)) E(`RAG family is [${ragFamily}], expected [${ragExpected}]`);
if (JSON.stringify(Object.values(RAG_SKILLS).flat().sort()) !== JSON.stringify([...ragOrder].sort())) E('RAG stage map does not cover exactly the 18 contract stages');
const rag = read('05_RULES/RAG-CROSS-SKILL-CONTRACT.md');
for (const [skill, stages] of Object.entries(RAG_SKILLS)) {
  const sk = byName[skill];
  if (!sk) continue;
  if (!sk.body.includes('RAG-CROSS-SKILL-CONTRACT.md')) E(`${skill}: does not load the RAG contract`);
  if (!rag.includes(`| \`${skill}\` | ${stages.join(', ')} |`)) E(`RAG contract §8 row for ${skill} missing or different`);
  for (const st of stages) {
    const t = refText(sk, st);
    if (!t) { E(`${skill}: missing stage reference ${st}`); continue; }
    if (!sk.body.includes(`\`${st}\``)) E(`${skill}: stage ${st} not listed in SKILL.md`);
    for (const tok of ['## 19. Deep Audit Addendum', '**Personas:**', '**Mandatory schema:**', '**Execution loop:**', '**Metrics:**', '**Failure modes:**', '**Example:**', '**Gates:**', '**Route:**']) if (!t.includes(tok)) E(`${skill}/references/${st}.md lost deep-audit token ${tok}`);
    const gates = /- \*\*Gates:\*\* (.*)/.exec(t)?.[1];
    if (gates && !sk.body.includes(gates)) E(`${skill}: gates of stage ${st} not carried into §14`);
  }
}
for (const tok of ['source_ids', 'document_ids', 'chunk_ids', 'corpus_id', 'index_id', 'config_id', 'evaluation_dataset_id', 'locators', 'classification', 'license', 'parents', 'next_skill', 'next_stage']) if (!rag.includes(tok)) E(`RAG contract missing token ${tok}`);
if (!rag.includes(ragOrder.join(' -> '))) E('RAG contract canonical route mismatch');
pass.push('RAG: 6 skills cover the 18 contract stages; every stage keeps its v0.5.0 deep audit and gates; contract route and stage map intact');

// 4. Spec/change layer: contract, skills, templates, workflow, CLI tests.
for (const f of ['05_RULES/SPEC-CHANGE-CONTRACT.md', '03_WORKFLOWS/change-to-production.md', '04_TEMPLATES/SPEC.md', '09_TOOLS/aipdk.mjs', '09_TOOLS/aipdk.test.mjs', 'PROJECTS/_template/delivery/README.md',
  ...['STATUS', 'proposal', 'spec-delta', 'clarifications', 'gates', 'tasks', 'context', 'design'].map((n) => `04_TEMPLATES/change/${n}.md`)]) if (!exists(f)) E(`missing ${f}`);
for (const n of ['spec-baseline', 'change-proposal', 'deliver', 'release']) if (!byName[n]) E(`missing skill ${n}`);
const flow = read('03_WORKFLOWS/change-to-production.md');
for (const n of ['spec-baseline', 'change-proposal', 'clarify step', 'implementation-planning', 'coding', 'code-review', 'testing', 'release', 'archive']) if (!flow.includes(n)) E(`change-to-production does not route through ${n}`);
const t = spawnSync(process.execPath, ['--test', path.join(KIT, '09_TOOLS', 'aipdk.test.mjs')], { encoding: 'utf8' });
const tests = /ℹ pass (\d+)[\s\S]*?ℹ fail (\d+)/.exec(t.stdout ?? '');
if (t.status !== 0 || !tests) E(`aipdk CLI tests failed:\n${(t.stdout ?? '') + (t.stderr ?? '')}`.slice(0, 3000));
else pass.push(`spec/change contract, templates, workflow; aipdk CLI tests ${tests[1]} passed`);
const tu = spawnSync(process.execPath, ['--test', path.join(KIT, '09_TOOLS', 'usage.test.mjs')], { encoding: 'utf8' });
if (tu.status !== 0) E(`usage tests failed:\n${(tu.stdout ?? '') + (tu.stderr ?? '')}`.slice(0, 3000));
else pass.push('usage ledger tests passed (numbers and ids only, no double counting, per change and member)');
const tn = spawnSync(process.execPath, ['--test', path.join(KIT, '09_TOOLS', 'notify.test.mjs')], { encoding: 'utf8' });
if (tn.status !== 0) E(`notify tests failed:\n${(tn.stdout ?? '') + (tn.stderr ?? '')}`.slice(0, 3000));
else pass.push('notify tests passed (Telegram send and pull, owner chat only, usage limits and alerts)');
const th = spawnSync(process.execPath, ['--test', path.join(KIT, '09_TOOLS', 'hooks.test.mjs')], { encoding: 'utf8' });
if (th.status !== 0) E(`hook tests failed:\n${(th.stdout ?? '') + (th.stderr ?? '')}`.slice(0, 3000));
else pass.push('hook tests passed (production D1 asks, skipped hooks and force-push refused, inbox via CLI, stop on validate errors)');
const ti = spawnSync(process.execPath, ['--test', path.join(KIT, '09_TOOLS', 'install.test.mjs')], { encoding: 'utf8' });
const itests = /ℹ pass (\d+)[\s\S]*?ℹ fail (\d+)/.exec(ti.stdout ?? '');
if (ti.status !== 0 || !itests) E(`installer tests failed:\n${(ti.stdout ?? '') + (ti.stderr ?? '')}`.slice(0, 3000));
else pass.push(`installer tests ${itests[1]} passed (atomic refresh, retry on a locked folder)`);

// 4b. v0.9.0: UI/UX design, system review, security and architecture depth.
{
  for (const f of ['04_TEMPLATES/DESIGN-DIRECTION.md', '04_TEMPLATES/DESIGN-SYSTEM.md', '04_TEMPLATES/ARCHITECTURE.md', '04_TEMPLATES/SYSTEM-REVIEW.md', '03_WORKFLOWS/system-review.md', '09_TOOLS/hooks/commit-msg']) if (!exists(f)) E(`missing ${f}`);
  const ux = byName['ux-design'];
  for (const r of ['design-brief.md', 'visual-minimal.md', 'design-direction.md', 'design-system.md', 'visual-review.md', 'motion.md']) if (!ux?.references.includes(r)) E(`ux-design: missing references/${r}`);
  for (const t of ['Design brief', 'direction mode', 'system mode', 'Change mode', 'Prototype before code', 'Visual review after code']) if (!ux?.body.includes(t)) E(`ux-design: missing "${t}"`);
  if (!read('04_TEMPLATES/UX-SPEC.md').includes('## 0. Design brief')) E('UX-SPEC template has no design brief section');
  if (!byName['deliver']?.body.includes('`system-review`')) E('deliver does not route to system-review');
  for (const [n, t] of [['architecture-design', 'assess mode'], ['security-review', 'system mode'], ['code-review', 'codebase mode'], ['testing', 'coverage-map mode'], ['spec-baseline', 'recheck mode'], ['security-review', 'CWE'], ['architecture-design', 'Automated check']]) if (!byName[n]?.body.includes(t)) E(`${n}: missing "${t}"`);
  if (!read('04_TEMPLATES/ADR.md').includes('Automated check')) E('ADR template has no Automated check section');
  pass.push('v0.9.0: design brief, direction/system/change modes, visual review; system-review workflow; assess/system/codebase/coverage/recheck modes; ASVS and CWE; automated architecture checks');
}

// 4c. v0.13.0: rollback plan, evidence gate, knowledge register, lessons, docs map, creator credit.
{
  for (const f of ['04_TEMPLATES/LESSONS.md', '04_TEMPLATES/KNOWLEDGE-REGISTER.md', '04_TEMPLATES/DOCS-MAP.md', ...['LESSONS.md', 'KNOWLEDGE-REGISTER.md', 'DOCS-MAP.md'].map((n) => `PROJECTS/_template/delivery/${n}`)]) if (!exists(f)) E(`missing ${f}`);
  if (!read('04_TEMPLATES/change/proposal.md').includes('## Rollback plan')) E('proposal template has no "## Rollback plan"');
  if (!read('04_TEMPLATES/change/STATUS.md').includes('- Restore point:')) E('STATUS template has no "Restore point"');
  const contract = read('05_RULES/SPEC-CHANGE-CONTRACT.md');
  for (const t of ['## 5a. Rollback plan and restore point', '## 5b. Project knowledge files']) if (!contract.includes(t)) E(`contract missing "${t}"`);
  const proto = read('05_RULES/COMMON-PROTOCOL.md');
  for (const t of ['**Evidence gate.**', '**Known and unknown.**', 'LESSONS.md']) if (!proto.includes(t)) E(`COMMON-PROTOCOL missing "${t}"`);
  for (const [n, t] of [['deliver', 'aipdk rollback'], ['deliver', 'aipdk lessons add'], ['knowledge', 'Review mode'], ['change-proposal', 'Rollback plan'], ['project-bootstrap', 'DOCS-MAP.md']]) if (!byName[n]?.body.includes(t)) E(`${n}: missing "${t}"`);
  const creator = 'sadegh-maheri';
  for (const f of ['README.md', 'GUIDE.fa.md', 'INSTALL.fa.md', '08_ADAPTERS/CLAUDE_CODE_LAYER/.claude-plugin/plugin.json', '09_TOOLS/aipdk.mjs']) if (!read(f).includes(creator)) E(`${f} does not credit the creator`);
  pass.push('v0.13.0: rollback plan and restore point; evidence gate; knowledge register; lessons with periodic review; docs map; creator credited');
}

// 5. Frozen v0.4.2 Claude adapter (tree hash over LF-normalized content, culture-sorted paths — as recorded in RELEASE-MANIFEST-v0.5.0.md).
const frozen = path.join(KIT, '08_ADAPTERS', 'CLAUDE_CODE');
const files = [];
(function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else files.push(p); } })(frozen);
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
const norm = (f) => Buffer.from(fs.readFileSync(f, 'latin1').replace(/\r\n/g, '\n'), 'latin1');
files.sort((a, b) => a.localeCompare(b, 'en-US'));
const tree = sha(files.map((f) => `${sha(norm(f))} ${path.relative(frozen, f).split(path.sep).join('/')}`).join('\n'));
if (files.length !== 45) E(`frozen Claude adapter file count changed: ${files.length}`);
if (tree !== '6d3438f978c2598d83a3a491356d943e85063af567ee9500b0fb9ea10108e649') E(`frozen Claude adapter changed: ${tree}`);
else pass.push(`frozen v0.4.2 Claude adapter unchanged (45 files, tree ${tree.slice(0, 12)}…)`);

// 6. Generated Claude layer is in sync with canonical sources.
const drift = checkLayer();
if (drift.length) E(`Claude layer out of date (${drift.length}): ${drift.slice(0, 10).join('; ')} — run node 09_TOOLS/build.mjs`);
else pass.push('generated Claude layer matches canonical sources');
const plugin = JSON.parse(fs.readFileSync(path.join(LAYER, '.claude-plugin', 'plugin.json'), 'utf8'));
if (plugin.name !== 'aipdk' || plugin.version !== v) E(`plugin.json identity/version mismatch (${plugin.name} ${plugin.version})`);

// 7. Release documents for the current version.
for (const f of [...runtimeDocs(v), 'GUIDE.fa.md', 'INSTALL.fa.md', '.gitattributes']) if (!exists(f)) E(`missing release document ${f}`);
if (!read('README.md').includes(`v${v}`)) E(`README does not mention v${v}`);
for (const f of ['09_TOOLS/install.mjs', '09_TOOLS/install-codex-layer.ps1', '08_ADAPTERS/CLAUDE_CODE_LAYER/scripts/install-claude-layer.ps1', '08_ADAPTERS/CLAUDE_CODE_LAYER/scripts/install-claude-layer.sh']) if (!exists(f)) E(`missing installer ${f}`);
pass.push(`release documents and installers for v${v}`);

// 8. No template is still the generic 7-heading skeleton.
for (const f of fs.readdirSync(path.join(KIT, '04_TEMPLATES')).filter((n) => n.endsWith('.md'))) {
  const t = read(`04_TEMPLATES/${f}`);
  if (/## Context\s*\n## Goals\s*\n## Evidence \/ Inputs/.test(lf(t))) E(`04_TEMPLATES/${f} is still the generic skeleton`);
}
pass.push('templates are specific (no generic skeletons)');

if (errors.length) { errors.forEach((e) => console.error(`FAIL: ${e}`)); console.error(`\n${errors.length} problem(s).`); process.exitCode = 1; }
else pass.forEach((p) => console.log(`PASS: ${p}`));
