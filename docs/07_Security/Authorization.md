# Authorization

> Status: Reviewed — 2026-07-02

Distinct from [Authentication.md](Authentication.md) (proving who you are) — this document covers what an authenticated identity is allowed to do, beyond the role-level permissions in [RBAC.md](RBAC.md). Specifically: resource-level (data-ownership) authorization.

## Resource-Level Authorization Principle

RBAC ([RBAC.md](RBAC.md)) answers "can a `rider` call `GET /customer/trips`?" — resource-level authorization answers "can *this specific* rider see *this specific* trip?" Every service must enforce both, not just the role check.

## Rider/Driver Data-Ownership Rules

| Resource | Rule |
|---|---|
| Ride ([06_APIs/RideAPI.md](../06_APIs/RideAPI.md)) | A rider can only read/cancel/rate a ride where `rides.rider_id == token.sub`; a driver can only update status/accept/reject a ride where `rides.driver_id == token.sub` |
| Trip history ([06_APIs/CustomerAPI.md](../06_APIs/CustomerAPI.md)) | `GET /customer/trips` is implicitly scoped to `token.sub` — never accepts a rider ID parameter that could be swapped to another user's |
| Earnings/Payouts ([06_APIs/DriverAPI.md](../06_APIs/DriverAPI.md)) | A driver can only view their own `driver_id`'s earnings and payout history |
| Documents ([06_APIs/DriverAPI.md](../06_APIs/DriverAPI.md)) | A driver can only upload/view documents under their own `driver_id` |

**Implementation rule:** these checks compare the authenticated `token.sub` against the resource's owning ID server-side — they are never satisfied by a client-supplied ID matching a client-supplied token (which would be trivially bypassable). This is standard IDOR (Insecure Direct Object Reference) prevention — see [OWASP.md](OWASP.md).

## Admin Authorization

Admin resource-level authorization is generally broader by design (an Ops agent needs to see rides across many riders/drivers) but still scoped by sub-role permission ([RBAC.md](RBAC.md)) — e.g., a Verification Reviewer's token authorizes reading the verification queue but not reading `commission_ledger_entries`, even though both are "admin" resources.

## Union & Partner Authorization Boundary

A commercially significant case: [01_Business/BusinessRules.md](../01_Business/BusinessRules.md) BR-9 requires that a fare floor can only be set for a zone with a signed/pilot union agreement. This is enforced as an *authorization* check (not just a data-validation check) — `PUT /admin/zones/{zone_id}/fare-floor` ([06_APIs/AdminAPI.md](../06_APIs/AdminAPI.md)) is authorized only if partner-service confirms `fare_floor_authorized = true` for that zone's union agreement (see [04_Architecture/ArchitectureDecisionRecord.md](../04_Architecture/ArchitectureDecisionRecord.md) ADR-006) — treating this as an authorization boundary, not merely a business-rule validation, reflects how commercially sensitive an incorrect fare-floor write would be.

## Cross-Service Authorization

Since services don't share databases ([04_Architecture/Microservices.md](../04_Architecture/Microservices.md)), a service that needs to authorize based on another service's data (e.g., ride-service checking driver eligibility via driver-service) does so via an authenticated internal service-to-service call, not by trusting client-supplied claims about that data.

## Internal Service-to-Service Authentication (East-West) *(added 2026-07-03, review finding S-1)*

The review flagged a real gap: [JWT.md](JWT.md) has *services trust the API-Gateway-validated token and do not re-verify*, and no mechanism previously defined how services authenticate **to each other**. Combined with a single Kubernetes namespace and no NetworkPolicies, any pod-level foothold (SSRF, a compromised sidecar) could reach any service — including payments-service — bypassing all authentication. This also contradicted the "payments-service is network-segmented" claim in [PCI.md](PCI.md) and [04_Architecture/DeploymentArchitecture.md](../04_Architecture/DeploymentArchitecture.md), which was asserted but never specified.

**Decision (phased, deliberately not gold-plated for a single-region MVP):**

- **V1 (launch-blocking):** default-deny **Kubernetes NetworkPolicies** — no pod may reach another pod unless an explicit policy allows it. In particular, **only** ride-service, payments-service, and admin-gateway may open connections to payments-service; the event bus and RDS are reachable only by their declared clients. This is cheap, native, and closes the east-west hole that made the "segmentation" claim untrue. Internal calls carry a **short-lived service identity token** (per-service IAM/SPIFFE-style identity via the K8s service account) that the callee verifies — services stop blindly trusting that "if it reached me, the gateway authorized it."
- **P2 (hardening):** a **service mesh with automatic mTLS** (e.g., Linkerd/Istio) for transparent mutual authentication and encryption of all east-west traffic, replacing hand-rolled service-token checks. Deferred, not ignored — NetworkPolicies + service tokens are sufficient at single-region Phase-1 scale, and a mesh adds operational weight best taken on once the platform is live.

This makes the payments-service segmentation claim in [PCI.md](PCI.md)/[04_Architecture/DeploymentArchitecture.md](../04_Architecture/DeploymentArchitecture.md) **true by construction** rather than aspirational. See [10_DevOps/Kubernetes.md](../10_DevOps/Kubernetes.md) for the NetworkPolicy specifics.

## Related

- [RBAC.md](RBAC.md) — role/permission definitions
- [OWASP.md](OWASP.md) — broader authorization-adjacent vulnerability classes (IDOR, broken access control)
