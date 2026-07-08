"""API v1 · versioned router aggregator (modular monolith, ADR-010).

The single mount point for every module's routes under `/api/v1`, matching the
`app/api/v1/` layer in docs/09_Backend/FolderStructure.md. Modules own their
routes in app/modules/<name>/router.py; this file only composes them and pins
the version prefix — so a future `/api/v2` is an additive sibling, never an
edit to existing routes.

Register each module's router here as it is built, one task at a time
(docs/specs/BUILD-ROADMAP.md), e.g.:

    from app.modules.ride.api.router import router as ride_router
    api_v1.include_router(ride_router)
"""

from fastapi import APIRouter

api_v1 = APIRouter(prefix="/api/v1")

# Module routers mount here as each module is built. Intentionally empty until
# the first router exists (scaffold — see BUILD-ROADMAP.md).
