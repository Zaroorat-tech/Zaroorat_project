# Documentation Index

> One line per document. This is the navigational table of contents for the Zaroorat spec set. Authoritative scope lives in [01_Business/RuleTraceabilityMatrix.md](01_Business/RuleTraceabilityMatrix.md); review history in [ReviewRemediationLog.md](ReviewRemediationLog.md).

## Root
- [../CLAUDE.md](../CLAUDE.md) — Guidance for AI/Claude Code instances working in this repo.
- [ReviewRemediationLog.md](ReviewRemediationLog.md) — One-page record of the architecture review and every change made.

## 00_Project_Overview — why the platform exists and the plan
- [README.md](00_Project_Overview/README.md) — Entry point and how the docs tree is organized.
- [Vision.md](00_Project_Overview/Vision.md) — Mission and guiding principles (union-first, transparent pricing).
- [Goals.md](00_Project_Overview/Goals.md) — Measurable platform and product goals (source of NFR targets).
- [ProjectScope.md](00_Project_Overview/ProjectScope.md) — In-scope vs out-of-scope for V1 (a scope source of truth).
- [Roadmap.md](00_Project_Overview/Roadmap.md) — Phases and per-phase exit criteria.
- [Milestones.md](00_Project_Overview/Milestones.md) — Concrete milestones (M1.x…) tied to the roadmap.
- [Glossary.md](00_Project_Overview/Glossary.md) — Shared vocabulary (GBV, dispatch, zone, ETA, contribution margin).

## 01_Business — commercial model and rules
- [BRD.md](01_Business/BRD.md) — Business Requirements Document: the full commercial case.
- [BusinessRules.md](01_Business/BusinessRules.md) — 138 numbered, testable rules (BR-x) across 32 categories.
- [RuleTraceabilityMatrix.md](01_Business/RuleTraceabilityMatrix.md) — **Authoritative scope map**: every BR → V1/P2/Future + implementing artifact.
- [BusinessWorkflow.md](01_Business/BusinessWorkflow.md) — 22 operational workflows (union/driver onboarding, payout, disputes, SOS…).
- [PricingModel.md](01_Business/PricingModel.md) — How a rider's fare is calculated.
- [CommissionModel.md](01_Business/CommissionModel.md) — How fare revenue is split between Zaroorat, drivers, and unions.
- [RevenueModel.md](01_Business/RevenueModel.md) — Revenue streams and unit-economics/break-even framing.
- [CompetitorResearch.md](01_Business/CompetitorResearch.md) — Market landscape (Uber/Ola/Aala Cabs) and open research questions.
- [RiskAnalysis.md](01_Business/RiskAnalysis.md) — Business/operational/financial risk registers (likelihood × impact).

## 02_Product — journeys and product scope
- [PRD.md](02_Product/PRD.md) — Product Requirements Document.
- [CustomerJourney.md](02_Product/CustomerJourney.md) — Local and tourist rider journeys.
- [DriverJourney.md](02_Product/DriverJourney.md) — Independent and union driver onboarding/operation.
- [AdminJourney.md](02_Product/AdminJourney.md) — Ops staff journeys in the Admin console.
- [FeatureList.md](02_Product/FeatureList.md) — Must/Should/Could feature prioritization by app.
- [Modules.md](02_Product/Modules.md) — Product modules (map to DDD bounded contexts).
- [MVP.md](02_Product/MVP.md) — The MVP cut line.
- [ReleasePlan.md](02_Product/ReleasePlan.md) — Release strategy (date-fixed vs scope-flexible releases).

## 03_Requirements — the numbered requirement IDs
- [FunctionalRequirements.md](03_Requirements/FunctionalRequirements.md) — FR-x, grouped by module.
- [NonFunctionalRequirements.md](03_Requirements/NonFunctionalRequirements.md) — NFR-x (performance, availability, security, resilience).
- [UseCases.md](03_Requirements/UseCases.md) — UC-x: precondition / main flow / alternate flows for high-risk flows.
- [UserStories.md](03_Requirements/UserStories.md) — US-x: brief intent statements.
- [AcceptanceCriteria.md](03_Requirements/AcceptanceCriteria.md) — AC-x: pass/fail criteria per requirement.
- [ErrorScenarios.md](03_Requirements/ErrorScenarios.md) — ES-x: failure modes and required behavior.

## 04_Architecture — system design
- [HLD.md](04_Architecture/HLD.md) — High-level design: system context, tech stack, key decisions.
- [LLD.md](04_Architecture/LLD.md) — Low-level design: per-service internal design.
- [Microservices.md](04_Architecture/Microservices.md) — The 12 services, boundaries, communication, dispatch design.
- [DDD.md](04_Architecture/DDD.md) — Bounded contexts, aggregates, ubiquitous language.
- [C4Model.md](04_Architecture/C4Model.md) — C4 context/container views.
- [ComponentDiagram.md](04_Architecture/ComponentDiagram.md) — Standard internal component layout of a service.
- [EventArchitecture.md](04_Architecture/EventArchitecture.md) — Domain event catalog, delivery guarantees, transactional outbox.
- [DataFlow.md](04_Architecture/DataFlow.md) — How data moves for the key flows (booking, payment, verification).
- [SequenceDiagrams.md](04_Architecture/SequenceDiagrams.md) — Service-level sequence flows for the use cases.
- [ArchitectureDecisionRecord.md](04_Architecture/ArchitectureDecisionRecord.md) — ADRs (ADR-001…ADR-007), append-only.
- [DeploymentArchitecture.md](04_Architecture/DeploymentArchitecture.md) — Deployment topology and environments.
- [CapacityModel.md](04_Architecture/CapacityModel.md) — Load/throughput math: regional MVP vs. hyperscale, scaling triggers.
- [IndustryBenchmark.md](04_Architecture/IndustryBenchmark.md) — Uber/Rapido/Ola vs. Zaroorat: where to adopt, defer, or deliberately diverge + why.

## 05_Database — persistence
- [Schema.md](05_Database/Schema.md) — Table definitions, one section per service schema.
- [ERDiagram.md](05_Database/ERDiagram.md) — Mermaid ER diagrams (visual complement to Schema).
- [DataDictionary.md](05_Database/DataDictionary.md) — Column-level definitions for the highest-consequence tables.
- [IndexStrategy.md](05_Database/IndexStrategy.md) — Indexes driven by query patterns (incl. geospatial GiST).
- [AuditTables.md](05_Database/AuditTables.md) — Which tables are append-only/audit-grade and why.
- [NamingConvention.md](05_Database/NamingConvention.md) — snake_case, plural tables, UUID PKs, money as numeric.
- [MigrationStrategy.md](05_Database/MigrationStrategy.md) — How schema changes ship safely (Alembic, two-reviewer gate).
- [PartitionStrategy.md](05_Database/PartitionStrategy.md) — Trigger-based partitioning (not pre-emptive at MVP).
- [BackupStrategy.md](05_Database/BackupStrategy.md) — Backup mechanics, RPO/RTO, retention.

## 06_APIs — API contracts
- [CustomerAPI.md](06_APIs/CustomerAPI.md) — Customer-app endpoints.
- [DriverAPI.md](06_APIs/DriverAPI.md) — Driver registration, verification, availability, earnings, location ingest.
- [RideAPI.md](06_APIs/RideAPI.md) — Ride estimate/create/track/cancel + driver-side status/accept/reject.
- [PaymentAPI.md](06_APIs/PaymentAPI.md) — UPI/cash payment + gateway webhook.
- [WalletAPI.md](06_APIs/WalletAPI.md) — Driver ledger, receivables, payout runs, reconciliation.
- [AdminAPI.md](06_APIs/AdminAPI.md) — Aggregated, RBAC-gated Admin console API.
- [NotificationAPI.md](06_APIs/NotificationAPI.md) — Device-token registration, preferences, event-driven delivery.
- [Authentication.md](06_APIs/Authentication.md) — OTP request/verify, token refresh, logout contracts.
- [ErrorCodes.md](06_APIs/ErrorCodes.md) — ZRT-xxxx error code catalog.
- [OpenAPI.yaml](06_APIs/OpenAPI.yaml) — Machine-readable OpenAPI spec.
- [PostmanCollection.json](06_APIs/PostmanCollection.json) — Postman collection for the APIs.

## 07_Security — security and compliance
- [Authentication.md](07_Security/Authentication.md) — OTP/rate-limiting auth design.
- [Authorization.md](07_Security/Authorization.md) — Resource-level (IDOR) authz + internal east-west auth.
- [RBAC.md](07_Security/RBAC.md) — Roles and admin sub-roles, least-privilege allowlist.
- [JWT.md](07_Security/JWT.md) — Access-token structure, RS256, revocation.
- [RefreshTokens.md](07_Security/RefreshTokens.md) — Rotation-on-use, reuse detection.
- [Encryption.md](07_Security/Encryption.md) — TLS, AES-256 at rest, field-level PII + blind index.
- [Secrets.md](07_Security/Secrets.md) — Secrets Manager / KMS, rotation, IRSA.
- [OWASP.md](07_Security/OWASP.md) — OWASP Top 10 mitigations mapping.
- [ThreatModel.md](07_Security/ThreatModel.md) — STRIDE threat model for the highest-risk flows.
- [PCI.md](07_Security/PCI.md) — PCI scope reduction (UPI-only, no card data).
- [ISO27001.md](07_Security/ISO27001.md) — ISO 27001 alignment/controls.
- [AuditLogs.md](07_Security/AuditLogs.md) — Admin-action audit log (distinct from domain audit trail).
- [DataGovernance.md](07_Security/DataGovernance.md) — DPDP 2023, RBI localization, retention schedule, crypto-shred erasure.

## 08_Frontend — React Native apps + Admin console
- [DesignSystem.md](08_Frontend/DesignSystem.md) — Design principles and component philosophy.
- [Theme.md](08_Frontend/Theme.md) — Design tokens (color, type, spacing).
- [Components.md](08_Frontend/Components.md) — Shared and app-specific component inventory.
- [Screens.md](08_Frontend/Screens.md) — Screen inventory per app, mapped to journeys/MVP.
- [Navigation.md](08_Frontend/Navigation.md) — Navigation structure between screens.
- [StateManagement.md](08_Frontend/StateManagement.md) — Server/UI/offline-queue state layers.
- [FolderStructure.md](08_Frontend/FolderStructure.md) — Mobile/monorepo folder layout.
- [Performance.md](08_Frontend/Performance.md) — Client performance targets and techniques.

## 09_Backend — FastAPI conventions
- [ServiceArchitecture.md](09_Backend/ServiceArchitecture.md) — Layering (controller/service/repository).
- [FolderStructure.md](09_Backend/FolderStructure.md) — Standard per-service folder layout.
- [RepositoryPattern.md](09_Backend/RepositoryPattern.md) — Data-access via repositories.
- [DatabaseAccess.md](09_Backend/DatabaseAccess.md) — SQLAlchemy usage, connection pooling, parameterized queries.
- [DependencyInjection.md](09_Backend/DependencyInjection.md) — DI conventions.
- [ExceptionHandling.md](09_Backend/ExceptionHandling.md) — Mapping exceptions to the API error contract.
- [CodingGuidelines.md](09_Backend/CodingGuidelines.md) — Style, discipline, testing expectations.
- [Caching.md](09_Backend/Caching.md) — Redis caching strategy and what is deliberately not cached.
- [BackgroundJobs.md](09_Backend/BackgroundJobs.md) — Scheduled/async jobs (payout, match timeout, expiry sweeps).

## 10_DevOps — infrastructure and pipelines
- [CI-CD.md](10_DevOps/CI-CD.md) — Pipeline stages, per-service pipelines, migration safety.
- [Docker.md](10_DevOps/Docker.md) — Container image conventions.
- [DockerCompose.md](10_DevOps/DockerCompose.md) — Local dev topology.
- [Kubernetes.md](10_DevOps/Kubernetes.md) — Cluster config, HPA, NetworkPolicies, IRSA secrets.
- [Helm.md](10_DevOps/Helm.md) — Parameterized chart for the services.
- [Terraform.md](10_DevOps/Terraform.md) — Infrastructure as code.
- [GitStrategy.md](10_DevOps/GitStrategy.md) — Branching, PR policy, conventional commits.

## 11_Testing — test strategy
- [TestingStrategy.md](11_Testing/TestingStrategy.md) — Test pyramid, traceability, contract testing, coverage priorities.
- [UnitTesting.md](11_Testing/UnitTesting.md) — Unit-test conventions for service business logic.
- [IntegrationTesting.md](11_Testing/IntegrationTesting.md) — Real-DB and cross-service integration tests.
- [SecurityTesting.md](11_Testing/SecurityTesting.md) — OWASP test cases + new-control tests.
- [LoadTesting.md](11_Testing/LoadTesting.md) — Load scenarios (incl. location-ingest storm) + chaos.
- [PerformanceTesting.md](11_Testing/PerformanceTesting.md) — Latency correctness at normal volume.

## 12_Deployment — release and runtime
- [AWS.md](12_Deployment/AWS.md) — AWS service inventory.
- [Production.md](12_Deployment/Production.md) — Production environment definition.
- [BlueGreen.md](12_Deployment/BlueGreen.md) — Blue-green deployment mechanics.
- [Rollback.md](12_Deployment/Rollback.md) — Rollback procedure.
- [Scaling.md](12_Deployment/Scaling.md) — Scaling approach (HPA, replicas).
- [Monitoring.md](12_Deployment/Monitoring.md) — Observability layers, priority alerting, distributed tracing.

## 13_Operations — running it live
- [Runbooks.md](13_Operations/Runbooks.md) — Operational runbooks.
- [IncidentResponse.md](13_Operations/IncidentResponse.md) — Incident process and severities.
- [DisasterRecovery.md](13_Operations/DisasterRecovery.md) — DR scenarios and procedure (India-only region constraint).
- [Alerts.md](13_Operations/Alerts.md) — Alerting policy.
- [Maintenance.md](13_Operations/Maintenance.md) — Routine maintenance procedures.

## diagrams — Mermaid source (rendered images not yet exported)
- [C4/](diagrams/C4/README.md) · [HLD/](diagrams/HLD/README.md) · [LLD/](diagrams/LLD/README.md) · [ERD/](diagrams/ERD/README.md) · [Sequence/](diagrams/Sequence/README.md) · [Deployment/](diagrams/Deployment/README.md) · [Class/](diagrams/Class/README.md) · [Flowcharts/](diagrams/Flowcharts/README.md) · [Network/](diagrams/Network/README.md)

## specs — Spec-Driven Development (per-feature)
- [specs/README.md](specs/README.md) — SDD process, stage gates, Definition of Done, compose-don't-duplicate rule.
- [specs/TEMPLATE.md](specs/TEMPLATE.md) — Composition-style feature-spec template.
- [specs/ride-booking/SPEC.md](specs/ride-booking/SPEC.md) — Worked pilot: ride-booking feature spec with task breakdown.
- [specs/auth-onboarding/SPEC.md](specs/auth-onboarding/SPEC.md) — FEAT-02: phone/OTP identity, sessions, account lifecycle (In Review).
- [specs/payments-commission/SPEC.md](specs/payments-commission/SPEC.md) — FEAT-03: cash/UPI capture, commission ledger, payout reconciliation (In Review).
- [specs/driver-verification/SPEC.md](specs/driver-verification/SPEC.md) — FEAT-04: document review, activation gate, vehicle expiry enforcement (In Review).
- [specs/trust-safety/SPEC.md](specs/trust-safety/SPEC.md) — FEAT-05: offline-guaranteed SOS, trip-share, ratings (In Review).
- [specs/pricing-zone-config/SPEC.md](specs/pricing-zone-config/SPEC.md) — FEAT-06: zones, rate cards, fare-floor union gate, maker-checker (In Review).
