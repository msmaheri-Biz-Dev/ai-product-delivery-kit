---
name: security-review
description: "AIPDK VERIFY skill. Identify and disposition security/privacy threats across data, identity, interfaces, dependencies, deployment, and operations. Use when: **change mode**, required when a change (fixed triggers, not judgment): touches authentication, sessions or permissions; reads, writes or shows personal data; adds a public page or API; adds or upgrades a dependency with network or file access; handles uploads or file paths; calls an external service; runs a migration on production data. Otherwise the security step of `code-review` plus the automated scans is enough."
---

## Claude Layer Runtime
AIPDK v0.12.13. **First skill of the session: read `05_RULES/COMMON-PROTOCOL.md` once** — sections saying "Common protocol §N applies" depend on it. Resolve kit-relative references (`00_CORE/`, `03_WORKFLOWS/`, `04_TEMPLATES/`, `05_RULES/`, `09_TOOLS/`) against `.claude/aipdk/` (installed project) or this plugin's `runtime/` folder (plugin mode). For every RAG skill, read `05_RULES/RAG-CROSS-SKILL-CONTRACT.md` first; for SPEC skills and `deliver`, read `05_RULES/SPEC-CHANGE-CONTRACT.md` first. The spec/change CLI is `node .claude/aipdk/09_TOOLS/aipdk.mjs` in an installed project; in plugin mode the session-start message gives the runtime folder and the exact CLI path (`<plugin>/runtime/09_TOOLS/aipdk.mjs`); when that message is missing (some hosts do not run plugin hooks), the runtime is the `installPath` of `aipdk@aipdk-kit` in `~/.claude/plugins/installed_plugins.json` plus `/runtime`, never the `plugins/marketplaces/` clone.

# Skill: security-review

**Family:** VERIFY  
**Status:** Agent-Executable v0.4.2  
**Source of truth:** `02_SKILLS/VERIFY/security-review/SKILL.md`

## 1. Purpose
Identify and disposition security/privacy threats across data, identity, interfaces, dependencies, deployment, and operations.

## 2. When to Use
- **change mode**, required when a change (fixed triggers, not judgment): touches authentication, sessions or permissions; reads, writes or shows personal data; adds a public page or API; adds or upgrades a dependency with network or file access; handles uploads or file paths; calls an external service; runs a migration on production data. Otherwise the security step of `code-review` plus the automated scans is enough.
- **system mode:** whole-system review in the `system-review` workflow.

## 3. When NOT to Use
Do not reduce security review to dependency scanning.

## 4. Required Inputs
Architecture/data flows, code/diff, threat context, auth model, deployment, dependencies, policies.

## 5. Missing-Input Protocol
Common protocol §1 applies.

## 6. Preconditions
Common protocol §2 applies.

## 7. Roles / Persona
Common protocol §3 applies.

## 8. Tools / Capabilities
Common protocol §4 applies.

## 9. Step-by-Step Execution Protocol
Work to the project's security baseline level (L1 / L2 / L3, set in `project-bootstrap`) and check the matching items of `references/asvs-checklist.md`; for personal data also `references/privacy.md`. System mode runs every step across the whole system, sampling with the graph, and writes the security section of `SYSTEM-REVIEW.md`.

1. Identify assets, actors, trust boundaries, entry points, and sensitive data.
2. Threat-model abuse cases: spoofing, tampering, repudiation/audit gaps, disclosure, denial, privilege escalation, tenant escape, supply-chain.
3. Review authentication/session/token handling and authorization at object/action/tenant level.
4. Review input/output handling, secrets, crypto usage, logging, file/network access, SSRF/injection/deserialization risks.
5. Review dependency and build-chain risk; distinguish known vulnerability from actual exploitability/context.
6. Review privacy lifecycle: minimization, consent/legal basis if applicable, retention, deletion, export, access.
7. Verify mitigations with tests/config evidence where possible; label unverified controls.
8. Classify findings and define block/release conditions plus owner. Give every finding a CWE id where one applies.
9. **Automated scans as evidence:** dependency vulnerabilities (the package manager's audit), secrets (a secret scanner over the change and, in system mode, the history), static analysis (a SAST tool with OWASP rules; required at L2 and above). Only critical and high findings block release; medium and low become backlog items. A false positive is recorded with its reason, never silenced by disabling the tool. A scanner that is not installed is reported as "not run", not as a pass.
10. Report the checklist status per ASVS chapter: pass / fail / not applicable / not checked.

## 10. Decision Rules
Common protocol §5 applies, plus:

Critical/high unresolved issues affecting confidentiality, integrity, availability, privacy, or tenant isolation are not silently accepted.

## 11. Evidence & Assumption Rules
Common protocol §6 applies.

## 12. Output Contract
Common protocol §7 applies, plus:

`SECURITY-REVIEW.md` with threat model, findings (severity, CWE, evidence, mitigation, owner), ASVS chapter status at the project's level, scan results (tool, version, date, critical/high counts), residual risk. Inside a change, the scan summary also goes to `tasks.md` → Evidence.

## 13. Quality Checklist
Common protocol §8 applies, plus:

Trust boundaries covered; authz checked; sensitive data lifecycle reviewed; findings evidence-based; residual risk owned.

## 14. Quality / Fatal Gates
Common protocol §9 applies, plus:

FATAL for unresolved critical privacy/security/safety risk; explicit risk acceptance required.

## 15. Failure & Escalation Rules
Common protocol §10 applies.

## 16. Dependencies
Common protocol §11 applies, plus:

References: `references/asvs-checklist.md` (checks per ASVS chapter and level, with CWE ids), `references/privacy.md` (personal-data checklist).

## 17. Next-Skill Routing
Common protocol §11 applies, plus:

release; coding/testing for remediation.

## 18. Minimal Execution Example
See §19 Worked Example.

## 19. Agent Execution Addendum — Delivery Core
### Primary / Reviewer Personas
- **Primary:** Security Reviewer
- **Reviewers:** Solution Architect and Software Engineer; Data Steward or Domain Expert when data ownership or domain rules are involved.

### Threat Review Loop
1. Identify assets, sensitive data and security objectives.
2. Draw trust boundaries and entry/egress points.
3. Enumerate abuse cases per boundary and privileged action.
4. Trace controls in design/code/config.
5. Verify high-risk controls with evidence/tests where possible.
6. Classify findings by exploitability × impact.
7. Define remediation or explicit Fatal risk acceptance.
8. Re-test critical remediations.

### Minimum Control Areas
Authentication/session; object/action/tenant authorization; input/injection; secrets/crypto; sensitive logging; SSRF/file/network; dependency/supply chain; data retention/deletion; audit; rate/abuse controls; deployment/config; backup/recovery where integrity matters.

### Finding Severity
- **CRITICAL/FATAL:** credible path to severe confidentiality/integrity/availability/privacy/safety impact; release blocked.
- **HIGH:** material exploit/risk requiring remediation before normal release.
- **MEDIUM/LOW:** bounded risk handled by project policy.

### Mandatory Output Schema
```markdown
# Security Review
## Scope / Architecture
## Assets & Sensitive Data
## Trust Boundaries
## Abuse Cases
## Control Review
## Findings
| ID | Severity | Asset/Boundary | Scenario | Evidence | Mitigation | Owner | Status |
## Privacy Lifecycle
## Supply Chain
## Verification Performed
## Residual Risk
## Gate Decision
```

### Exit Criteria
PASS only when no unresolved CRITICAL/FATAL finding remains and HIGH findings meet release policy with evidence/ownership.

### Worked Example
For file import, test more than extension validation: authorization to file/source, content-type mismatch, path traversal, decompression bombs, parser vulnerabilities, malware policy, size limits, sensitive output/logging and storage lifecycle.
