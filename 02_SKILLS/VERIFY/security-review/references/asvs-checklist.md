# Security checklist by OWASP ASVS chapter (compact, in our own words)

This is a working summary organised by the chapters of the OWASP Application Security Verification Standard (ASVS). It is **not** the standard: for normative wording and requirement numbers, read ASVS itself. Use the level the project chose in its security baseline (`project-bootstrap`):
- **L1** — every product: the checks marked ●.
- **L2** — anything with accounts, personal data or a public API (the default for real products): ● and ◆.
- **L3** — highly sensitive data or money: all of the above plus a specialist review; this checklist is not enough.

Record each check as pass / fail / not applicable / **not checked**; "not checked" is never reported as pass.

## Architecture and design
● Trust boundaries, entry points and data flows are known (from `architecture-design`).
◆ Security controls live in trusted server code, not only in the client; one shared, reviewed implementation per control.

## Authentication
● No default or hard-coded credentials (CWE-798); passwords never logged or returned.
● Brute force is limited (rate limit or lockout) (CWE-307).
◆ Credential recovery and change do not reveal whether an account exists; strong password rules or delegated identity.

## Session management
● Session tokens are random, unguessable, sent only over TLS, `HttpOnly`, `Secure`, sensible `SameSite`.
● Logout and expiry invalidate the session on the server.
◆ State-changing requests are protected against cross-site request forgery (CWE-352) when cookies authenticate.

## Access control
● Every request checks the caller may act on **this** object: no access by guessing an id (CWE-639); no missing checks (CWE-862); deny by default.
● Tenant or group scoping in every query that reads or writes shared tables.
◆ Admin functions are separated and logged; authorization failures are logged without sensitive data.

## Validation, sanitisation and encoding
● Queries are parameterised (CWE-89); no command or code built from input (CWE-78, CWE-94).
● Output is encoded for its context; user HTML is sanitised (CWE-79).
◆ Input size, type and range are limited; redirects only to allowed targets (CWE-601); path input cannot escape its folder (CWE-22).

## Cryptography and secrets
● Secrets live in the platform's secret store, never in the repo or logs; rotation is possible.
◆ Only current algorithms and library defaults; no home-made crypto (CWE-327); sensitive data encrypted at rest where the platform allows (CWE-311).

## Errors and logging
● Errors shown to users contain no stack traces, internal ids or other users' data (CWE-200).
● Logs contain no passwords, tokens or personal content (CWE-532).
◆ Security-relevant events (login, permission failures, admin actions) are logged with who, what and when.

## Data protection and privacy
● Personal data collected is the minimum needed; see `privacy.md`.
◆ Sensitive responses are not cached by shared caches; data export and deletion paths exist where users expect them.

## Communications
● TLS everywhere; no mixed content; HSTS where the platform allows.

## Malicious code and supply chain
● Dependencies come from the official registry with a lockfile; known-vulnerable versions are tracked (dependency scan).
◆ Unmaintained components are replaced or justified (CWE-1104); no secrets or credentials in the repo history (secret scan).

## Business logic
◆ Limits exist for costly or abusable actions (CWE-770); flows cannot be skipped or replayed to gain value.

## Files and resources
◆ Uploads have type and size limits, are stored outside executable paths, and are never trusted by extension (CWE-434); server-side fetches of user URLs are restricted (CWE-918).

## API
● Every API route requires authentication unless deliberately public; methods and content types are restricted.
◆ Responses return only the fields the caller needs; mass assignment is prevented (only allowed fields are written).

## Configuration
● Debug features and default pages are off in production; security headers set (content security policy, frame protection, content type sniffing off).
◆ Build and deploy use least-privilege credentials.
