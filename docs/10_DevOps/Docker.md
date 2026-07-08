# Docker

> Status: Reviewed — 2026-07-02

Container image conventions for the 12 backend services ([04_Architecture/Microservices.md](../04_Architecture/Microservices.md)) and the Admin console. Mobile apps (Customer/Driver) are not containerized — see [08_Frontend](../08_Frontend/) for their build process.

> **MVP note (ADR-010) *(added 2026-07-09)*.** At MVP the 12 boundaries build into **one image** (the modular monolith — [../04_Architecture/ArchitectureDecisionRecord.md](../04_Architecture/ArchitectureDecisionRecord.md#adr-010-ship-as-a-modular-monolith-at-mvp-extractable-to-the-12-services-later)); the per-service image conventions here are the **extraction target**. The count and boundaries stand; separate images per service arrive as modules are extracted.

## Standard Backend Dockerfile Pattern

```dockerfile
# Multi-stage build — keeps final image small and free of build-time dependencies
FROM python:3.12-slim AS builder
WORKDIR /app
COPY pyproject.toml poetry.lock ./
RUN pip install poetry && poetry export -f requirements.txt --output requirements.txt
RUN pip install --no-cache-dir -r requirements.txt --target=/deps

FROM python:3.12-slim
WORKDIR /app
COPY --from=builder /deps /usr/local/lib/python3.12/site-packages
COPY app/ ./app
COPY alembic/ ./alembic
COPY main.py .
USER appuser  # non-root, see 07_Security
EXPOSE 8000
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

Every service in [09_Backend/FolderStructure.md](../09_Backend/FolderStructure.md) follows this same multi-stage pattern — consistent images make [Kubernetes.md](Kubernetes.md) deployment manifests near-identical across services, differing mainly in service name and resource limits.

## Non-Root User

All containers run as a non-root `appuser`, not root — standard hardening practice, referenced from [07_Security/OWASP.md](../07_Security/OWASP.md) A05 (Security Misconfiguration).

## Image Tagging

`<service-name>:<semver>-<git-sha-short>`, e.g., `ride-service:1.2.0-a3f9c1e` — matches the versioning approach in [GitStrategy.md](GitStrategy.md), so any running container can be traced back to an exact commit.

## Admin Console (React Admin) Image

Built as a static asset bundle served via a lightweight Nginx container (or served directly from CloudFront/S3, per [04_Architecture/DeploymentArchitecture.md](../04_Architecture/DeploymentArchitecture.md) — final choice tracked there, not duplicated here).

## Image Scanning

Every image is scanned for known vulnerabilities in CI before push to the registry ([CI-CD.md](CI-CD.md)) — a build with critical vulnerabilities in dependencies does not get deployed, matching [07_Security/OWASP.md](../07_Security/OWASP.md) A06 (Vulnerable and Outdated Components).

## Local Development

Local development uses these same Dockerfiles via [DockerCompose.md](DockerCompose.md), not a separate "dev mode" image — keeps local environment behavior close to production, reducing "works on my machine" drift.

## Related

- [DockerCompose.md](DockerCompose.md) — local multi-service orchestration
- [Kubernetes.md](Kubernetes.md) — production orchestration of these images
