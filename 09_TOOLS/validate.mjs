#!/usr/bin/env node
// Release validation for the Kit itself (not for projects — use aipdk.mjs for those).
//   node 09_TOOLS/validate.mjs
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { KIT, LAYER, discoverSkills, checkLayer, version, runtimeDocs, lf } from './build.mjs';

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

// 1b. Maturity: every skill is labelled Agent-Executable; every audited skill carries its audit addendum.
const AUDIT_TOKENS = ['### Primary / Reviewer Personas', '### Mandatory Output Schema', '### Exit Criteria', '### Anti-patterns', '### Worked Example'];
const delivery = ['problem-framing', 'user-story-generation', 'backlog-prioritization', 'product-metrics', 'api-design', 'database-design', 'deployment', 'project-bootstrap', 'decision-management', 'documentation', 'release-management', 'handoff', 'lessons-learned'];
for (const s of skills) {
  const status = /^\*\*Status:\*\* (.+?)\s*$/m.exec(s.body)?.[1] ?? '';
  if (!status.startsWith('Agent-Executable')) E(`${s.name}: status "${status}" is not Agent-Executable`);
  if (!/pending field audit/.test(status) && !/^## 19\. /m.test(s.body)) E(`${s.name}: audited status but no "## 19." audit addendum`);
}
for (const n of delivery) {
  const b = byName[n]?.body ?? '';
  if (!b.includes('## 19. Agent Execution Addendum — Delivery Completion (v0.6.0)')) E(`${n}: missing v0.6.0 delivery-completion addendum`);
  for (const t of AUDIT_TOKENS) if (!b.includes(t)) E(`${n}: addendum missing ${t}`);
}
const pending = skills.filter((s) => /pending field audit/.test(s.body.split('\n', 4).join('\n'))).map((s) => s.name);
pass.push(`maturity labels: ${skills.length - pending.length} deep-audited, ${pending.length} pending field audit (${pending.join(', ')})`);

// 2. SKILL-MAP lists exactly the canonical skills, with the right family.
const mapRows = [...read('SKILL-MAP.md').matchAll(/^\| ([A-Z]+) \| `\$([a-z0-9-]+)` \|/gm)].map((m) => ({ family: m[1], name: m[2] }));
for (const r of mapRows) {
  if (!byName[r.name]) E(`SKILL-MAP lists unknown skill ${r.name}`);
  else if (byName[r.name].family !== r.family) E(`SKILL-MAP family for ${r.name} is ${r.family}, folder says ${byName[r.name].family}`);
}
for (const s of skills) if (!mapRows.some((r) => r.name === s.name)) E(`SKILL-MAP is missing ${s.name}`);
pass.push('SKILL-MAP matches canonical skills');

// 3. RAG family deep-audit tokens and cross-skill contract (carried over from v0.5.0).
const ragOrder = ['document-ingestion', 'document-processing', 'chunking-strategy', 'metadata-design', 'embedding-selection', 'vector-store-design', 'indexing', 'semantic-retrieval', 'hybrid-retrieval', 'query-rewriting', 'query-routing', 'reranking', 'context-construction', 'grounded-generation', 'citation-grounding', 'rag-evaluation', 'rag-observability', 'agentic-rag'];
for (const n of [...ragOrder, 'rag-architecture']) if (byName[n]?.family !== 'RAG') E(`missing RAG skill ${n}`);
for (const n of ragOrder) {
  const b = byName[n]?.body ?? '';
  for (const t of ['## 19. Deep Audit Addendum', '**Personas:**', '**Mandatory schema:**', '**Execution loop:**', '**Metrics:**', '**Failure modes:**', '**Example:**', '**Gates:**', '**Route:**']) if (!b.includes(t)) E(`${n} missing deep-audit token ${t}`);
}
const rag = read('05_RULES/RAG-CROSS-SKILL-CONTRACT.md');
for (const t of ['source_ids', 'document_ids', 'chunk_ids', 'corpus_id', 'index_id', 'config_id', 'evaluation_dataset_id', 'locators', 'classification', 'license', 'parents', 'next_skill']) if (!rag.includes(t)) E(`RAG contract missing token ${t}`);
if (!rag.includes(ragOrder.join(' -> '))) E('RAG contract canonical route mismatch');
pass.push('RAG family (19) deep-audit tokens and cross-skill contract');

// 4. Spec/change layer: contract, skills, templates, workflow, CLI tests.
for (const f of ['05_RULES/SPEC-CHANGE-CONTRACT.md', '03_WORKFLOWS/change-to-production.md', '04_TEMPLATES/SPEC.md', '09_TOOLS/aipdk.mjs', '09_TOOLS/aipdk.test.mjs', 'PROJECTS/_template/delivery/README.md',
  ...['STATUS', 'proposal', 'spec-delta', 'clarifications', 'gates', 'tasks', 'context', 'design'].map((n) => `04_TEMPLATES/change/${n}.md`)]) if (!exists(f)) E(`missing ${f}`);
for (const n of ['spec-baseline', 'clarify', 'change-proposal', 'change-archive', 'deliver']) if (!byName[n]) E(`missing skill ${n}`);
const flow = read('03_WORKFLOWS/change-to-production.md');
for (const n of ['spec-baseline', 'change-proposal', 'clarify', 'implementation-planning', 'coding', 'code-review', 'testing', 'change-archive']) if (!flow.includes(n)) E(`change-to-production does not route through ${n}`);
const t = spawnSync(process.execPath, ['--test', path.join(KIT, '09_TOOLS', 'aipdk.test.mjs')], { encoding: 'utf8' });
const tests = /ℹ pass (\d+)[\s\S]*?ℹ fail (\d+)/.exec(t.stdout ?? '');
if (t.status !== 0 || !tests) E(`aipdk CLI tests failed:\n${(t.stdout ?? '') + (t.stderr ?? '')}`.slice(0, 3000));
else pass.push(`spec/change contract, templates, workflow; aipdk CLI tests ${tests[1]} passed`);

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
if (plugin.name !== 'ai-product-delivery-kit' || plugin.version !== v) E(`plugin.json identity/version mismatch (${plugin.name} ${plugin.version})`);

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
