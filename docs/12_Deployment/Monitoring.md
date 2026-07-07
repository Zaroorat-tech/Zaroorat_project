# Monitoring

> Status: Reviewed — 2026-07-02

Observability stack and dashboards, referenced throughout this docs tree ([09_Backend/BackgroundJobs.md](../09_Backend/BackgroundJobs.md), [10_DevOps/Kubernetes.md](../10_DevOps/Kubernetes.md), [Production.md](Production.md), [BlueGreen.md](BlueGreen.md)) — this document is where those references resolve into a concrete monitoring plan.

## Monitoring Layers

| Layer | What's Monitored | Tooling |
|---|---|---|
| Infrastructure | Node/pod health, resource utilization, autoscaling events | CloudWatch + Kubernetes-native metrics |
| Application (per-service) | Request latency, error rate, throughput | Structured logs ([09_Backend/CodingGuidelines.md](../09_Backend/CodingGuidelines.md)) + APM |
| Distributed tracing | End-to-end trace of a request across services + async events | OpenTelemetry trace context (see below) |
| Business/Domain | Bookings, match time, GBV, active drivers | Fed from admin-gateway analytics endpoints ([06_APIs/AdminAPI.md](../06_APIs/AdminAPI.md)) |
| Client-side (Real User Monitoring) | App startup, screen transitions, client-observed API latency | Per [08_Frontend/Performance.md](../08_Frontend/Performance.md) instrumentation |

## NFR-Backed Dashboards

Dashboards exist specifically for the targets in [03_Requirements/NonFunctionalRequirements.md](../03_Requirements/NonFunctionalRequirements.md), not generic infra graphs alone:

- NFR-1 (booking confirmation < 2s) — real-time p50/p95/p99 latency for `POST /rides`
- NFR-3 (match time < 3 min, 95th percentile) — rolling weekly measurement, segmented by zone (Srinagar vs. tourist corridors, since [11_Testing/PerformanceTesting.md](../11_Testing/PerformanceTesting.md) treats these differently)
- NFR-5 (99.9% uptime) — service-level uptime, tracked per service given independent deployability ([04_Architecture/Microservices.md](../04_Architecture/Microservices.md))
- NFR-7 (SOS acknowledgment < 60s) — highest-priority alert category, see below

## Priority Alerting

Not all alerts are equal — matches the priority framing in [09_Backend/BackgroundJobs.md](../09_Backend/BackgroundJobs.md):

| Priority | Examples | Response |
|---|---|---|
| **P0 (page immediately)** | SOS event unacknowledged approaching 60s (NFR-7), Payout Run failure, payments-service error-rate spike | Immediate on-call page, see [13_Operations/Alerts.md](../13_Operations/Alerts.md) |
| **P1 (urgent, business hours or fast follow)** | Booking latency regression (NFR-1), match-time regression (NFR-3), connection-pool exhaustion ([09_Backend/DatabaseAccess.md](../09_Backend/DatabaseAccess.md)) | Investigated same-day |
| **P2 (tracked, not urgent)** | Gradual performance trend drift ([11_Testing/PerformanceTesting.md](../11_Testing/PerformanceTesting.md) "Regression Prevention"), notification delivery-rate dips | Reviewed in regular ops cadence |

## Distributed Tracing & Correlation IDs *(added 2026-07-03, review finding S-2)*

Per-service latency/error metrics answer "which service is slow," but not "why did *this* ride's booking take 8 seconds" when the flow crosses ride → pricing → driver → payments → notification, half of it over the async event bus. That requires a single trace stitched across services.

- Every inbound request is assigned (or inherits) a **`trace_id`** at the API Gateway; it propagates via **W3C Trace Context** (`traceparent`) headers on all synchronous internal calls.
- Crucially, the `trace_id` is also written into the **event envelope** of every domain event (and carried through the transactional `outbox`, see [04_Architecture/EventArchitecture.md](../04_Architecture/EventArchitecture.md)), so an async consumer's work (e.g., payments-service computing commission on `RideCompleted`) links back to the originating ride request. Without this, the outbox/event chain is a tracing blind spot.
- Structured logs include the `trace_id`, so a log line and its trace span cross-reference. OpenTelemetry is the instrumentation standard; backend (e.g., Jaeger/Tempo/X-Ray) is an infra selection tracked in [10_DevOps](../10_DevOps/).
- **SOS and payment flows are traced at 100% sampling**; routine traffic may be sampled, but never these two.

## Cash-Receivable / Financial Monitoring

Given [05_Database/AuditTables.md](../05_Database/AuditTables.md) and BR-8, a dedicated dashboard tracks outstanding cash-receivable totals and flags accounts approaching the ES-11 threshold (receivable exceeding earned balance) before the next Payout Run runs, giving Finance a heads-up rather than a surprise at payout time.

## Connectivity-Aware Monitoring

Given the Kashmir-specific connectivity constraints, monitoring distinguishes "backend degradation" from "client-side network conditions" (echoing ES-19's distinction between "no connection" and "no drivers available") — a spike in client-reported errors from a specific zone (e.g., Gulmarg) during known poor-network hours should not trigger the same alert response as a genuine backend incident.

## Related

- [Production.md](Production.md) — the environment this observes
- [13_Operations/Alerts.md](../13_Operations/Alerts.md) — the alerting policy built on this
- [09_Backend/BackgroundJobs.md](../09_Backend/BackgroundJobs.md) — job-specific monitoring needs
