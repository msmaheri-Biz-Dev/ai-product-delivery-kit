// Run: node --test 09_TOOLS/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { initRoot, newChange, planFiles, validateChange, validateSpecs, archiveChange, mergeDelta, parseDelta, parseSpec, advanceChange, findRoot, traceRequirements, checkCommitMessage, boardWorkspace, findWorkspace, logOrderProblems, noteChange, readInbox, takeInbox, doneInbox, coordinatorStart, coordinatorCheck, membersAbout, memberActivity, statusTextOf, addInbox, main } from './aipdk.mjs';

const BASE = `# Trips
Code: TRIP

## Purpose
Trips shared by a couple.

## Requirements

### REQ-TRIP-001: List trips
The system SHALL list the member's trips, newest first.
Source: FACT — src/routes/trips.js:10

#### Scenario: Member lists trips
- WHEN a member requests GET /api/trips
- THEN their trips are returned

### REQ-TRIP-002: Delete trip
The system SHALL delete a trip when its owner requests it.
Source: FACT — src/routes/trips.js:88

#### Scenario: Owner deletes
- WHEN the owner sends DELETE /api/trips/1
- THEN the trip is removed

### REQ-TRIP-003: Legacy export
The system SHALL export trips as CSV.
Source: FACT — src/routes/export.js:4

#### Scenario: Export
- WHEN a member requests /api/export
- THEN a CSV is returned

## Coverage gaps
- REQ-TRIP-003 has no test.
`;

const DELTA = `## ADDED Requirements

### REQ-TRIP-004: Share trip
The system SHALL let a member create a read-only share link.
Source: DECISION — proposal add-sharing

#### Scenario: Create link
- WHEN a member requests a share link
- THEN a link is returned

## MODIFIED Requirements

### REQ-TRIP-002: Delete trip
The system SHALL delete a trip only for the exact path /api/trips/:id requested by its owner.
Source: DECISION — D-12

#### Scenario: Extra segment
- WHEN the owner sends DELETE /api/trips/1/Foo
- THEN the response is 404 and nothing is deleted

## REMOVED Requirements

### REQ-TRIP-003: Legacy export
Reason: unused since 2026-08

## RENAMED Requirements
- REQ-TRIP-001: List my trips
`;

function setup() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'aipdk-'));
  const root = initRoot(path.join(dir, 'delivery'));
  fs.mkdirSync(path.join(root, 'specs', 'trips'), { recursive: true });
  fs.writeFileSync(path.join(root, 'specs', 'trips', 'spec.md'), BASE);
  return root;
}
const cdir = (root, id) => path.join(root, 'changes', id);
const write = (root, id, name, text) => fs.writeFileSync(path.join(cdir(root, id), name), text);
const setStage = (root, id, stage) => {
  const p = path.join(cdir(root, id), 'STATUS.md');
  fs.writeFileSync(p, fs.readFileSync(p, 'utf8').replace(/^- Stage:.*$/m, `- Stage: ${stage}`).replace(/^- Risk:.*$/m, '- Risk: medium'));
};

test('base spec validates', () => {
  const root = setup();
  const r = validateSpecs(root);
  assert.deepEqual(r.errors, []);
});

test('fresh scaffold fails validation on placeholders, then passes when filled', () => {
  const root = setup();
  newChange(root, 'add-sharing', { capabilities: ['trips'], date: '2026-09-30' });
  const first = validateChange(root, 'add-sharing');
  assert.ok(first.errors.some((e) => /placeholder|delta has no requirements/.test(e)), first.errors.join('\n'));
  fs.writeFileSync(path.join(cdir(root, 'add-sharing'), 'specs', 'trips', 'spec.md'), DELTA);
  write(root, 'add-sharing', 'proposal.md', '# Proposal\n\n## Why\nOwners want sharing.\n\n## Impact\n- Spec impact: deltas\n');
  assert.deepEqual(validateChange(root, 'add-sharing').errors, []);
});

test('stage rules: blocking clarification, open gate, tasks, evidence', () => {
  const root = setup();
  newChange(root, 'add-sharing', { capabilities: ['trips'] });
  fs.writeFileSync(path.join(cdir(root, 'add-sharing'), 'specs', 'trips', 'spec.md'), DELTA);
  write(root, 'add-sharing', 'proposal.md', '## Why\nx\n\n- Spec impact: deltas\n');
  write(root, 'add-sharing', 'clarifications.md', '- [open] Q1 (BLOCKING): can viewers vote?\n');
  setStage(root, 'add-sharing', 'clarified');
  assert.ok(validateChange(root, 'add-sharing').errors.some((e) => /open BLOCKING Q1/.test(e)));
  write(root, 'add-sharing', 'clarifications.md', '- [resolved] Q1 (BLOCKING): can viewers vote?\n  - Answer: no — owner, 2026-09-30\n');
  assert.deepEqual(validateChange(root, 'add-sharing').errors, []);

  setStage(root, 'add-sharing', 'approved');
  assert.ok(validateChange(root, 'add-sharing').errors.some((e) => /open gate G1/.test(e)));
  write(root, 'add-sharing', 'gates.md', '- [resolved] G1 QUALITY: approved — owner\n- [planned] G2 FATAL: wrong path deletes prod trip — regression test before deploy\n');
  assert.deepEqual(validateChange(root, 'add-sharing').errors, []);

  setStage(root, 'add-sharing', 'planned');
  assert.ok(validateChange(root, 'add-sharing').errors.some((e) => /requires tasks.md/.test(e)));
  planFiles(root, 'add-sharing');
  assert.ok(validateChange(root, 'add-sharing').errors.some((e) => /placeholder/.test(e)));
  write(root, 'add-sharing', 'tasks.md', '## 1. Build\n- [ ] 1.1 share endpoint (REQ-TRIP-004)\n- [ ] 1.2 path guard (REQ-TRIP-002)\n- [ ] 1.3 bogus (REQ-TRIP-999)\n\n## Evidence\n');
  write(root, 'add-sharing', 'context.md', '# Context\n\n## Relevant code\n- src/routes/trips.js — routes\n');
  assert.ok(validateChange(root, 'add-sharing').errors.some((e) => /unknown requirement REQ-TRIP-999/.test(e)));
  write(root, 'add-sharing', 'tasks.md', '## 1. Build\n- [x] 1.1 share endpoint (REQ-TRIP-004)\n- [x] 1.2 path guard (REQ-TRIP-002)\n- [x] 1.3 docs (non-functional)\n\n## Evidence\n');
  assert.deepEqual(validateChange(root, 'add-sharing').errors, []);

  setStage(root, 'add-sharing', 'shipped');
  const e = validateChange(root, 'add-sharing').errors;
  assert.ok(e.some((x) => /Evidence/.test(x)) && e.some((x) => /G2 still planned/.test(x)), e.join('\n'));
});

test('delta references are checked against the base spec', () => {
  const root = setup();
  newChange(root, 'fix-x', { capabilities: ['trips'] });
  fs.writeFileSync(path.join(cdir(root, 'fix-x'), 'specs', 'trips', 'spec.md'),
    DELTA.replace('### REQ-TRIP-004: Share trip', '### REQ-TRIP-001: Share trip').replace('### REQ-TRIP-003: Legacy export\nReason: unused since 2026-08', '### REQ-TRIP-008: Nope'));
  const e = validateChange(root, 'fix-x').errors;
  assert.ok(e.some((x) => /REQ-TRIP-001: ADDED but already exists/.test(x)), e.join('\n'));
  assert.ok(e.some((x) => /REQ-TRIP-008: REMOVED but not in base/.test(x)));
  assert.ok(e.some((x) => /REQ-TRIP-008: REMOVED needs "Reason:"/.test(x)));
});

test('mergeDelta applies ADDED/MODIFIED/REMOVED/RENAMED and keeps trailing sections', () => {
  const m = mergeDelta(BASE, parseDelta(DELTA), 'trips');
  assert.deepEqual(m.plan, ['trips: MODIFIED REQ-TRIP-002', 'trips: REMOVED REQ-TRIP-003', 'trips: RENAMED REQ-TRIP-001 → List my trips', 'trips: ADDED REQ-TRIP-004']);
  assert.match(m.text, /### REQ-TRIP-001: List my trips\nThe system SHALL list/);
  assert.match(m.text, /exact path \/api\/trips\/:id/);
  assert.doesNotMatch(m.text, /### REQ-TRIP-003/);
  assert.ok(m.text.indexOf('### REQ-TRIP-004') < m.text.indexOf('## Coverage gaps'));
  assert.ok(m.text.indexOf('### REQ-TRIP-002') < m.text.indexOf('### REQ-TRIP-004'));
});

test('archive: dry run, refuses unshipped, applies and moves; new capability is created', () => {
  const root = setup();
  newChange(root, 'add-sharing', { capabilities: ['trips', 'share-links'] });
  const d = cdir(root, 'add-sharing');
  fs.writeFileSync(path.join(d, 'specs', 'trips', 'spec.md'), DELTA);
  fs.writeFileSync(path.join(d, 'specs', 'share-links', 'spec.md'), '# Share links\nCode: SHARE\n\n## Purpose\nRead-only links.\n\n## ADDED Requirements\n\n### REQ-SHARE-001: Expiry\nThe system SHALL expire links after 7 days.\nSource: DECISION — D-13\n\n#### Scenario: Old link\n- WHEN a link older than 7 days is opened\n- THEN 410 is returned\n');
  write(root, 'add-sharing', 'proposal.md', '## Why\nx\n\n- Spec impact: deltas\n');
  write(root, 'add-sharing', 'gates.md', '- [resolved] G1 QUALITY: ok\n');
  write(root, 'add-sharing', 'tasks.md', '- [x] 1.1 all (REQ-TRIP-004, REQ-SHARE-001)\n\n## Evidence\n- pnpm check: 212 passed\n');
  write(root, 'add-sharing', 'context.md', '## Goal\nShare trips.\n');
  assert.throws(() => archiveChange(root, 'add-sharing'), /requires "shipped"/);
  setStage(root, 'add-sharing', 'shipped');
  assert.deepEqual(validateChange(root, 'add-sharing').errors, []);
  const dry = archiveChange(root, 'add-sharing', { date: '2026-09-30' });
  assert.ok(dry.plan.includes('share-links: CREATE spec'));
  assert.ok(fs.existsSync(d), 'dry run must not move');
  archiveChange(root, 'add-sharing', { apply: true, date: '2026-09-30' });
  assert.ok(!fs.existsSync(d));
  const arch = path.join(root, 'changes', 'archive', '2026-09-30-add-sharing');
  assert.match(fs.readFileSync(path.join(arch, 'STATUS.md'), 'utf8'), /- Stage: archived/);
  assert.match(fs.readFileSync(path.join(root, 'specs', 'share-links', 'spec.md'), 'utf8'), /Code: SHARE[\s\S]*## Requirements[\s\S]*### REQ-SHARE-001/);
  assert.deepEqual(validateSpecs(root).errors, []);
});

test('abandon moves without touching specs', () => {
  const root = setup();
  newChange(root, 'try-thing', { capabilities: ['trips'] });
  archiveChange(root, 'try-thing', { apply: true, abandon: true, date: '2026-09-30' });
  assert.equal(fs.readFileSync(path.join(root, 'specs', 'trips', 'spec.md'), 'utf8'), BASE);
  assert.match(fs.readFileSync(path.join(root, 'changes', 'archive', '2026-09-30-try-thing', 'STATUS.md'), 'utf8'), /abandoned/);
});

test('CRLF base specs keep CRLF after merge', () => {
  const m = mergeDelta(BASE.replace(/\n/g, '\r\n'), parseDelta(DELTA), 'trips');
  assert.ok(!/[^\r]\n/.test(m.text));
});

test('CLI: list and validate exit codes', () => {
  const root = setup();
  const out = [];
  assert.equal(main(['new', 'fix-y', '--capability', 'trips', '--root', root], root, (s) => out.push(s)), 0);
  assert.equal(main(['validate', '--root', root], root, (s) => out.push(s)), 1);
  assert.equal(main(['list', '--root', root], root, (s) => out.push(s)), 0);
  assert.ok(out.some((l) => /^fix-y\s+proposed/.test(l)), out.join('\n'));
  assert.equal(main(['bogus', '--root', root], root, () => {}), 2);
});

test('token budgets: context, proposal, STATUS log, spec size; override and --strict', () => {
  const root = setup();
  newChange(root, 'big-change', { capabilities: ['trips'] });
  fs.writeFileSync(path.join(cdir(root, 'big-change'), 'specs', 'trips', 'spec.md'), DELTA);
  write(root, 'big-change', 'proposal.md', '## Why\nx\n\n- Spec impact: deltas\n');
  write(root, 'big-change', 'context.md', '## Relevant code\n' + 'src/file.js — why it matters\n'.repeat(260));
  const log = Array.from({ length: 14 }, (_, i) => `- 2026-09-${String(i + 1).padStart(2, '0')} proposed — step ${i}`).join('\n');
  const sp = path.join(cdir(root, 'big-change'), 'STATUS.md');
  fs.writeFileSync(sp, fs.readFileSync(sp, 'utf8').replace(/## Log[\s\S]*$/, `## Log\n${log}\n`));
  let w = validateChange(root, 'big-change').warnings.join('\n');
  assert.match(w, /context\.md ~\d+ tokens exceeds the budget of 1500/);
  assert.match(w, /STATUS\.md log has 14 lines \(budget 12\)/);
  const out = [];
  assert.equal(main(['validate', 'big-change', '--strict', '--root', root], root, (l) => out.push(l)), 1, 'strict turns budget warnings into errors');
  fs.writeFileSync(path.join(root, 'aipdk.json'), JSON.stringify({ budgets: { contextTokens: 5000, statusLogLines: 20 } }));
  w = validateChange(root, 'big-change').warnings.join('\n');
  assert.doesNotMatch(w, /context\.md .* exceeds/);
  assert.doesNotMatch(w, /STATUS\.md log/);
  // spec size
  const many = Array.from({ length: 26 }, (_, i) => `### REQ-TRIP-${String(i + 1).padStart(3, '0')}: R${i}\nThe system SHALL do ${i}.\nSource: FACT — x\n\n#### Scenario: s\n- WHEN a\n- THEN b\n`).join('\n');
  fs.writeFileSync(path.join(root, 'specs', 'trips', 'spec.md'), `# Trips\nCode: TRIP\n\n## Requirements\n\n${many}`);
  fs.rmSync(path.join(root, 'aipdk.json'));
  assert.match(validateSpecs(root).warnings.join('\n'), /26 requirements exceed the budget of 25/);
});

test('v0.8.1: blank lines after headings parse; init keeps empty folders', () => {
  const root = setup();
  assert.ok(fs.existsSync(path.join(root, 'specs', '.gitkeep')) && fs.existsSync(path.join(root, 'changes', 'archive', '.gitkeep')));
  const spaced = BASE.replace(/^(#{1,4} .*)$/gm, '$1\n').replace(/^Code: TRIP$/m, '\nCode: TRIP');
  fs.writeFileSync(path.join(root, 'specs', 'trips', 'spec.md'), spaced);
  const r = validateSpecs(root);
  assert.deepEqual(r.errors, []);
  assert.equal(parseSpec(spaced).reqs.length, 3);
});

test('v0.8.1: new --no-spec-impact --risk --light; light change needs no context.md', () => {
  const root = setup();
  newChange(root, 'refactor-x', { capabilities: ['trips'], noSpecImpact: true, risk: 'low', light: true });
  const d = cdir(root, 'refactor-x');
  assert.ok(!fs.existsSync(path.join(d, 'specs')), 'no delta files for a behavior-preserving change');
  assert.match(fs.readFileSync(path.join(d, 'proposal.md'), 'utf8'), /- Spec impact: none — </);
  assert.match(fs.readFileSync(path.join(d, 'proposal.md'), 'utf8'), /- Capabilities: trips/);
  const st = fs.readFileSync(path.join(d, 'STATUS.md'), 'utf8');
  assert.match(st, /- Risk: low/); assert.match(st, /- Size: light/);
  assert.deepEqual(planFiles(root, 'refactor-x'), ['tasks.md']);
  write(root, 'refactor-x', 'proposal.md', '## Why\nx\n\n- Spec impact: none — same queries, new library\n');
  write(root, 'refactor-x', 'gates.md', '- [resolved] G1 QUALITY: ok\n');
  write(root, 'refactor-x', 'tasks.md', '- [ ] 1.1 swap library (REQ-TRIP-001)\n\n## Evidence\n');
  setStage(root, 'refactor-x', 'planned');
  assert.deepEqual(validateChange(root, 'refactor-x').errors, []);
});

test('v0.8.1: advance checks the stage being entered and needs a reason to go back', () => {
  const root = setup();
  newChange(root, 'fix-z', { capabilities: ['trips'] });
  fs.writeFileSync(path.join(cdir(root, 'fix-z'), 'specs', 'trips', 'spec.md'), DELTA);
  write(root, 'fix-z', 'proposal.md', '## Why\nx\n\n- Spec impact: deltas\n');
  write(root, 'fix-z', 'gates.md', '- [open] G1 QUALITY: approval\n');
  const sp = path.join(cdir(root, 'fix-z'), 'STATUS.md');
  fs.writeFileSync(sp, fs.readFileSync(sp, 'utf8').replace(/^- Risk:.*$/m, '- Risk: medium'));
  assert.equal(advanceChange(root, 'fix-z', 'clarified', { date: '2026-10-01' }).to, 'clarified');
  assert.throws(() => advanceChange(root, 'fix-z', 'approved'), /cannot enter "approved"[\s\S]*open gate G1/);
  assert.match(fs.readFileSync(sp, 'utf8'), /- Stage: clarified/, 'refused advance leaves STATUS untouched');
  write(root, 'fix-z', 'gates.md', '- [resolved] G1 QUALITY: approved — owner\n');
  advanceChange(root, 'fix-z', 'approved');
  // planned: tasks cite requirement ids without the REQ- prefix -> refused (the field-test case)
  planFiles(root, 'fix-z');
  write(root, 'fix-z', 'tasks.md', '- [ ] 1.1 guard (TRIP-002)\n\n## Evidence\n');
  write(root, 'fix-z', 'context.md', '## Relevant code\n- src/x.js\n');
  assert.throws(() => advanceChange(root, 'fix-z', 'planned'), /cite a requirement id/);
  assert.throws(() => advanceChange(root, 'fix-z', 'proposed'), /--reason/);
  advanceChange(root, 'fix-z', 'proposed', { reason: 'owner reopened scope' });
  assert.match(fs.readFileSync(sp, 'utf8'), /moved back: owner reopened scope/);
  const out = [];
  assert.equal(main(['validate', 'fix-z', '--for', 'approved', '--root', root], root, (l) => out.push(l)), 0);
});

test('v0.9.0: AIPDK_ROOT and a clear error for a wrong root', () => {
  const root = setup();
  assert.equal(findRoot(os.tmpdir(), undefined, { AIPDK_ROOT: root }), root);
  assert.throws(() => findRoot(os.tmpdir(), path.join(root, 'changes', 'nope')), /not a delivery root/);
});

test('v0.9.0: archive moves first; a locked folder leaves everything unchanged', () => {
  const root = setup();
  newChange(root, 'add-sharing', { capabilities: ['trips'] });
  const d = cdir(root, 'add-sharing');
  fs.writeFileSync(path.join(d, 'specs', 'trips', 'spec.md'), DELTA);
  write(root, 'add-sharing', 'proposal.md', '## Why\nx\n\n- Spec impact: deltas\n');
  write(root, 'add-sharing', 'gates.md', '- [resolved] G1 QUALITY: ok\n');
  write(root, 'add-sharing', 'tasks.md', '- [x] 1.1 all (REQ-TRIP-004)\n\n## Evidence\n- ok\n');
  write(root, 'add-sharing', 'context.md', '## Goal\nx\n');
  setStage(root, 'add-sharing', 'shipped');
  const specBefore = fs.readFileSync(path.join(root, 'specs', 'trips', 'spec.md'), 'utf8');
  const real = fs.renameSync;
  fs.renameSync = () => { const e = new Error('locked'); e.code = 'EPERM'; throw e; };
  try { assert.throws(() => archiveChange(root, 'add-sharing', { apply: true, date: '2026-10-01' }), /nothing was changed/); }
  finally { fs.renameSync = real; }
  assert.equal(fs.readFileSync(path.join(root, 'specs', 'trips', 'spec.md'), 'utf8'), specBefore);
  assert.match(fs.readFileSync(path.join(d, 'STATUS.md'), 'utf8'), /- Stage: shipped/);
  archiveChange(root, 'add-sharing', { apply: true, date: '2026-10-01' });
  assert.match(fs.readFileSync(path.join(root, 'specs', 'trips', 'spec.md'), 'utf8'), /REQ-TRIP-004/);
});

test('v0.9.0: advance --next; warnings for a large light change and a missing security gate', () => {
  const root = setup();
  newChange(root, 'restyle-all', { capabilities: ['trips'], noSpecImpact: true, light: true, risk: 'low' });
  write(root, 'restyle-all', 'proposal.md', '## Why\nx\n\n## What changes\n- a\n- b\n- c\n- d\n- e\n\n## Impact\n- Spec impact: none — restyle only\n- Security / privacy: shows partner email on the list\n');
  write(root, 'restyle-all', 'tasks.md', Array.from({ length: 9 }, (_, i) => `- [ ] 1.${i + 1} t (non-functional)`).join('\n') + '\n\n## Evidence\n');
  const w = validateChange(root, 'restyle-all').warnings.join('\n');
  assert.match(w, /Size: light but 9 tasks \/ 5 behavior changes/);
  assert.match(w, /no security gate/);
  advanceChange(root, 'restyle-all', 'clarified', { next: 'owner approves the prototype' });
  assert.match(fs.readFileSync(path.join(cdir(root, 'restyle-all'), 'STATUS.md'), 'utf8'), /- Next: owner approves the prototype/);
});

test('v0.9.0: trace finds requirements without tests; exemptions count', () => {
  const root = setup();
  const app = path.dirname(root);
  fs.mkdirSync(path.join(app, 'test'), { recursive: true });
  fs.writeFileSync(path.join(app, 'test', 'trips.test.mjs'), "test('REQ-TRIP-001: lists trips', () => {});\n// REQ-TRIP-002\n");
  let t = traceRequirements(root);
  assert.deepEqual(t.uncovered.map((r) => r.id), ['REQ-TRIP-003']);
  fs.writeFileSync(path.join(root, 'test-exemptions.md'), '- REQ-TRIP-003: export is manual-only — owner, 2026-10-01\n');
  t = traceRequirements(root);
  assert.equal(t.uncovered.length, 0);
  assert.equal(main(['trace', '--strict', '--root', root], root, () => {}), 0);
});

test('v0.9.0: check-commit requires a known change or an allowed no-change reason', () => {
  const root = setup();
  newChange(root, 'fix-y', { capabilities: ['trips'] });
  assert.ok(checkCommitMessage(root, 'Trip: fix y\n\nchange: fix-y\n').ok);
  assert.ok(checkCommitMessage(root, 'Docs: typo\n\nno-change: typo\n').ok);
  assert.ok(checkCommitMessage(root, "Merge branch 'trip/dev'\n").ok);
  assert.equal(checkCommitMessage(root, 'Trip: something\n').ok, false);
  assert.match(checkCommitMessage(root, 'x\n\nchange: nope\n').reason, /neither active nor archived/);
  assert.equal(main(['check-commit', '--message', 'x\n\nchange: fix-y', '--root', root], root, () => {}), 0);
});

test('v0.9.1: an app folder is accepted as root; trace --change limits to its capabilities', () => {
  const root = setup();
  const app = path.dirname(root);
  assert.equal(path.basename(root), 'delivery');
  assert.equal(findRoot(os.tmpdir(), app), root);
  fs.mkdirSync(path.join(root, 'specs', 'other'), { recursive: true });
  fs.writeFileSync(path.join(root, 'specs', 'other', 'spec.md'), BASE.replace('# Trips', '# Other').replace('Code: TRIP', 'Code: OTH').replace(/REQ-TRIP-/g, 'REQ-OTH-'));
  newChange(root, 'touch-trips', { capabilities: ['trips'], noSpecImpact: true });
  const all = traceRequirements(root);
  const scoped = traceRequirements(root, { change: 'touch-trips' });
  assert.ok(all.rows.some((r) => r.cap === 'other'));
  assert.ok(scoped.rows.length > 0 && scoped.rows.every((r) => r.cap === 'trips'));
  assert.throws(() => traceRequirements(root, { change: 'nope' }), /no such change/);
});

test('v0.9.2: advance without --next writes the usual next step; tasks without a trace step warn', () => {
  const root = setup();
  newChange(root, 'move-y', { capabilities: ['trips'], noSpecImpact: true, risk: 'low' });
  write(root, 'move-y', 'proposal.md', '## Why\nx\n\n## What changes\n- a\n\n## Impact\n- Spec impact: none — refactor\n- Security / privacy: none\n');
  advanceChange(root, 'move-y', 'clarified', { next: 'owner answers Q1' });
  write(root, 'move-y', 'gates.md', '- [resolved] G1 QUALITY: approved — owner\n');
  advanceChange(root, 'move-y', 'approved');
  const status = fs.readFileSync(path.join(cdir(root, 'move-y'), 'STATUS.md'), 'utf8');
  assert.match(status, /- Next: write tasks\.md and context\.md/);
  assert.doesNotMatch(status, /owner answers Q1/);
  write(root, 'move-y', 'tasks.md', '- [ ] 1.1 move (REQ-TRIP-001)\n\n## Evidence\n');
  write(root, 'move-y', 'context.md', '# Context\nThe trips route.\n');
  const w = validateChange(root, 'move-y', { asStage: 'planned' }).warnings.join('\n');
  assert.match(w, /no `aipdk trace --change <id>` step/);
  write(root, 'move-y', 'tasks.md', '- [ ] 1.1 move (REQ-TRIP-001)\n- [ ] 1.2 `aipdk trace --change move-y` clean (non-functional)\n\n## Evidence\n');
  assert.doesNotMatch(validateChange(root, 'move-y', { asStage: 'planned' }).warnings.join('\n'), /trace --change/);
});

test('v0.10.0: board shows every member, its git state and cross-member blocks', () => {
  const ws = fs.mkdtempSync(path.join(os.tmpdir(), 'aipdk-ws-'));
  const mk = (name) => {
    const tree = path.join(ws, name);
    fs.mkdirSync(tree);
    const root = initRoot(path.join(tree, 'app', 'delivery'));
    return { tree, root };
  };
  const shared = mk('shared'), trip = mk('trip');
  newChange(shared.root, 'theme-layer', { noSpecImpact: true, risk: 'low' });
  newChange(trip.root, 'use-theme', { noSpecImpact: true, risk: 'low', dependsOn: ['shared/theme-layer'] });
  newChange(trip.root, 'other', { noSpecImpact: true, risk: 'low', dependsOn: ['movie/x'] });
  fs.writeFileSync(path.join(ws, 'aipdk-workspace.json'), JSON.stringify({ name: 'Ma', members: [
    { name: 'shared', worktree: 'shared', root: 'app/delivery' },
    { name: 'trip', worktree: 'trip', root: 'app/delivery' },
    { name: 'movie', worktree: 'movie', root: 'app/delivery' },
  ] }));
  const f = findWorkspace(path.join(trip.tree, 'app'));
  assert.equal(f, path.join(ws, 'aipdk-workspace.json'));
  let b = boardWorkspace(f, { gitInfo: false });
  const t = b.members.find((m) => m.name === 'trip');
  assert.deepEqual(t.changes.find((c) => c.id === 'use-theme').blockedBy, ['shared/theme-layer (proposed)']);
  assert.match(t.changes.find((c) => c.id === 'other').blockedBy[0], /movie\/x \(not found\)/);
  assert.match(b.members.find((m) => m.name === 'movie').problems[0], /worktree missing/);
  fs.mkdirSync(path.join(shared.root, 'changes', 'archive', '2026-10-02-theme-layer'), { recursive: true });
  fs.rmSync(path.join(shared.root, 'changes', 'theme-layer'), { recursive: true });
  b = boardWorkspace(f, { gitInfo: false });
  assert.deepEqual(b.members.find((m) => m.name === 'trip').changes.find((c) => c.id === 'use-theme').blockedBy, []);
  const lines = [];
  assert.equal(main(['board'], trip.tree, (l) => lines.push(l)), 0);
  assert.match(lines.join('\n'), /other  proposed  0\/0  BLOCKED by movie\/x/);
});

test('v0.10.1: a STATUS log that goes back in stage without "moved back" warns', () => {
  const ok = '## Log\n\n- 2026-10-02 proposed — scaffolded\n- 2026-10-02 (none) — baseline\n- 2026-10-02 planned — from approved (aipdk advance)\n- 2026-10-02 implementing — from planned (aipdk advance)\n- 2026-10-02 planned — moved back: plan was wrong (aipdk advance)\n';
  assert.deepEqual(logOrderProblems(ok), []);
  const bad = '## Log\n\n- 2026-10-02 planned — from approved (aipdk advance)\n- 2026-10-02 verifying — code done (coding)\n- 2026-10-02 implementing — from planned (aipdk advance)\n- 2026-10-02 verifying — from implementing (aipdk advance)\n';
  assert.deepEqual(logOrderProblems(bad), ['"implementing" after "verifying"']);
  const root = setup();
  newChange(root, 'x-y', { noSpecImpact: true, risk: 'low' });
  const sp = path.join(cdir(root, 'x-y'), 'STATUS.md');
  fs.writeFileSync(sp, fs.readFileSync(sp, 'utf8').replace(/## Log[\s\S]*$/, bad));
  assert.match(validateChange(root, 'x-y').warnings.join('\n'), /log goes back in stage/);
});

test('v0.10.3: board lists what waits on the owner in full; note updates Next without a stage change', () => {
  const ws = fs.mkdtempSync(path.join(os.tmpdir(), 'aipdk-ws-'));
  const root = initRoot(path.join(ws, 'coach', 'delivery'));
  newChange(root, 'theme', { noSpecImpact: true, risk: 'low' });
  write(root, 'theme', 'clarifications.md', '# Clarifications\n- [open] Q1 (MATERIAL): Where does the picker go? Options: a) settings; b) header. Recommend a.\n- [resolved] Q2 (NON-BLOCKING): old\n  - Assumption: x\n');
  fs.writeFileSync(path.join(ws, 'aipdk-workspace.json'), JSON.stringify({ members: [{ name: 'coach', worktree: 'coach', root: 'delivery' }] }));
  const lines = [];
  main(['board', '--questions'], ws, (l) => lines.push(l));
  const outText = lines.join('\n');
  assert.match(outText, /WAITING ON OWNER: 1 open question\(s\), 1 open gate\(s\)/);
  assert.match(outText, /Q1 \(MATERIAL\): Where does the picker go\? Options: a\) settings; b\) header\. Recommend a\./);
  assert.match(outText, /G1 QUALITY: proposal and spec deltas approved by owner/);
  assert.doesNotMatch(outText, /Q2/);
  assert.match(outText, /2 item\(s\) wait for the owner/);
  noteChange(root, 'theme', { next: 'deployed v1; owner check pending', log: 'deployed v1', date: '2026-10-03' });
  const st = fs.readFileSync(path.join(cdir(root, 'theme'), 'STATUS.md'), 'utf8');
  assert.match(st, /- Stage: proposed/);
  assert.match(st, /- Next: deployed v1; owner check pending/);
  assert.match(st, /- 2026-10-03 proposed — deployed v1 \(aipdk note\)/);
});

test('v0.10.4: owner inbox — board shows new requests; take moves one to Taken with its change', () => {
  const ws = fs.mkdtempSync(path.join(os.tmpdir(), 'aipdk-ws-'));
  initRoot(path.join(ws, 'trip', 'delivery'));
  fs.writeFileSync(path.join(ws, 'aipdk-workspace.json'), JSON.stringify({ members: [{ name: 'trip', worktree: 'trip', root: 'delivery' }] }));
  const inbox = path.join(ws, 'INBOX.md');
  fs.writeFileSync(inbox, '# Inbox\n<!-- format -->\n\n## New\n- [bug] trip: veto is ignored when a trip is created\n  seen on 2026-10-03 on the phone\n- [feature] planner: weekly summary\n- make the login page faster\n\n## Taken\n\n## Done\n');
  let it = readInbox(inbox);
  assert.equal(it.New.length, 3);
  assert.deepEqual([it.New[0].type, it.New[0].member, it.New[1].member, it.New[2].member], ['bug', 'trip', 'planner', null]);
  assert.match(it.New[0].raw, /seen on 2026-10-03/);
  const lines = [];
  main(['board'], ws, (l) => lines.push(l));
  assert.match(lines.join('\n'), /INBOX: 3 new request\(s\)/);
  takeInbox(inbox, 1, { change: 'trip/fix-veto-ignored', date: '2026-10-03' });
  it = readInbox(inbox);
  assert.equal(it.New.length, 2);
  assert.equal(it.Taken.length, 1);
  assert.match(it.Taken[0].raw, /veto is ignored when a trip is created → trip\/fix-veto-ignored \(2026-10-03\)/);
  assert.match(it.Taken[0].raw, /\n  seen on 2026-10-03 on the phone/, 'details move with the item');
  assert.equal(fs.readFileSync(inbox, 'utf8').match(/seen on 2026-10-03/g).length, 1);
  assert.throws(() => takeInbox(inbox, 5, { change: 'x/y' }), /no New item #5/);
  const out2 = [];
  assert.equal(main(['inbox'], ws, (l) => out2.push(l)), 0);
  assert.match(out2.join('\n'), /2 new, 1 taken, 0 done/);
});

test('v0.10.5: an unindented line under an inbox item is its detail, not lost', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'aipdk-inbox-'));
  const f = path.join(dir, 'INBOX.md');
  fs.writeFileSync(f, '## New\n- [feature] planner: routines\nwhen a task is a routine, show it in its own tab\n\n- [bug] trip: veto\n## Taken\n');
  const it = readInbox(f);
  assert.equal(it.New.length, 2);
  assert.match(it.New[0].raw, /routines\nwhen a task is a routine/);
  takeInbox(f, 1, { change: 'planner/routines', date: '2026-10-03' });
  assert.match(readInbox(f).Taken[0].raw, /→ planner\/routines \(2026-10-03\)\nwhen a task is a routine/);
  assert.doesNotMatch(fs.readFileSync(f, 'utf8').split('## Taken')[0], /when a task is a routine/);
});

test('v0.10.6: one coordinator per workspace — the newest session takes over, the older one is told to retire', () => {
  const ws = fs.mkdtempSync(path.join(os.tmpdir(), 'aipdk-ws-'));
  const f = path.join(ws, 'aipdk-workspace.json');
  fs.writeFileSync(f, JSON.stringify({ members: [] }));
  const a = coordinatorStart(f, { now: '2026-10-03T12:00:00Z' });
  assert.equal(coordinatorCheck(f, a.token).current, true);
  const b = coordinatorStart(f, { now: '2026-10-03T13:00:00Z' });
  assert.equal(b.previous.token, a.token);
  const old = coordinatorCheck(f, a.token);
  assert.equal(old.current, false);
  assert.match(old.reason, new RegExp(`superseded by coordinator ${b.token}`));
  assert.equal(coordinatorCheck(f, b.token).current, true);
  const lines = [];
  assert.equal(main(['coordinator', 'check', a.token], ws, (l) => lines.push(l)), 3);
  assert.match(lines.join('\n'), /RETIRE: superseded/);
  assert.equal(main(['coordinator', 'check', b.token], ws, () => {}), 0);
});

test('v0.10.7: board warns without a coordinator lock and lists planned gates the owner still has to approve', () => {
  const ws = fs.mkdtempSync(path.join(os.tmpdir(), 'aipdk-ws-'));
  const root = initRoot(path.join(ws, 'planner', 'delivery'));
  newChange(root, 'repeat', { noSpecImpact: true, risk: 'low' });
  write(root, 'repeat', 'gates.md', '- [resolved] G1 QUALITY: proposal approved by owner\n- [planned] G2 QUALITY: post-code screenshots approved by owner before ship\n- [planned] G3 FATAL: regression test before deploy\n');
  const f = path.join(ws, 'aipdk-workspace.json');
  fs.writeFileSync(f, JSON.stringify({ members: [{ name: 'planner', worktree: 'planner', root: 'delivery' }] }));
  let lines = [];
  main(['board', '--questions'], ws, (l) => lines.push(l));
  let t = lines.join('\n');
  assert.match(t, /NO COORDINATOR LOCK/);
  assert.match(t, /LATER FOR OWNER \(planned\): G2\n/);
  assert.match(t, /G2 QUALITY: post-code screenshots approved by owner before ship/);
  assert.doesNotMatch(t, /G3 FATAL/);
  coordinatorStart(f, { now: '2026-10-03T12:00:00Z' });
  lines = [];
  main(['board'], ws, (l) => lines.push(l));
  t = lines.join('\n');
  assert.doesNotMatch(t, /NO COORDINATOR LOCK/);
  assert.match(t, /LATER FOR OWNER \(planned\): G2 — show them with: board --questions/);
});

test('v0.10.7: an open MATERIAL question blocks clarified; done tasks at planned warn', () => {
  const root = setup();
  newChange(root, 'add-sharing', { capabilities: ['trips'] });
  fs.writeFileSync(path.join(cdir(root, 'add-sharing'), 'specs', 'trips', 'spec.md'), DELTA);
  write(root, 'add-sharing', 'proposal.md', '## Why\nx\n\n- Spec impact: deltas\n');
  write(root, 'add-sharing', 'clarifications.md', '- [open] Q8 (MATERIAL): login name of the admin?\n');
  setStage(root, 'add-sharing', 'clarified');
  assert.ok(validateChange(root, 'add-sharing').errors.some((e) => /open MATERIAL Q8/.test(e)));
  write(root, 'add-sharing', 'clarifications.md', '- [resolved] Q8 (MATERIAL): login name of the admin?\n  - Answer: admin — owner, 2026-10-03\n');
  write(root, 'add-sharing', 'gates.md', '- [resolved] G1 QUALITY: approved — owner\n');
  setStage(root, 'add-sharing', 'planned');
  planFiles(root, 'add-sharing');
  write(root, 'add-sharing', 'tasks.md', '## 1. Build\n- [x] 1.1 share endpoint (REQ-TRIP-004)\n- [ ] 1.2 path guard (REQ-TRIP-002)\n\n## Evidence\n');
  write(root, 'add-sharing', 'context.md', '# Context\n\n## Relevant code\n- src/routes/trips.js — routes\n');
  const r = validateChange(root, 'add-sharing');
  assert.deepEqual(r.errors, []);
  assert.ok(r.warnings.some((w) => /1 task\(s\) done but stage is still planned/.test(w)), r.warnings.join('\n'));
});

test('v0.10.8: board flags a member whose uncommitted work has stood still, and a shipped change not archived', () => {
  const ws = fs.mkdtempSync(path.join(os.tmpdir(), 'aipdk-ws-'));
  const tree = path.join(ws, 'planner');
  const root = initRoot(path.join(tree, 'delivery'));
  newChange(root, 'repeat', { noSpecImpact: true, risk: 'low' });
  setStage(root, 'repeat', 'shipped');
  const g = (...args) => execFileSync('git', ['-C', tree, ...args], { stdio: 'ignore', env: { ...process.env, GIT_AUTHOR_DATE: '2026-10-03T06:00:00Z', GIT_COMMITTER_DATE: '2026-10-03T06:00:00Z' } });
  g('init', '-q'); g('add', '-A'); g('-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-qm', 'x');
  const wip = path.join(tree, 'wip.txt');
  fs.writeFileSync(wip, 'x');
  const at = new Date('2026-10-03T06:50:00Z');
  fs.utimesSync(wip, at, at);
  const f = path.join(ws, 'aipdk-workspace.json');
  fs.writeFileSync(f, JSON.stringify({ members: [{ name: 'planner', worktree: 'planner', root: 'delivery' }] }));
  const late = boardWorkspace(f, { now: Date.parse('2026-10-03T13:25:00Z') });
  assert.equal(late.members[0].idleMinutes, 395);
  const soon = boardWorkspace(f, { now: Date.parse('2026-10-03T07:10:00Z') });
  assert.equal(soon.members[0].idleMinutes, 20);
  const lines = [];
  main(['board'], ws, (l) => lines.push(l));
  const t = lines.join('\n');
  assert.match(t, /STALLED\? 1 uncommitted file\(s\), no activity for \d+h \d+m/);
  assert.match(t, /shipped but not archived — a worker runs: aipdk archive repeat --apply/);
});

test('v0.10.10: inbox done moves Taken items to the real Done heading, never into the guide comment', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'aipdk-inbox-'));
  const f = path.join(dir, 'INBOX.md');
  fs.writeFileSync(f, '# Inbox\n<!-- items go to Taken and then to Done when archived -->\n\n## New\n\n## Taken\n- [bug] trip: veto → trip/fix-veto (2026-10-03)\n  detail line\n- [feature] a: x → several: a/one, b/two (2026-10-03)\n\n## Done\n- [change] old → x/y (2026-10-01) — archived 2026-10-02\n');
  doneInbox(f, 'trip/fix-veto', { date: '2026-10-07' });
  doneInbox(f, 'b/two', { note: 'archived 2026-10-07 (deployed b 123)' });
  const it = readInbox(f);
  assert.equal(it.Taken.length, 0);
  assert.equal(it.Done.length, 3);
  assert.match(it.Done.map((d) => d.raw).join('\n'), /fix-veto \(2026-10-03\) — archived 2026-10-07\n  detail line/);
  assert.match(it.Done.map((d) => d.raw).join('\n'), /b\/two \(2026-10-03\) — archived 2026-10-07 \(deployed b 123\)/);
  assert.match(fs.readFileSync(f, 'utf8'), /<!-- items go to Taken and then to Done when archived -->/, 'guide comment untouched');
  assert.throws(() => doneInbox(f, 'nope/none'), /no Taken item matches/);
});

test('voice shaping gets the members from the workspace file the CLI passes around (a path, not an object)', () => {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'aipdk-ws-')), 'aipdk-workspace.json');
  fs.writeFileSync(file, JSON.stringify({ members: [{ name: 'planner', about: 'tasks and calendar', worktree: 'p' }, { name: 'trip', worktree: 't' }] }));
  assert.deepEqual(membersAbout(file), [{ name: 'planner', about: 'tasks and calendar' }, { name: 'trip', about: '' }]);
});

test('telegram status: laid out as the pane, active members from transcripts, every line right to left', () => {
  const ws = fs.mkdtempSync(path.join(os.tmpdir(), 'aipdk-st-'));
  for (const name of ['planner', 'trip']) {
    const root = initRoot(path.join(ws, name, 'app', 'delivery'));
    if (name === 'planner') newChange(root, 'add-voice', { noSpecImpact: true, risk: 'low' });
  }
  const f = path.join(ws, 'aipdk-workspace.json');
  fs.writeFileSync(f, JSON.stringify({ name: 'Ma', inbox: 'INBOX.md', members: [
    { name: 'planner', worktree: 'planner', root: 'app/delivery' },
    { name: 'trip', worktree: 'trip', root: 'app/delivery' },
  ] }));
  addInbox(path.join(ws, 'INBOX.md'), '[change] planner: گزینهٔ مشترک در تقویم');

  // a coordinator session in the workspace folder with a planner worker that wrote just now
  const projectsDir = fs.mkdtempSync(path.join(os.tmpdir(), 'aipdk-proj-'));
  const coord = path.join(projectsDir, path.resolve(ws).replace(/[^a-zA-Z0-9]/g, '-'));
  fs.mkdirSync(path.join(coord, 's1', 'subagents'), { recursive: true });
  fs.writeFileSync(path.join(coord, 's1.jsonl'), '{}\n');
  fs.writeFileSync(path.join(coord, 's1', 'subagents', 'a1.jsonl'), '{}\n');
  fs.writeFileSync(path.join(coord, 's1', 'subagents', 'a1.meta.json'), JSON.stringify({ description: 'Planner voice spike run' }));
  assert.deepEqual(memberActivity(f, { projectsDir }), { planner: 'Planner voice spike run' });
  assert.deepEqual(memberActivity(f, { projectsDir, now: Date.now() + 11 * 60000 }), {}, 'older than 10 minutes is not active');

  const text = statusTextOf(f, { projectsDir, limits: { session: { pct: 0.36, level: 'ok' }, weekly: { pct: 0.88, level: 'warn' } } });
  assert.match(text, /مصرف ۵ ساعته ۳۶٪ · هفتگی ۸۸٪ ⚠️/);
  assert.match(text, /🟢 در حال کار\n• اپ planner — Planner voice spike run\n   تغییر add-voice · پیشنهاد/);
  assert.match(text, /📥 صندوق\n• تغییر · planner: گزینهٔ مشترک در تقویم/);
  assert.match(text, /⚪ بی‌کار: trip/);
  assert.doesNotMatch(text, /بدون پیشرفت/);
  for (const line of text.split('\n').filter((l) => l.trim())) assert.doesNotMatch(line.trim(), /^[A-Za-z0-9[]/, `starts left to right: ${line}`);
});
