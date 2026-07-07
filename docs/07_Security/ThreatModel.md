# Threat Model

> Status: Reviewed — 2026-07-02

STRIDE-style threat model for Zaroorat's highest-risk flows, focused on threats specific to this business (ride-hailing, tourist-facing, union-partnered) rather than generic web-app threats already covered in [OWASP.md](OWASP.md).

## Methodology

For each critical asset/flow, identify: Spoofing, Tampering, Repudiation, Information Disclosure, Denial of Service, Elevation of Privilege threats, and the mitigation already in place or required.

## Threat: Fake/Fraudulent Driver Verification

- **Asset:** Rider trust and safety, especially for tourists on remote routes
- **Threat (Spoofing/Elevation of Privilege):** An unverified or malicious individual submits fraudulent documents to gain "Active" driver status
- **Mitigation:** Document review by trained Verification Reviewers ([RBAC.md](RBAC.md)); background-check integration where available ([02_Product/MVP.md](../02_Product/MVP.md)); immediate deactivation capability if fraud is discovered post-activation (ES-15); all verification decisions logged ([AuditLogs.md](AuditLogs.md))
- **Residual risk:** Background-check coverage/quality in Jammu & Kashmir may be inconsistent — flagged as an operational risk in [01_Business/RiskAnalysis.md](../01_Business/RiskAnalysis.md), not fully solvable by technology alone

## Threat: SOS Spoofing or Suppression

- **Asset:** Rider/driver physical safety
- **Threat (Tampering/DoS):** An attacker suppresses a genuine SOS signal (e.g., by disrupting connectivity — though this is also a natural hill-station condition, not just an attack) or spoofs false SOS events to overwhelm Ops response capacity
- **Mitigation:** Client-side queuing with guaranteed eventual delivery (FR-32) addresses suppression via connectivity loss; rate-limiting and pattern detection on SOS triggers per account addresses spoofing/abuse, while never blocking a first-time or legitimate SOS trigger
- **Design principle:** when in doubt, treat as a real SOS — the cost of a false positive (Ops investigates a non-emergency) is far lower than the cost of a false negative (a real emergency is dismissed as spam)

## Threat: Fare Manipulation

- **Asset:** Pricing integrity, rider trust, union relationships
- **Threat (Tampering):** A malicious actor (compromised admin account, or a bug) sets a fare below a union's agreed floor, or manipulates the seasonal adjustment beyond its bound
- **Mitigation:** BR-2/BR-4 enforced server-side in pricing-service, not client-trusted; fare-floor writes require partner-service authorization check (ADR-006); Pricing Admin role scoped narrowly via RBAC
- **Residual risk:** An insider with legitimate Pricing Admin access could still misconfigure pricing within allowed bounds in a way that harms unit economics — mitigated by the 2-4 week monitoring cadence in [01_Business/BusinessWorkflow.md](../01_Business/BusinessWorkflow.md) Section 7, not purely technical controls

## Threat: Commission/Payout Fraud

- **Asset:** Platform revenue, driver trust in payout accuracy
- **Threat (Tampering/Repudiation):** A driver or compromised account manipulates cash-vs-UPI payment marking to under-report commission owed (e.g., marking a UPI-paid ride as cash to delay commission recognition, or disputing legitimate charges)
- **Mitigation:** Append-only commission ledger ([05_Database/AuditTables.md](../05_Database/AuditTables.md)) makes tampering detectable via reconciliation; cash receivables tracked and netted against payout (BR-8) rather than trusted at face value indefinitely
- **Residual risk:** Cash-based fraud (under-reporting cash rides entirely) is inherently harder to detect purely through backend controls — partially mitigated by rider-side trip records existing independently of driver self-reporting

## Threat: Union Impersonation / Unauthorized Agreement Claims

- **Asset:** Business relationships, fare-floor authorization integrity (BR-9)
- **Threat (Spoofing):** Someone falsely claims to represent a union to get favorable fare-floor terms configured
- **Mitigation:** Union agreements are created only by Union & Partner Manager admin role ([RBAC.md](RBAC.md)) following the offline negotiation process in [01_Business/BusinessWorkflow.md](../01_Business/BusinessWorkflow.md) Section 1 — this is fundamentally a business-process control (verify identity offline before any system entry), not something purely technical controls can solve

## Threat: SIM Swap / OTP Interception

- **Asset:** Rider/driver account takeover
- **Threat (Spoofing):** An attacker gains control of a victim's phone number (SIM swap) and intercepts OTP codes to take over their Zaroorat account
- **Mitigation:** Rate limiting and attempt limiting ([Authentication.md](Authentication.md)) reduce brute-force risk but don't fully address SIM swap; flagged as an accepted risk given phone-OTP is the market-appropriate auth method — mitigated partially by session/device-change notifications (Phase 2+ consideration, see [Authentication.md](Authentication.md) Device Binding note)

## Threat: Denial of Service on Booking During Peak/Tourist Season

- **Asset:** Platform availability during the highest-revenue period
- **Threat (DoS):** Traffic spikes (legitimate or attack) during peak tourist season overwhelm ride-service or pricing-service
- **Mitigation:** Horizontal scaling per [04_Architecture/HLD.md](../04_Architecture/HLD.md) NFR-8; API Gateway rate limiting; load testing ahead of Phase 3 launch ([11_Testing/LoadTesting.md](../11_Testing/LoadTesting.md)) specifically targeting the May 1 deadline in [00_Project_Overview/Roadmap.md](../00_Project_Overview/Roadmap.md)

## Review Cadence

Reviewed alongside [01_Business/RiskAnalysis.md](../01_Business/RiskAnalysis.md) at each phase gate — several threats above have business-process mitigations as much as technical ones, so this document stays coordinated with Business, not purely Engineering-owned.
