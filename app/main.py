"""Zaroorat Ride — single FastAPI app factory (modular monolith, ADR-010).

Boots today with a /health check. Module routers get mounted under `/api/v1`
via the versioned aggregator (app/api/v1/, per docs/09_Backend/FolderStructure.md)
as each module is built, one task at a time (docs/specs/BUILD-ROADMAP.md). You
register routers in app/api/v1/__init__.py, not here:

    from app.modules.ride.api.router import router as ride_router
    api_v1.include_router(ride_router)

Keep this the ONLY app factory; every module composes into it. /health stays
unversioned — infra probes it, it is not a client-facing API.
"""

from fastapi import FastAPI

from app.api.v1 import api_v1

app = FastAPI(title="Zaroorat Ride API", version="0.1.0")

app.include_router(api_v1)


@app.get("/health", tags=["ops"])
def health() -> dict[str, str]:
    return {"status": "ok"}
