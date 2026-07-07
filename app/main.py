"""Zaroorat Ride — single FastAPI app factory (modular monolith, ADR-010).

Boots today with a /health check. Module routers get mounted here as each is
built, one task at a time (docs/specs/BUILD-ROADMAP.md):

    from app.modules.identity.router import router as identity_router
    app.include_router(identity_router)

Keep this the ONLY app factory; every module composes into it.
"""

from fastapi import FastAPI

app = FastAPI(title="Zaroorat Ride API", version="0.1.0")


@app.get("/health", tags=["ops"])
def health() -> dict[str, str]:
    return {"status": "ok"}
