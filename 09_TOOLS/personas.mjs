// Parses persona assignments out of canonical skills. Used by validate.mjs.
export const PERSONAS = ['Product Manager', 'Business Analyst', 'Solution Architect', 'Software Engineer', 'QA Engineer', 'Security Reviewer', 'UX Designer', 'AI Engineer'];
export const HUMAN_ROLES = ['Owner', 'Domain Expert', 'Data Steward', 'Consumer Owner', 'Kit Maintainer'];
export const PERSONA_FILES = { 'Product Manager': 'product-manager', 'Business Analyst': 'business-analyst', 'Solution Architect': 'solution-architect', 'Software Engineer': 'software-engineer', 'QA Engineer': 'qa-engineer', 'Security Reviewer': 'security-reviewer', 'UX Designer': 'ux-designer', 'AI Engineer': 'ai-engineer' };
const ROLE_WORD = /\b(?:[A-Z][A-Za-z]*\s)?(?:Engineer|Analyst|Architect|Manager|Reviewer|Designer|Lead|Scientist|Editor|Steward|Maintainer|Expert|Owner|Specialist)\b/g;
const LOWER_ROLE = /\b(?:engineer|analyst|architect|scientist|editor|steward|specialist|lead|modeler|adjudicator|linguist)\b/;

/** Lines that assign personas, split into primary text and reviewer text. */
export function personaLines(body) {
  const primary = [], reviewer = [];
  for (const raw of body.replace(/\r\n/g, '\n').split('\n')) {
    const line = raw.trim();
    let m;
    if ((m = /^- \*\*Personas:\*\*\s*primary (.*?); reviewer (.*)$/.exec(line))) { primary.push(m[1]); reviewer.push(m[2]); continue; }
    if ((m = /^- \*\*Primary:\*\*\s*(.*)$/.exec(line))) { primary.push(m[1]); continue; }
    if ((m = /^- \*\*(?:Reviewers?|Required reviewers? [^:]*|Required co-reviewer|Reviewer when material|Specialist(?: reviewer)?|Consulted|Triggered reviewers):\*\*\s*(.*)$/.exec(line))) { reviewer.push(m[1]); continue; }
    if ((m = /^Primary: ([^.]*)\.(.*)$/.exec(line))) { primary.push(m[1]); reviewer.push(m[2]); continue; }
  }
  return { primary: primary.join(' | '), reviewer: reviewer.join(' | ') };
}

export const namesIn = (text) => PERSONAS.filter((p) => text.includes(p));

/** Role words in persona lines that are neither a formal persona nor a defined human role. */
export function unknownRoles(text) {
  const bad = [];
  const known = [...PERSONAS, ...HUMAN_ROLES];
  for (const m of text.matchAll(ROLE_WORD)) {
    const phrase = m[0];
    if (!known.some((k) => k === phrase || k.endsWith(' ' + phrase) || phrase.endsWith(k))) bad.push(phrase);
  }
  const noParens = text.replace(/\([^)]*\)/g, '');
  const lower = LOWER_ROLE.exec(noParens);
  if (lower) bad.push(`lower-case role "${lower[0]}"`);
  return bad;
}

export function personaMap(skills) {
  const map = Object.fromEntries(PERSONAS.map((p) => [p, { leads: [], reviews: [] }]));
  const problems = [];
  for (const s of skills) {
    const { primary, reviewer } = personaLines(s.body);
    if (!primary && s.name !== 'deliver') problems.push(`${s.name}: no primary persona line`);
    for (const p of namesIn(primary)) map[p].leads.push(s.name);
    for (const p of namesIn(reviewer)) if (!map[p].leads.includes(s.name) || /independent/.test(reviewer)) map[p].reviews.push(s.name);
    for (const r of unknownRoles(`${primary} ${reviewer}`)) problems.push(`${s.name}: role "${r}" is not a formal persona or defined human role`);
  }
  return { map, problems };
}
