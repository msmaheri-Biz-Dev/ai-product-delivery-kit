# Worked example — from requirement to automated check

Decision: several small apps in one product suite (sign-in portal plus four apps). Should they share one database or each own a database?

## 1. Requirements that matter
- R1: a failure or bad migration in one app must not break the others.
- R2: sign-in happens once, in the portal; apps know only the user id and group id.
- R3: each app must be deployable on its own.

## 2. Quality scenarios (measurable)
- QS1 (R1): when a migration in app A fails halfway, apps B–D keep answering normally (0 errors attributable to A).
- QS2 (R3): deploying app A changes no other app's deployable or database.
- QS3 (performance): 95% of list requests answer within 300 ms at 10 concurrent users.

## 3. Estimation
Two users per group, about 50 actions each per day: under 1 request/s at peak, well inside platform limits; data under 50 MB per app per year. ×10 still fits; the first limit is database size per app, years away.

## 4. Options
| Criterion | One shared database | One database per app |
|---|---|---|
| QS1 isolation | fails: a bad migration locks shared tables | passes |
| QS2 independent deploy | partial: schema changes need coordination | passes |
| Cross-app queries | easy | not allowed; apps share only ids from the session |
| Complexity | lower at first | slightly higher (one binding per app) |
| Reversibility | hard to split later | medium: merging later is possible |

## 5. Decision (ADR)
One database per app; apps share only `userId` / `groupId` from the portal session. Revisit if a feature needs data from two apps in one query more than occasionally.

## 6. Automated check (the rule cannot erode silently)
- Check 1: a test reads every app's deploy config and fails if an app binds a database other than its own.
- Check 2: a dependency rule fails the build if one app imports another app's code (only the shared package is allowed).
Both run in CI; the ADR's "Automated check" section names them.

## 7. Diagram (C4 container level, text)
```mermaid
flowchart LR
  U[User] --> P[Portal: sign-in]
  P -- session cookie --> A[App A] & B[App B]
  A --> DA[(DB A)]
  B --> DB[(DB B)]
  A & B -. use .-> S[Shared package: auth, UI]
```
