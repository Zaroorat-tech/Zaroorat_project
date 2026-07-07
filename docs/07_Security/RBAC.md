# Role-Based Access Control (RBAC)

> Status: Reviewed — 2026-07-02

Referenced throughout [06_APIs](../06_APIs/) (especially [AdminAPI.md](../06_APIs/AdminAPI.md)) and [02_Product/AdminJourney.md](../02_Product/AdminJourney.md). This document is the single source of truth for role definitions and what each role can do.

## Primary Roles

| Role | Description |
|---|---|
| `rider` | A registered customer using the Customer app |
| `driver` | A verified driver-partner using the Driver app |
| `admin` | Any Zaroorat Ops/Business staff using the Admin console — always paired with an `admin_sub_role` (see [JWT.md](JWT.md)) |

## Admin Sub-Roles

| Sub-Role | Permissions |
|---|---|
| **Verification Reviewer** | Read/approve/reject driver verification queue ([06_APIs/AdminAPI.md](../06_APIs/AdminAPI.md) `GET/PATCH /admin/drivers/...`). No pricing, payout, or union-agreement access. |
| **Pricing Admin** | Read/write zone pricing config, fare floors, fixed-fare routes ([AdminAPI.md](../06_APIs/AdminAPI.md) `/admin/zones/...`). Cannot approve drivers or run payouts. |
| **Union & Partner Manager** | Create/update union profiles and agreements ([AdminAPI.md](../06_APIs/AdminAPI.md) `/admin/unions/...`) — this is the role gating the BR-9 fare-floor-authorization write path in partner-service. |
| **Ops / Dispute Agent** | Live ride monitoring, dispute queue and resolution ([AdminAPI.md](../06_APIs/AdminAPI.md) `/admin/rides/live`, `/admin/disputes/...`). Read access to audit trails; write access limited to dispute resolution actions. |
| **Finance** | Payout runs, reconciliation reports, cash-receivable review ([06_APIs/WalletAPI.md](../06_APIs/WalletAPI.md), ES-11 flagged accounts). |
| **Analyst** | Read-only access to `/admin/analytics/*`. No write access anywhere. |
| **Super Admin** | All permissions above, plus admin user/role management itself. Reserved for founding team; every Super Admin action is logged with extra scrutiny (see [AuditLogs.md](AuditLogs.md)). |

## Permission Model

Each admin sub-role maps to an explicit allowlist of API operations (not a denylist) — a new admin-gateway endpoint is inaccessible to every sub-role by default until explicitly granted, preventing accidental over-permissioning as the API surface grows (see [06_APIs/AdminAPI.md](../06_APIs/AdminAPI.md) RBAC Enforcement Note).

## Enforcement Points

1. **API Gateway:** coarse check — is this a `rider`, `driver`, or `admin` token calling an endpoint restricted to one of those roles.
2. **admin-gateway service:** fine-grained check — does the authenticated admin's `admin_sub_role` include the specific permission for this operation, before proxying to the owning service (see [04_Architecture/LLD.md](../04_Architecture/LLD.md) admin-gateway).
3. **Owning services** (pricing-service, driver-service, etc.) trust admin-gateway's RBAC enforcement for admin-originated requests but independently enforce rider/driver data-ownership checks (e.g., a rider can only act on their own rides) — defense in depth, not a single point of failure.

## Why Sub-Roles, Not a Single "Admin" Role

A single flat `admin` role would mean every Ops hire has payout and union-agreement authority — unacceptable given how commercially sensitive those actions are (BR-9, BR-10). Sub-roles let the business onboard, e.g., a Verification Reviewer quickly without exposing pricing or financial controls, matching how the real Ops team is expected to be structured as it grows past the founding team.

## Least-Privilege Default

New admin accounts are created with no sub-role by default; a Super Admin must explicitly assign one or more sub-roles — there is no "default admin" permission set.
