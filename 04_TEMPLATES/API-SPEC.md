# API Spec: <api / contract name>
- Version: <semver or v1>
- Status: draft | reviewed | published | deprecated
- Owner:
- Consumers: <apps / teams / external>
- Related: <change id / ADR / requirement ids>

## 1. Purpose and boundary
<!-- Consumer jobs this contract serves; what it owns; what it deliberately does not expose. -->

## 2. Interaction style
<!-- request/response | async event | stream | batch — and why. -->

## 3. Authentication and authorization
| Operation | Who may call | Scope / role | Tenant / ownership rule |
|---|---|---|---|

## 4. Operations
### <METHOD> <path>  |  event <name>
- Purpose / requirement ids:
- Request: <schema or example; types, required, limits, formats>
- Response: <schema or example>
- Idempotency / concurrency: <key, ETag, conflict behavior>
- Pagination / filtering: <if applicable>
- Errors:
  | Status | Code | When | Retryable |
  |---|---|---|---|
- Example (happy path):
- Example (error):

## 5. Common error model
<!-- Envelope, machine-readable codes, correlation id, no secrets/PII in messages. -->

## 6. Limits and non-functional behavior
<!-- Rate limits, timeouts, payload limits, latency targets, partial-failure behavior. -->

## 7. Versioning and compatibility
- Compatibility rule: <additive-only within a version; what counts as breaking>
- Deprecation policy and consumer migration:

## 8. Observability
<!-- Correlation ids, audit events, metrics; what is never logged. -->

## 9. Contract tests
| Case | Covered by |
|---|---|
| happy | |
| invalid input | |
| unauthenticated / unauthorized | |
| conflict / idempotent retry | |
| dependency failure | |

## 10. Open questions
