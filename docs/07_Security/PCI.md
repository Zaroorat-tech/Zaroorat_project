# PCI Compliance

> Status: Reviewed — 2026-07-02

Payment Card Industry Data Security Standard (PCI DSS) posture for Zaroorat, referenced from [01_Business/PricingModel.md](../01_Business/PricingModel.md) and [06_APIs/PaymentAPI.md](../06_APIs/PaymentAPI.md).

## Scope Reduction Strategy

Zaroorat's primary digital payment method is **UPI** ([00_Project_Overview/ProjectScope.md](../00_Project_Overview/ProjectScope.md)), not direct card processing — this significantly reduces PCI scope compared to a platform that handles card numbers directly.

- Zaroorat **never** collects, transmits, or stores raw card numbers, CVVs, or full magnetic-stripe/chip data.
- UPI and any future card payment flows are handled entirely by a PCI-DSS-compliant third-party payment gateway (see [06_APIs/PaymentAPI.md](../06_APIs/PaymentAPI.md) webhook integration) — the gateway is PCI-scoped; Zaroorat's own systems are not.
- Zaroorat's database stores only: payment status, amount, gateway transaction reference, and payment method type (see [05_Database/Schema.md](../05_Database/Schema.md) `payments` table) — none of which is PCI-regulated cardholder data.

## Applicable PCI DSS Principles (Even Outside Full Scope)

Even though Zaroorat is not directly PCI-scoped for card data, the following PCI-aligned practices are applied as good practice, consistent with [Encryption.md](Encryption.md) and [OWASP.md](OWASP.md):

- TLS 1.2+ for all payment-related API calls
- No payment gateway credentials/API keys in source control ([Secrets.md](Secrets.md))
- Network segmentation: payments-service has the most restrictive access controls of any service, given its financial data (see [04_Architecture/DeploymentArchitecture.md](../04_Architecture/DeploymentArchitecture.md))
- Audit logging of all payment-affecting actions ([AuditLogs.md](AuditLogs.md))

## Gateway Selection Criteria

Any UPI/payment gateway partner selected for [06_APIs/PaymentAPI.md](../06_APIs/PaymentAPI.md) integration must be independently PCI-DSS certified — this is a hard requirement for vendor selection, not a nice-to-have, tracked as part of Phase 1 infrastructure setup.

## Future Card Payment Consideration

If direct card payment is added in a future phase (not currently planned per [00_Project_Overview/ProjectScope.md](../00_Project_Overview/ProjectScope.md)), this document must be revisited before implementation — direct card handling would meaningfully expand PCI scope and require a formal compliance assessment, likely via a hosted payment page/tokenization approach to keep scope minimal even then.

## Related

- [Encryption.md](Encryption.md) — general encryption posture
- [06_APIs/PaymentAPI.md](../06_APIs/PaymentAPI.md) — payment API contract
- [01_Business/RevenueModel.md](../01_Business/RevenueModel.md) — why UPI was chosen over a proprietary wallet (also reduces compliance burden, not just cost)
