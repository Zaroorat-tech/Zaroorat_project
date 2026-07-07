# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this repository is

This is a **documentation-only specification repository** for **Zaroorat Ride**, a ride-hailing platform for Jammu & Kashmir (Srinagar + tourist corridors). There is **no application code yet** — the entire repo is the pre-development design/spec set under `docs/`. Do not look for `package.json`, test suites, or build tooling; there are no build, lint, or test commands. Work here is reading, reviewing, and editing Markdown (plus Mermaid diagrams, one OpenAPI YAML, and one Postman JSON).

The **intended** implementation stack (documented, not yet built): React Native (Expo) apps, FastAPI (Python) services, PostgreSQL + PostGIS, Redis, Kafka, S3/MinIO, Docker/Kubernetes on AWS `ap-south-1`.

## Structure

`docs/` is organized into 14 numbered domain folders (`00_Project_Overview` … `13_Operations`) plus `docs/diagrams/` (Mermaid **source is authoritative**; rendered images belong in the per-type folders but are largely not yet exported) and `docs/specs/` (per-feature SDD specs). Start from **[docs/INDEX.md](docs/INDEX.md)** — a one-line-per-file map of the whole tree. `docs/ReviewRemediationLog.md` is the top-level record of the architecture-review remediation history.

## The cross-reference system (most important thing to understand)

The docs are bound together by **stable IDs** that thread across folders — this is the connective tissue, and it is why edits must be made carefully:

- **BR-x** business rules ([01_Business/BusinessRules.md](docs/01_Business/BusinessRules.md), 138 rules) · **FR-x** functional · **NFR-x** non-functional · **AC-x** acceptance criteria · **UC-x** use cases · **US-x** user stories · **ES-x** error scenarios · **ADR-x** architecture decisions · **ZRT-xxxx** API error codes.
- Almost every claim links to the ID that justifies it, via **relative Markdown links** (e.g., `[Schema.md](../05_Database/Schema.md)`). Preserve this — when you add a claim, link its basis; when you reference another doc, use a relative link, not prose.
- Changing the meaning of an ID (e.g., a BR) means updating **every doc that references it**. Grep the ID before editing.

### Spec-Driven Development layer

`docs/specs/` holds **vertical, per-feature specs** that compose the horizontal docs into one place per feature and add feature-only content (tasks, acceptance criteria, validation). The workflow is `spec → review → design → tasks → build → validate`; see [docs/specs/README.md](docs/specs/README.md) for gates and Definition of Done, [docs/specs/TEMPLATE.md](docs/specs/TEMPLATE.md) for the template, and [docs/specs/ride-booking/SPEC.md](docs/specs/ride-booking/SPEC.md) for the worked pilot. **Feature specs compose, they do not duplicate** — they link BR/FR/API/schema by ID; they never restate them. When implementing a feature, work from its `SPEC.md` task breakdown, one task at a time.

### Scope is defined in one authoritative place

Three docs historically disagreed about what is in scope: `BusinessRules.md`, `02_Product/FeatureList.md`/`ProjectScope.md`, and `05_Database/Schema.md`. **[01_Business/RuleTraceabilityMatrix.md](docs/01_Business/RuleTraceabilityMatrix.md) is the source of truth** — it maps every rule to a Phase (V1 / P2 / Future) and its implementing artifact. When scoping work or deciding whether something is V1, read the matrix, not the rule list alone. A rule existing in `BusinessRules.md` does **not** mean it is V1.

## Architecture invariants (span many files — get these right)

- **12 microservices**, per-service Postgres schema, **no cross-service foreign keys**. Cross-service references are plain UUID columns kept consistent via **domain events + the transactional outbox** (each publisher writes an `outbox` row in the same transaction as its state change). See [Microservices.md](docs/04_Architecture/Microservices.md), [EventArchitecture.md](docs/04_Architecture/EventArchitecture.md).
- **Spatial layer is central:** `geography-service` (PostGIS zone boundaries/geofences) and `location-service` (Redis GEO driver-location ingest — the **highest-write-volume path**, scaling with online drivers not rides). Dispatch = nearest via location-service + eligibility via driver-service + `ride_offers` with a Redis lock so exactly one accept wins.
- **Financial correctness:** `numeric` (never float) for money; append-only ledgers (`commission_ledger_entries`, `fares` immutable via DB trigger); corrections are new rows, never edits. See [AuditTables.md](docs/05_Database/AuditTables.md).
- **Ride lifecycle** is the 11-state BR-56 machine; no skipped transitions (BR-57). Client mirrors the exact enum, never inventing states.
- **Scale framing:** the design targets a **regional MVP**, not the hyperscale numbers a reviewer might assume. [CapacityModel.md](docs/04_Architecture/CapacityModel.md) shows where the regional design holds vs. where a hyperscale target would force re-architecture. Keep this distinction when reasoning about scalability.

## Editing conventions

- **Consistency across linked docs is the priority.** A schema change must propagate to [ERDiagram.md](docs/05_Database/ERDiagram.md), [IndexStrategy.md](docs/05_Database/IndexStrategy.md), [DataDictionary.md](docs/05_Database/DataDictionary.md), and any `Related DB Tables` fields in [BusinessWorkflow.md](docs/01_Business/BusinessWorkflow.md). Adding a service touches Microservices/LLD/HLD/DeploymentArchitecture/Schema/Index and the service count (currently **12** — appears in many files).
- **Append, don't rewrite, decisions.** ADRs are never rewritten; a changed decision gets a new ADR that supersedes the old one (mark the old one's status). Follow the same spirit elsewhere.
- **Status & dated notes.** Docs carry a `> Status: Reviewed — YYYY-MM-DD` header; substantive additions are annotated inline with a date (e.g., `*(added 2026-07-03)*`). Match this style.
- **Naming** ([NamingConvention.md](docs/05_Database/NamingConvention.md)): snake_case, plural tables, `id` UUID PKs, `numeric` money suffixed `_amount`/`_rate`, per-service schema named after the service.
- Deferred features (P2/Future) are stated **explicitly** (e.g., "deferred to Phase 2 per RuleTraceabilityMatrix"), never silently omitted — so scope stays honest.

## VS Code / links

When referencing files or code locations in responses, use relative Markdown links (`[file.md](path)`), not bare paths or backticks — this repo is authored and read primarily in VS Code where those links are clickable.
