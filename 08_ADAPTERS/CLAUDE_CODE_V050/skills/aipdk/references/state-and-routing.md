# AIPDK State and Routing Reference

Use this reference only for orchestration, initialization, recovery, and route decisions.

## STATE.md minimum schema

```yaml
kit_version: 0.5.0
workflow: idea-to-product|idea-to-product-fast|knowledge-base-to-rag|bug-to-fix|feature-to-production|custom
status: active|at_gate|blocked|complete
current_step: <canonical-skill-name>
last_completed_step: <canonical-skill-name|null>
current_gate: {type: FATAL|QUALITY|null, id: <id|null>, status: open|approved|rejected|null}
artifacts:
  - {type: <artifact-type>, path: <project-relative-path>, version: <version>, status: draft|approved|invalid}
open_risks: [<risk>]
next_action: <one exact action>
updated_at: <RFC3339 timestamp>
```

## Workflow selector

| Evidence | Route |
|---|---|
| New product or unresolved customer/problem evidence | `idea-to-product` |
| Explicitly approved low-risk fast track | `idea-to-product-fast` |
| Knowledge corpus, retrieval, grounding, or RAG system | `knowledge-base-to-rag` plus the RAG contract |
| Reproducible defect in an existing product | `bug-to-fix` |
| Approved feature in an existing product | `feature-to-production` |
| Mixed/unclear | Start with the smallest discovery/analysis step that resolves routing; do not invent a new workflow prematurely. |

## Completion evidence

A step is complete only when its declared artifact exists, required evidence is traceable, its gate status is recorded, and downstream inputs validate. A checklist mark or prior claim without the artifact is insufficient.

When upstream inputs or decisions change, mark dependent artifacts stale and route back to the earliest affected skill. Do not discard historical decisions; supersede them with a dated record.

## Recovery

If state and repository disagree:

1. preserve the existing state file;
2. inspect artifacts, commits, tests, and current code;
3. identify the last evidence-backed completed step;
4. mark unverifiable downstream artifacts `invalid` or `draft`;
5. record the reconciliation in `DECISIONS.md` and `HANDOFF.md`;
6. resume from the earliest invalid dependency.

## Default artifact placement

Keep control files under `.aipdk/`. Store product and engineering artifacts in existing project documentation locations when established; otherwise use `.aipdk/artifacts/<artifact-name>.md`. Never overwrite product documents merely to normalize layout.
