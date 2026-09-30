# Workflow: system-review

Use when the owner asks to review, assess or audit an existing system ("what is wrong with this system?"). It changes no code: its output is a findings report and a ranked improvement backlog; each fix later runs as its own change through `change-to-production`.

`project-bootstrap (adoption, if the kit is new here) → system map (knowledge graph + code, common protocol §12) → [Human Gate: QUALITY — scope, security baseline level and critical capabilities agreed] → architecture-design (assess mode) → security-review (system mode, ASVS level, scans) → code-review (codebase mode, sampled) → testing (coverage-map mode) → spec-baseline (only the critical capabilities the owner selected) → findings report (04_TEMPLATES/SYSTEM-REVIEW.md) → [Human Gate: FATAL — any critical security or data finding reported to the owner immediately] → backlog (ranked improvements; security and data integrity first) → [Human Gate: QUALITY — backlog approved] → change-to-production per item`

## Rules
- Findings carry evidence and severity; anything not checked is listed as not checked, never as fine.
- Sample, do not read everything: the graph and targeted search choose where to look (common protocol §12, §13).
- Critical findings are reported when found, not at the end of the review.
