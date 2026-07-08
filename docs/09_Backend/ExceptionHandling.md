# Exception Handling

> Status: Reviewed — 2026-07-02

How backend exceptions map to the API error contract in [06_APIs/ErrorCodes.md](../06_APIs/ErrorCodes.md), applied consistently across all 12 modules (the service boundaries kept as modules under [ADR-010](../04_Architecture/ArchitectureDecisionRecord.md#adr-010-ship-as-a-modular-monolith-at-mvp-extractable-to-the-12-services-later)).

## Exception Hierarchy

```python
# core/exceptions.py
class ZarooratError(Exception):
    code: str        # e.g., "ZRT-1002"
    http_status: int
    message: str

class FareBelowFloorError(ZarooratError):
    code = "ZRT-1002"
    http_status = 422

class RideAlreadyAssignedError(ZarooratError):
    code = "ZRT-2001"
    http_status = 409

class DriverNotActiveError(ZarooratError):
    code = "ZRT-4001"
    http_status = 403

class UnionAgreementMissingError(ZarooratError):
    code = "ZRT-5001"
    http_status = 422
```

Every domain-specific exception maps 1:1 to a code in [06_APIs/ErrorCodes.md](../06_APIs/ErrorCodes.md) — the error code catalog and the exception hierarchy are two views of the same list and must be kept in sync; adding a new `ZarooratError` subclass without a corresponding ErrorCodes.md entry (or vice versa) is a review-blocking inconsistency.

## Global Exception Handler

```python
@app.exception_handler(ZarooratError)
async def handle_zaroorat_error(request: Request, exc: ZarooratError):
    return JSONResponse(
        status_code=exc.http_status,
        content={"error": {
            "code": exc.code,
            "message": exc.message,
            "request_id": request.state.request_id,
        }},
    )

@app.exception_handler(Exception)
async def handle_unexpected_error(request: Request, exc: Exception):
    logger.exception("Unhandled error", request_id=request.state.request_id)
    return JSONResponse(
        status_code=500,
        content={"error": {"code": "ZRT-9002", "message": "Unexpected internal error", "request_id": request.state.request_id}},
    )
```

A single global handler ensures every service returns the exact response shape defined in [06_APIs/ErrorCodes.md](../06_APIs/ErrorCodes.md) — individual route handlers never construct error responses manually, avoiding drift from the standard shape.

## Where Exceptions Are Raised

Per [ServiceArchitecture.md](ServiceArchitecture.md) layering: business-rule violations (`FareBelowFloorError`, `UnionAgreementMissingError`) are raised in the `services/` layer, where the business logic lives — never in `api/` (which has no business context to detect the violation) and never in `repositories/` (which shouldn't be making business judgments, only reporting data-layer facts like "not found").

## Financial/Safety-Critical Paths — No Silent Failure

For anything touching payments, commission, or SOS, an unexpected exception must never fail silently or return a generic success — if `payments-service` can't complete a commission calculation, that's a loud, logged, alerting-worthy failure (see [13_Operations/Alerts.md](../13_Operations/Alerts.md)), not a swallowed exception that leaves a ride with no commission recorded (which would violate BR-7 without anyone noticing).

## Client-Facing vs. Internal Error Detail

`message` in the error response is written to be safe to show a rider/driver (no internal stack traces, table names, or implementation detail) — matches [06_APIs/ErrorCodes.md](../06_APIs/ErrorCodes.md) "Client Handling Requirements." Full internal detail (stack trace, query, etc.) goes to structured logs keyed by `request_id`, retrievable by Admin/Engineering but never returned in the HTTP response body.

## Related

- [06_APIs/ErrorCodes.md](../06_APIs/ErrorCodes.md) — the contract this implements
- [07_Security/AuditLogs.md](../07_Security/AuditLogs.md) — where security-relevant exceptions (e.g., repeated RBAC denials) get logged distinctly from routine errors
