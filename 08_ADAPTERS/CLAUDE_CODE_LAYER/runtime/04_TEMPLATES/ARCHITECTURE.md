# Architecture: <system>

- Status: draft | approved (<date>, <who>)
- Mode: design | assess (current state)
- Related: <PRD / change ids / ADRs>

<!-- SHORT FORM (small app): sections 1, 3, 5 and 10 only; one container diagram. -->

## 1. Context and quality scenarios

| ID | Scenario (source · stimulus · environment · artifact · response · measure) | Impact 1–3 | Risk 1–3 |
|---|---|---|---|

## 2. System context (C4 level 1)

```mermaid
flowchart LR
  user[User] --> sys[System]
  sys --> ext[External system]
```

## 3. Containers (C4 level 2)

```mermaid
flowchart LR
  app[App] --> db[(Database)]
```

## 4. Component responsibilities

| Component | Responsibility | Owns data | Talks to |
|---|---|---|---|

## 5. Data ownership and flows

| Data | Owner | Readers | Retention |
|---|---|---|---|

## 6. Interfaces

| Interface | Style | Contract | Consumers |
|---|---|---|---|

## 7. Failure and resilience

| Failure | Effect | Detection | Recovery |
|---|---|---|---|

## 8. Deployment and observability

## 9. Capacity and cost (see references/estimation.md)

| Scenario | Now | ×10 | Limit hit first |
|---|---|---|---|

## 10. Architecture rules and their automated checks

| Rule | Check (test / dependency rule / config check) | Runs in CI? |
|---|---|---|

## 11. Migration and evolution

## 12. Open risks
