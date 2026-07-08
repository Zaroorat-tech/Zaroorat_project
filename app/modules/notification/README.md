# Notification module

> Scaffold — no business logic yet. See [docs/specs/BUILD-ROADMAP.md](../../../docs/specs/BUILD-ROADMAP.md).

Bounded context: **notification** — one of the 12 boundaries kept as a module under the
ADR-010 modular monolith. Owns its own DB schema (`notification`); no cross-schema FKs.
The ONLY surface other modules may import is [`public.py`](public.py) — never reach
into another module's `repository/` or `models/`.

## Layers
| Folder | Responsibility |
|---|---|
| `api/` | HTTP routers + route-scoped deps (thin) |
| `application/` | use-case orchestration, transactions, event publishing |
| `domain/` | pure business rules — entities, value objects, domain services (no I/O) |
| `repository/` | data access, this schema only |
| `models/` | SQLAlchemy ORM |
| `schemas/` | request / response / internal DTOs |
| `mapper/` | ORM ↔ domain ↔ DTO conversions |
| `validators/` | validation rules |
| `permissions/` | authorization checks |
| `events/` | domain events (transactional outbox) |
| `tasks/` | background workers + scheduled jobs |
| `tests/` | module tests |

Root files: `public.py` (module boundary), `enums.py` (authoritative domain enums),
`constants.py`, `exceptions.py`, `FLOW.md`.

Full layer rules: [docs/09_Backend/FolderStructure.md](../../../docs/09_Backend/FolderStructure.md).
