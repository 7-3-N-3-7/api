# Krav → Vertical Slice → Test Gate → Release Sporbarhed

## 1. Funktionelle Krav (FK-01 – FK-07)
- **FK-01: Identitet & Bruger** (`UC1`, `US-01`)
  - Backend: `UserFeature.java` + `SecurityConfig.java`
  - Frontend: `UserFeature.tsx` + `authGateway.ts` + NextAuth BFF
  - Fælles BDD-kontrakt: `specs/features/user.feature`
- **FK-02: Klinik-onboarding (CVR/IBAN)** (`UC2`, `US-02`)
  - Backend: `ClinicPlatformFeature.java` (8-cifret CVR + IBAN-format + Keycloak-rollesynk)
  - Frontend: `ClinicPlatformFeature.tsx` + `/api/backend/[...path]`
  - Fælles BDD-kontrakt: `specs/features/clinic.feature`
- **FK-03: Markedsplads & Ydelser** (`UC2`, `US-03`)
  - Backend: `ClinicPlatformFeature.java` + `ManagementFeature.java`
  - Frontend: `ClinicPlatformFeature.tsx` + `ManagementFeature.tsx`
  - Fælles BDD-kontrakt: `specs/features/clinic.feature` & `management.feature`
- **FK-04: Konfliktfri Booking & AI** (`UC3`, `US-04`–`US-07`)
  - Backend: `AppointmentFeature.java` (Timefold Solver `HardSoftScore` + JGit audit)
  - Frontend: `AppointmentFeature.tsx` + `BookingFeature.tsx` (`<RoleGuard />`)
  - Fælles BDD-kontrakt: `specs/features/appointment.feature`
- **FK-05: Samtykke-Handshake** (`UC4`, `US-08`)
  - Backend: `ClientTherapistHandshake` (`ACTIVE` / `REVOKED` pr. branch & udløb)
  - Port: `HandshakePort` mellem `ClinicPlatformFeature` og `JournalFeature`
  - Fælles BDD-kontrakt: `specs/features/clinic.feature` & `journal.feature`
- **FK-06: Journal & JGit Revisionsspor** (`UC5`–`UC6`, `US-09`)
  - Backend: `JournalFeature.java` (Eclipse JGit SHA-1 + `INTERNAL_MEDICAL_NOTES` privatlivsfiltrering)
  - Frontend: `JournalFeature.tsx` (Markdown + diff-historik)
  - Fælles BDD-kontrakt: `specs/features/journal.feature`
- **FK-07: PCL-5 Screening & i18n** (`UC7`, `US-10`)
  - Backend: `PsychotraumatologyFeature.java` (DSM-5 score 0–80, cut-off ≥ 33) + `I18nFeature.java` (MongoDB/Redis)
  - Frontend: `PsychotraumatologyFeature.tsx` + `I18nFeature.tsx` (`next-intl` 5 sprog)
  - Fælles BDD-kontrakt: `specs/features/psychotraumatology.feature` & `i18n.feature`

## 2. Non-Funktionelle Krav (NFK-01 – NFK-06)
- **NFK-01: Decoupling**
  - 3 fysiske repos (`api`, `backend`, `frontend`) + `package-private` Vertical Slices
  - Verifikation: `GenericBaseArchitectureTest` + REST Assured + Cucumber.js
- **NFK-02: Maintainability (100 % Gates)**
  - Backend: 6 JaCoCo-tællere = 100 % i både lokal Maven (`jacoco:check`) og CI (`0.8.16`)
  - Frontend + `sdlc/core/`: 4 Istanbul-tællere = 100 % i Vitest
  - Verifikation: `npm run sdlc:verify` (`SDLC Full-Stack Gate`)
- **NFK-03: Security & GDPR**
  - Traefik `strip-bff-identity` + Keycloak OIDC JWT + `<RoleGuard />`
  - 4 sekventielle JGit-privatlivsfiltre (0 % terapeutadgang til private klient-commits)
- **NFK-04: Zero-Plaintext Secrets**
  - 0 nøgler i Git; read-only `/run/secrets/*` via `entrypoint-secrets.sh`
  - Sanitized `EduJournal-realm.prod.json` + Trivy SARIF scan
- **NFK-05: Auditability**
  - Kryptografisk SHA-1 hash, forfatter, tidsstempel og fysiske Git-branches (`refs/heads/*`) i Eclipse JGit (`GitBranchStorage`)
  - Persistent `journal_repo_data` Docker-volumen
- **NFK-06: 1:1 Arkitektursymmetri**
  - Backend 2-Fils Core (`BaseDomainCore.java` + `BaseWebCore.java`)
  - Frontend 2-Fils Core (`baseDomainCore.ts` + `baseUiCore.tsx`) + RFC 7807 `ProblemDetail`
  - Fælles kontrakt: `specs/features/core_architecture.feature`

## 3. Kontrakt- & Testsporbarhed (CI Gates)
- **Delt Gherkin SSOT (`specs/features/`)**
  - Scenarier tagget med `@issue-N`, `@parent-N`, `@fullstack`
  - Afvikles ensartet i både Cucumber-JVM (backend) og Cucumber.js (frontend)
- **OpenAPI 3.1.0 SSOT (`specs/openapi/openapi.json`)**
  - Deterministisk eksport i `OpenApiExportTest` (74 paths / 75 schemas)
  - SHA-256 kontraktvalidering mod `frontend/src/generated/api-types.ts`
- **GitHub Projects v2 Tilstandsmaskine (`sdlc-domain.ts`)**
  - `Backlog` → `Spec Ready` → `Invalid (Outer BDD)` → `Inner TDD` → `Valid Gate` → `Done` → `Released`
  - Automatisk `Regression` ved fejlet `@issue-N` på eksisterende funktionalitet

## 4. Supply Chain, Release & Living Documentation
- **Staging (`dev` → `staging-latest` / `:dev`)**
  - Bygger GHCR images (`backend:dev`, `frontend:dev`)
  - SLSA Build Provenance attestations + Trivy vulnerability SARIF
- **Produktion (`main` → `:main` + `v0.1.0`)**
  - Digest-baseret promotion (SHA-256) uden rebuild
  - Watchtower rolling restart + deterministisk digest-rollback
- **Docs-as-Code Portal (`7-3-n-3-7.github.io/api/`)**
  - Mermaid (UML/flow/ER/state) + PlantUML + D2 (C4 & Zero-Trust)
  - Markmap (interaktive mindmaps) + AsciiFlow (IDE/terminal) + Live Codegen
  - Kontekstuelle GitHub-links direkte fra hvert diagram til kildekode og `.feature`-filer
