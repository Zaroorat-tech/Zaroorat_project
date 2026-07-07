# zaroorat-shared
Versioned internal package shared by every module so the "identical-everywhere" code
can't drift by copy-paste (docs/09_Backend/FolderStructure.md). Scaffold — fill per build tasks.
- errors.py — ZarooratError + ZRT-xxxx catalog (docs/06_APIs/ErrorCodes.md)
- events/envelope.py — domain-event envelope (docs/04_Architecture/EventArchitecture.md)
- clients/base.py — base HTTP client: timeout/retry/circuit-breaker
- observability.py — Prometheus + OpenTelemetry + structured logging
- middleware/ — request_id context + JWT auth pipeline (docs/07_Security/)
