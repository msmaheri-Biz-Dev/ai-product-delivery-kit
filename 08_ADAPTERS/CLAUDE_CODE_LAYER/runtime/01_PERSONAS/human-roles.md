# Human Roles

Agents never play these roles. Skills name them where a human must decide, confirm or supply knowledge. In a project, `CONTEXT.md` (or the project's agent rules) records who fills each role.

| Role | Who | Decides / provides | Named in |
|---|---|---|---|
| **Owner** | the human accountable for the product or project | approves change proposals; every FATAL gate and risk acceptance (by name); every production-data step; final say on scope | all workflows; `ux-design`, `decision-management`, `knowledge`, `coordinate`, `project-bootstrap`, `release`, `change-proposal`, `security-review` |
| **Domain Expert** | subject-matter authority (editor, legal/editorial reviewer, policy owner) | what is correct in the domain; source authority; gold answers and relevance judgments needing domain knowledge | `discovery`, `rag-architecture`, `rag-evaluation`, `rag-generation`, `rag-ingestion`, `rag-retrieval`, `security-review` |
| **Data Steward** | whoever is accountable for a data set: production-data owner, rights/licence holder | may data be used, copied, migrated, indexed or deleted; restore points before risky migrations | `database-design`, `rag-ingestion`, `security-review` |
| **Consumer Owner** | owner of an app, team or client that consumes a contract | sign-off on breaking or behavioral changes to APIs, events or shared packages they use | `api-design` |
| **Kit Maintainer** | whoever maintains this Kit | accepts or rejects proposed Kit-wide changes from lessons learned | `knowledge` |

## Rules
- A human role is never inferred from silence. "No answer" is not approval.
- One person may hold several roles (in a small team the Owner is often also Domain Expert and Data Steward); record that explicitly.
- Agents may *prepare* a decision for a human role (options, evidence, recommendation) but never make it.
