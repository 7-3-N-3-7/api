# Vertical Feature Slices & Domæneoversigt

## Core Framework (2-Fils CRUD Symmetri + JGit Plumbing)
- Backend: `BaseDomainCore.java` & `BaseWebCore.java` (+ `GitBranchStorage.java`)
  - `Identifiable`, `HasId`, `ErrorCode` (RFC 7807/9457 `ProblemDetail`)
  - `BaseRepository<T>`, `BaseService<E, D>`, `BaseController<E, D>`
  - `GitBranchStorage`: fysiske `refs/heads/*` JGit-branches uden working-tree checkout
- Frontend: `baseDomainCore.ts` & `baseUiCore.tsx` + `authGateway.ts`
  - `BaseApiService<D>`, `DomainGuard`, `useBaseCrud`, `WorkspaceShell`

## Kliniske & Brugervendte Slices
- `AppointmentFeature` (`/api/v1/appointments`)
  - Booking, ombooking, aflysning & datovindue-filtrering
  - Timefold AI Solver optimerede konfliktfrie tidsslots
  - JGit revisionshistorik på aftaler + 6-ugers kalender-UI
  - Spejler: `frontend/src/features/appointment/AppointmentFeature.tsx`
- `ClinicPlatformFeature` (`/api/v1/clinic`)
  - CVR-organisationer, behandler-onboarding & ydelseskatalog
  - Klient-terapeut-handshakes (`REQUESTED` → `ACTIVE` → `TERMINATED`)
  - Datadelings-restriktioner (periode, brancher, skjul humørscore)
  - Spejler: `frontend/src/features/clinic/ClinicPlatformFeature.tsx`
- `JournalFeature` (`/api/v1/journals`)
  - Privat klientdagbog & fortrolige terapeutnoter (`INTERNAL_MEDICAL_NOTES`)
  - Semantisk zoom-tidslinje (Makro / Meso / Mikro)
  - Eclipse JGit versionsstyring på fysiske `refs/heads/*`-branches med 4-trins privatlivsfiltrering
  - Spejler: `frontend/src/features/journal/JournalFeature.tsx`
- `PsychotraumatologyFeature` (`/api/v1/psychotraumatology/tests`)
  - DSM-5 PCL-5 screening (20 spørgsmål, 4 symptomklynger, score 0–80)
  - Klinisk tærskelværdi ≥ 33 + terapeut manuel indtastning
  - Zero-Trust adgangskontrol pr. klient/terapeut
  - Spejler: `frontend/src/features/psychotraumatology/PsychotraumatologyFeature.tsx`

## Drift, Økonomi & Platform-Slices
- `FinanceFeature` (`/api/v1/finance`)
  - Fakturaer, betalinger, afdragsordninger & klippekort/opsparing
  - Dobbelthovedbog (Chart of Accounts) + JGit bilagsspor
  - Vipps/MobilePay abonnement & checkout-kvitteringer
  - Spejler: `frontend/src/features/finance/FinanceFeature.tsx`
- `I18nFeature` (`/api/v1/i18n`)
  - Dynamiske sprogordbøger persisteret i MongoDB (`i18n_dictionaries`)
  - Komplethedsoversigt, fallback-kæde & Redis-cache
  - Spejler: `frontend/src/features/i18n/I18nFeature.tsx`
- `UserFeature` (`/api/users`, `/api/v1/user/profile`, `/api/v1/public/health`)
  - Brugerstyring med 0 `password`-felter, `ROLE_ADMIN`-lås på `POST` & rollevalidering (`CLIENT`, `THERAPIST`, `ADMIN`)
  - Keycloak JWT profiludtræk
  - Spejler: `frontend/src/features/user/UserFeature.tsx`
- `ManagementFeature` (`/api/v1/management`)
  - Kliniske KPI-målinger & ledelsesoverblik
  - Spejler: `frontend/src/features/management/ManagementFeature.tsx`
