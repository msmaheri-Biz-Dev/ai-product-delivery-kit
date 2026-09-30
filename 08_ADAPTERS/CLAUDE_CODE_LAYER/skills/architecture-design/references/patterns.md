# Architecture patterns — compact catalog

Read only while choosing a structure. For each pattern: when it fits, when it does not, and what it costs to reverse. The kit's rule stands: prefer the simplest structure that meets the measurable quality scenarios; a heavier pattern needs a scenario it satisfies and the simpler one does not. Every choice is recorded in an ADR with a revisit trigger.

| Pattern | Fits when | Does not fit when | Cost to reverse |
|---|---|---|---|
| **Modular monolith** (one deployable, strict internal modules) | one team, shared data, early product, most apps | parts need independent scaling or release cadence that a single deploy blocks | low: modules can be extracted later if boundaries were kept |
| **One service per app** (separate deployables, own data) | apps change and deploy independently; failures must be isolated; different owners | data is heavily shared; cross-app transactions are common | high: merging data stores back is costly |
| **Shared-kernel package** (common code as a versioned package) | several apps need the same auth, UI or domain code | the package becomes a dumping ground or forces lockstep releases | medium |
| **Event-driven** (publish events, consumers react) | side effects must not slow the request; several consumers; audit history | a simple call would do; ordering and exactly-once are required but not designed | high: consumers depend on event shapes |
| **CQRS** (separate read and write models) | reads and writes have very different shapes or scale | a normal CRUD model serves both | medium to high |
| **Strangler** (replace a legacy system piece by piece behind the same entry) | a working legacy system must keep running while it is rewritten | the legacy system is small enough to replace at once | low per step: each piece can be reverted |
| **Backend for frontend** (a thin server per client) | clients need very different data shapes | one client, or the API already fits | low to medium |
| **Serverless / edge functions** | spiky or low traffic; small handlers; global latency matters | long-running work, heavy CPU, large in-memory state, platform limits bite | medium: lock-in to platform APIs |
| **Bounded contexts** (domain areas with their own model and language) | one word means different things in different parts of the product | the domain is small and uniform | low if kept as modules |

## Heuristics
- Start as a modular monolith or one service per clearly independent app; split further only when a quality scenario forces it.
- Data ownership decides boundaries more than code does: one owner per table.
- A boundary that is not enforced by an automated check will erode (see `architecture-design` §9 step 8).
