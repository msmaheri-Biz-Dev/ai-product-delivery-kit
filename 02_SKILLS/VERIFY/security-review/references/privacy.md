# Privacy checklist (for changes that touch personal data)

Run this for any change that collects, stores, shows, shares, exports or deletes personal data. It follows the general principles of data-protection law (such as the GDPR's minimisation and purpose limitation) but is **not** legal advice or a compliance claim.

| Check | Question | Evidence |
|---|---|---|
| Minimisation | Is every new personal field needed for the feature? What happens if we do not collect it? | proposal Impact |
| Purpose | Is the data used only for the purpose the user expects? | proposal / UX copy |
| Visibility | Who can see it now: the user, their partner or group, admins, the public? Did that change? | spec scenarios (denial cases) |
| Retention | How long is it kept? Is there automatic expiry where it makes sense? | data design |
| Deletion | When the user or their account is deleted, is this data deleted too (including caches, backups policy, search indexes, knowledge graphs)? | code path / test |
| Export | Can the user get their data if they ask? | route or runbook |
| Logs and analytics | Is the data kept out of logs, error reports and analytics events? | log review |
| Third parties | Is it sent to any external service (AI model, email, maps)? Is that disclosed and necessary? | integration list |
| Agent tooling | Is it kept out of prompts, knowledge graphs and field reports produced during development? | `.graphifyignore`, report review |

A "no" or "unknown" on visibility, deletion or third-party sharing is a FATAL gate until the owner decides.
