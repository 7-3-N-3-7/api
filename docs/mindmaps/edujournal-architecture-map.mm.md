# EduJournal Platform Arkitektur

## Frontend (Dual-App & Next.js BFF)
- `apps/landing` — Zero-Trust Gateway
  - Offentlig landing page (flersproget via `next-intl`)
  - OAuth2/OIDC login-redirect mod Keycloak IAM
- `apps/dashboard` — Next.js 16 + React 19 Portal
  - BFF Proxy (`/api/backend/[...path]`)
  - NextAuth JWT session & token refresh
  - `<RoleGuard />` RBAC (`CLIENT`, `THERAPIST`, `ADMIN`)
- 2-Fils Frontend Core (1:1 symmetri med Backend)
  - `baseDomainCore.ts` (`BaseApiService`, `DomainGuard`, `ErrorCode`, `ProblemDetail`)
  - `baseUiCore.tsx` (`useBaseCrud`, `ConfirmActionDialog`, `ProblemAlert`, `WorkspaceShell`)
- Kontraktsikkerhed
  - `src/generated/api-types.ts` auto-genereret fra OpenAPI 3.1.0 SSOT
  - `npm run check:api-types` verificerer SHA-256 paritet i CI

## Backend (Spring Boot 4.2.1 / Java 25 LTS / Jakarta EE 11)
- 2-Fils Backend CRUD Core + JGit Plumbing (`com.platform.core`)
  - `BaseDomainCore.java` (`Identifiable`, `HasId`, `ErrorCode`, `BaseRepository`, `BaseService`)
  - `BaseWebCore.java` (`BaseController`, global RFC 7807/9457 `ProblemDetail` handler)
  - `GitBranchStorage.java` (fysiske `refs/heads/*` JGit-branches via in-memory `DirCache` & CAS `RefUpdate`)
- Virtual Threads & Bounded HikariCP
  - `spring.threads.virtual.enabled=true` + `spring.jpa.open-in-view=false`
  - `edujournal-hikari-pool` (`maximum-pool-size=20` mod PostgreSQL `max_connections=40`)
- Indkapslede Vertical Feature Slices (`com.platform.features.*`)
  - `AppointmentFeature` — booking, konflikttjek & Timefold AI Solver
  - `ClinicPlatformFeature` — CVR-organisationer, ydelser & klient-terapeut-handshakes
  - `FinanceFeature` — fakturering, hovedbog, forudbetaling & Vipps/MobilePay
  - `I18nFeature` — dynamiske sprogordbøger i MongoDB
  - `JournalFeature` — patientjournaler, fortrolige terapeutnoter & JGit revisionsspor
  - `ManagementFeature` — kliniske KPI'er & driftsoverblik
  - `PsychotraumatologyFeature` — DSM-5 PCL-5 screening (score 0–80, grænseværdi 33)
  - `UserFeature` — brugerstyring, profilopslag & sundhedstjek
- Tværgående Infrastruktur (`com.platform.config`)
  - `SecurityConfig` — OAuth2 Resource Server JWT + rolle-mapping
  - `PlatformCacheService` — Redis caching & invalidering
  - `PlatformEventService` — Kafka domæneevents
  - `OpenApiConfig` — deterministisk OpenAPI 3.1.0 eksport (Springdoc 3.3.0 / Jackson 3)

## Polyglot Persistens & Runtime
- PostgreSQL (`business-db`) — transaktionelle entiteter (brugere, klinikker, aftaler, handshakes, finans, PCL-5)
- MongoDB (`i18n_dictionaries`) — dynamiske flersprogede ordbøger
- Eclipse JGit (`journal-repo`) — uforanderligt revisionsspor på fysiske Git-branches (`refs/heads/*`) & privatlivsfiltrering
- Redis — hurtig read-through cache for i18n & opslagsdata
- Apache Kafka — asynkrone domæneevents på tværs af slices
- Edge & Identitet
  - Traefik Reverse Proxy (TLS + `strip-bff-identity` header-beskyttelse på `/api`)
  - Keycloak IAM (saniteret produktions-realm + Docker Secrets)

## CI/CD & Container Supply Chain
- Central kontrolplan i `7-3-N-3-7/api`
- Staging (`:dev`)
  - Deterministisk OpenAPI-eksport & SHA-256 paritetstjek
  - GHCR build & push (`backend:dev`, `frontend:dev`)
  - SLSA Build Provenance Attestations + Trivy SARIF (CodeQL v4)
  - `staging-latest` GitHub Pre-release med `staging-manifest.json`
- Produktion (`:main` & Semver `vX.Y.Z`)
  - Digest-baseret promotion uden genbyg (`docker buildx imagetools create`)
  - OpenAPI SHA-256 verificering før promotion & rollback
  - Watchtower automatisk opdatering mod `:main`
