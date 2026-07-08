"""zaroorat_shared.geo — geo primitives (coordinates, distance, encoding).

Scaffold only — NO logic yet. Shared spatial helpers used across
geography-service (PostGIS zones/geofences) and location-service (Redis GEO)
and ride dispatch — see docs/04_Architecture/Microservices.md. Ships in the
shared lib, NOT a per-service `shared/` folder, per
docs/09_Backend/FolderStructure.md.
"""
