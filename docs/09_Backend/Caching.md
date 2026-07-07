# Caching

> Status: Reviewed — 2026-07-02

Redis caching strategy referenced in [04_Architecture/HLD.md](../04_Architecture/HLD.md) tech stack and [04_Architecture/LLD.md](../04_Architecture/LLD.md) pricing-service — this document is the concrete implementation guidance.

## What Gets Cached

| Data | Service | TTL / Invalidation | Why |
|---|---|---|---|
| `zone_rate_configs` | pricing-service | Invalidated synchronously on admin write ([04_Architecture/LLD.md](../04_Architecture/LLD.md)), otherwise no TTL needed | Directly serves the sub-500ms fare calculation target (NFR-4) — this is the highest-value cache in the system |
| `fixed_fare_routes` | pricing-service | Same as above | Same rationale, tourist-corridor booking path |
| Driver eligibility lookups | ride-service (caching driver-service responses) | Short TTL (~10s) | Reduces cross-service call volume on the dispatch hot path without risking a stale-eligible driver being dispatched for long |
| Rate-limit counters | API Gateway / identity-service | Sliding window, TTL-based | OTP request rate limiting ([07_Security/Authentication.md](../07_Security/Authentication.md)) |
| JWT revocation denylist | API Gateway | TTL = remaining token lifetime | Supports [07_Security/JWT.md](../07_Security/JWT.md) revocation mechanism |

## What Is Deliberately NOT Cached

- **Fare amounts (`fares` table) and any financial ledger data** — always read fresh from the database. Caching a fare or commission value risks serving a stale/incorrect financial figure, which is a far worse failure mode than the latency cost of an uncached read (BR-3, BR-7 correctness takes priority over speed here).
- **Ride status** — read live or via the event-driven flow, never cached, since a stale cached ride status could mislead a rider about their trip's actual state.
- **Union agreement / fare-floor authorization data** — always read fresh at write-time when pricing-service checks BR-9 authorization (see [04_Architecture/ArchitectureDecisionRecord.md](../04_Architecture/ArchitectureDecisionRecord.md) ADR-006); this is a low-frequency, correctness-critical check where cache staleness risk isn't worth the marginal latency saving.

## Cache Invalidation Strategy

Write-through invalidation (cache updated/invalidated synchronously as part of the write, not lazily expired) for `zone_rate_configs` and `fixed_fare_routes` — given these directly affect what fare a rider is shown, an admin publishing a pricing change must take effect immediately, not after an arbitrary TTL window (see [01_Business/BusinessWorkflow.md](../01_Business/BusinessWorkflow.md) Section 7 pricing config workflow).

## Cache as an Optimization, Not a Source of Truth

Every cached value has PostgreSQL as its authoritative source — the cache can be flushed entirely at any time with no data loss, only a temporary performance hit while it repopulates. No business logic should ever depend on data existing only in cache.

## Failure Mode

If Redis is unavailable, services fall back to direct database reads rather than failing the request — a cache outage degrades latency (NFR-4 may be missed temporarily) but must not break booking availability (NFR-6 principle: core flows survive infrastructure degradation).

## Related

- [DatabaseAccess.md](DatabaseAccess.md) — the source-of-truth layer underneath the cache
- [04_Architecture/LLD.md](../04_Architecture/LLD.md) — pricing-service cache-first read pattern
