# Capacity and cost estimation — back of the envelope

Estimates give "scale" and "cost" in an option comparison a number. They are rough on purpose; every input is labelled FACT (measured) or ASSUMPTION.

## Inputs
| Input | Example | Label |
|---|---|---|
| Active users per day | 2 (a couple) … 10,000 | FACT / ASSUMPTION |
| Actions per user per day | 50 | ASSUMPTION |
| Requests per action | 2 | FACT from code |
| Peak factor (peak hour / average hour) | 5 | ASSUMPTION |
| Data written per action | 1 KB | FACT from schema |
| Retention | forever / 2 years | DECISION |
| Platform limits | request CPU time, database size, rows read per query, free-tier quotas | FACT from platform docs |

## Calculations
- Requests per day = users × actions × requests per action.
- Peak requests per second = requests per day ÷ 86,400 × peak factor.
- Data growth per year = users × actions × bytes per action × 365.
- Monthly cost = requests, storage and compute against the platform's price list (link the page and date).

## Output (in the ADR or ARCHITECTURE.md)
| Scenario | Now | ×10 | Limit hit first |
|---|---|---|---|
| Peak requests/s | | | |
| Database size | | | |
| Monthly cost | | | |

**The ×10 question:** if load or data is ten times the assumption, which component breaks first? That answer becomes the ADR's revisit trigger.
