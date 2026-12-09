# Feature-udviklingsflow i EduJournal (GitHub-Native SDLC + Java SSOT + GHCR)

Denne guide beskriver trin-for-trin, hvordan en ny feature udvikles, testes, synkroniseres og frigives i EduJournal på tværs af de tre repos:

- **`7-3-N-3-7/api`** (Control-Plane: Gherkin BDD-specifikationer, OpenAPI-kontrakt, SDLC-framework, Projects v2 & GHCR-releases)
- **`7-3-N-3-7/backend`** (Java 17 / Spring Boot — *Single Source of Truth* for domæne-DTO'er og OpenAPI)
- **`7-3-N-3-7/frontend`** (Next.js / React / TypeScript — genererede API-typer + UI)

---

## End-to-End Overblik

```mermaid
flowchart TD
  A["1. Opret GitHub Issue i 7-3-N-3-7/api<br/>(User Story + Gherkin BDD)"] --> B["sdlc-issue-sync.yml<br/>Opretter specs/features/*.feature,<br/>branch feature/ID-slug & Projects v2: Spec Ready"]
  B --> C["2. Outer Loop BDD (Invalid test)<br/>Skriv step-definitioner i backend/ & frontend/<br/>Status: Invalid (Outer BDD)"]
  C --> D{"Behov for delopgaver?"}
  D -- "Ja (@spawn-subissue)" --> E["sdlc-verify-and-sync.yml<br/>Spawner Sub-Issue + child-branch<br/>Forælder låst i Inner TDD"]
  E --> F
  D -- "Nej" --> F["3. Inner Loop TDD (Backend)<br/>Java record DTO'er (@Schema) + 100% JaCoCo<br/>OpenApiExportTest -> openapi.json"]
  F --> G["4. OpenAPI SSOT Sync<br/>sdlc:sync-contracts / sdlc-openapi-sync.yml<br/>-> specs/openapi/openapi.json + api-types.ts"]
  G --> H["5. Inner Loop TDD (Frontend)<br/>Brug components['schemas']<br/>100% Istanbul + TypeScript + BDD"]
  H --> I["6. PR til dev -> sdlc-verify-and-sync.yml<br/>BDD + 100% JaCoCo/Istanbul + OpenAPI Paritet + Sub-Issues"]
  I -- "Fejl i eksisterende krav" --> J["Regression<br/>Blokerer merge"]
  I -- "Alt validt" --> K["Valid Gate -> Merge til dev -> Done"]
  K --> L["7a. Staging (:dev)<br/>sdlc-release-and-ghcr.yml<br/>Build, Attest, Trivy SARIF, staging-latest"]
  L --> M["7b. Promotion til main (Environment: production)<br/>Promote-by-digest -> :main + vX.Y.Z + GitHub Release<br/>Issues/Projects v2: Released -> Watchtower Deploy"]
  M -- "Fejl i prod" --> N["7c. 1-kliks Rollback (mode=rollback)<br/>Genpeger :main til tidligere verificerede digests"]
```

---

## Trin 1 — Startpunkt: Opret User Story & BDD-tests i GitHub Issues

> [!IMPORTANT]
> Du må **aldrig** starte en ny feature med at oprette en manuel branch eller skrive kode direkte i `backend` eller `frontend`. Alle nye krav starter som et struktureret GitHub Issue i control-plane-repoet **`7-3-N-3-7/api`**.

Gå til **`7-3-N-3-7/api` → Issues → New Issue**, og vælg én af de to skabeloner:

1. **[`Generisk SDLC Feature-krav`](../.github/ISSUE_TEMPLATE/sdlc_feature.yml)** (`[SDLC Feature]: ...`, label `sdlc:spec-ready`) — til nye overordnede features.
2. **[`Generisk SDLC Sub-Issue (Underkrav)`](../.github/ISSUE_TEMPLATE/sdlc_subissue.yml)** (`[Sub-Issue]: ...`, labels `sdlc:spec-ready`, `sdlc:sub-issue`) — når et eksisterende forælder-issue (fx `#42`) skal opdeles i underkrav med feltet `Parent Issue`.

### Udfyld de 3 obligatoriske felter i skabelonen

1. **`Vertical Slice`**: Vælg det vertikale modul, featuren tilhører:
   `core`, `appointment`, `journal`, `psychotraumatology`, `user`, `clinic`, `i18n`, `finance`, `management`, `sdlc` eller `infrastructure`.
2. **`Target`**: Angiv hvilke lag der skal implementere og verificere kravet:
   - `@fullstack` (både Backend Cucumber-JVM og Frontend Cucumber.js + OpenAPI SSOT)
   - `@backend-only` (kun Java/REST/domæne-BDD)
   - `@ui-only` (kun frontend UI/Playwright/visuel-BDD)
3. **`Gherkin Specification`**: Skriv selve din User Story (`As a ... I want ... So that ...`) og dine konkrete BDD-acceptkriterier (`Scenario` med `Given / When / Then`):

```gherkin
Feature: Klientens afbudspolitik på bookede sessioner
  As a client
  I want to cancel a future therapy session with clear notice rules
  So that both my calendar and clinic billing stay consistent

  Scenario: Klient aflyser en fremtidig session inden for tilladt frist
    Given en onboardet terapeut "maja_terapeut" og klient "anders_sand" har en bekræftet aftale i fremtiden
    When klienten "anders_sand" annullerer aftalen i portalen
    Then skal aftalens status være "CANCELLED" og en revisionspost være gemt i JGit
```

### Hvad sker der automatisk i samme sekund?

Workflowet [`.github/workflows/sdlc-issue-sync.yml`](../.github/workflows/sdlc-issue-sync.yml) kører `npm run sdlc:sync-issue` og sørger automatisk for:
- Validering af at Gherkin-blokken indeholder gyldig `Feature:` og mindst ét `Scenario:`.
- Generering/opdatering af kontraktfilen under `specs/features/<slice>.feature` med automatisk `@issue-<ID>` tag.
- Oprettelse af matchende feature-branches (`feature/<ID>-<slug>`) på tværs af relevante repos (`api`, `backend`, `frontend` baseret på `Target`).
- Tilføjelse og opdatering af issuet på GitHub **Projects v2** i status **`Spec Ready`** med felterne `Slice`, `Target` og `Linked Branch`.

---

## Trin 2 — Outer Loop BDD (Invalid test) & Bottom-Up Sub-Issues

1. **Hent og tjek din genererede branch ud** lokalt i `api/`, `backend/` og `frontend/`:
   ```bash
   git fetch origin
   git checkout feature/<ID>-<slug>
   ```
2. **Skriv ydre BDD step-definitioner** baseret på `specs/features/<slice>.feature`:
   - Backend (Cucumber-JVM / RestAssured): `backend/src/test/java/com/platform/features/<slice>/...Steps.java`
   - Frontend (Cucumber.js / Playwright + mockStack eller API): `frontend/features/...`
3. **Kør den ydre BDD-test**, så du ser den fejle af den rigtige årsag (*Invalid — feature ikke implementeret endnu*). Ved commit kan du tagge beskeden med `#<ID> #invalid`, hvorefter `sdlc-commit-sync.yml` flytter kortet til **`Invalid (Outer BDD)`**.
4. **Valgfri bottom-up opdeling med `@spawn-subissue`**:
   - Hvis du under implementeringen opdager et nyt delkrav, kan du annotere et nyt scenario i `.feature`-filen med `@spawn-subissue`.
   - Ved næste push konverterer `sdlc-verify-and-sync.yml` tagget til et rigtigt GitHub Sub-Issue (`@issue-<child> @parent-<ID>`), opretter en child-branch direkte fra `feature/<ID>-<slug>`, og **låser forælder-issuet i `Inner TDD`** indtil alle Sub-Issues når `Done`.

---

## Trin 3 — Backend-implementering (Java SSOT) & 100% JaCoCo

Da **Java/Spring Boot er Single Source of Truth (SSOT)**, starter selve kodeimplementeringen altid i `backend/`:

1. **Definer typede API-kontrakter som Java `record`-DTO'er** med `@Schema`-annoteringer i `backend/src/main/java/com/platform/features/<slice>/...Feature.java` (undgå utypede `Map<String, Object>` på HTTP-grænsen).
   - Husk at produktionssikkerheden i `SecurityConfig.java` styres af `app.openapi.public-enabled` (`true` i dev/test, `false` i `docker-compose.prod.yml`).
2. **Arbejd i Inner Loop TDD:** Skriv/udvid service-, controller- og domænelogik sammen med JUnit 5 enhedstests (`*ServiceTest.java`) og sørg for, at både enhedstests og de nye Cucumber-JVM step-definitioner bliver valide.
3. **Verificér lokalt i `backend/`** (på Windows PowerShell skal `-D`-flag citeres, hvis de bruges):
   ```powershell
   Set-Location backend
   mvn -B test jacoco:report jacoco:check
   ```
   - `OpenApiExportTest` eksporterer automatisk den deterministiske OpenAPI-specifikation offline til `backend/target/openapi/openapi.json`.
   - `jacoco:check` **skal bestå med 100%** på alle 6 tællere (`LINE`, `BRANCH`, `INSTRUCTION`, `METHOD`, `CLASS`, `COMPLEXITY`).

---

## Trin 4 — OpenAPI-kontraktsynkronisering (Java SSOT → TypeScript)

Når Java-backenden har eksporteret en ny `openapi.json`, skal kontrakten synkroniseres ud til `api` og `frontend`:

- **Lokalt (fra roden `api/`):**
  ```bash
  # Hvis mvn test allerede har eksporteret backend/target/openapi/openapi.json:
  npm run sdlc:sync-contracts -- --skip-backend-build

  # Eller lad kommandoen selv køre OpenApiExportTest + synkronisere alt:
  npm run sdlc:sync-contracts
  ```
  Dette opdaterer automatisk:
  1. [`specs/openapi/openapi.json`](../specs/openapi/openapi.json) (`\n`-normaliseret)
  2. [`frontend/src/generated/api-types.ts`](../frontend/src/generated/api-types.ts) med banneret `// @openapi-sha256: <hash>`

- **Automatisk i GitHub Actions:**
  Når du pusher backend-ændringer, sender `backend/.github/workflows/sdlc-dispatch.yml` et `openapi-sync`-event til [`.github/workflows/sdlc-openapi-sync.yml`](../.github/workflows/sdlc-openapi-sync.yml):
  - På **`feature/**`** committer workflowet direkte med `[skip sdlc]` (for at undgå CI-loops) til `api` og den matchende `feature/**`-branch i `frontend` (opretter branchen i `frontend`, hvis den mangler).
  - På **`dev` og `main`** åbner workflowet automatisk en synkroniserings-PR (`chore/openapi-sync-<branch>`).

---

## Trin 5 — Frontend-implementering & 100% Istanbul

1. **Brug de genererede API-DTO'er** fra `frontend/src/generated/api-types.ts` i din React/TypeScript feature-slice (`frontend/src/features/<slice>/...Feature.tsx`):
   ```ts
   import type { components } from "../../generated/api-types";

   export type MyDto = components["schemas"]["MyJavaRecordDto"];
   ```
   - Java styrer alle API-felter. Behold kun rent UI-specifik state lokalt i frontend-slicen, og bevar `BaseApiService<DTO, string>`-kontrakten.
2. **Skriv Vitest unit/komponent-tests (`*.test.tsx`) + opdatér Cucumber.js/Playwright-tests** (`frontend/features/` og `frontend/features/support/mockStack.ts`).
3. **Verificér lokalt:**
   ```bash
   # Tjek at generated api-types.ts matcher specs/openapi/openapi.json (fra frontend/):
   npm run check:api-types

   # Tjek end-to-end OpenAPI-paritet på tværs af backend, specs og frontend (fra api/):
   npm run sdlc:verify-contracts

   # Kør 100% Istanbul coverage-gate (fra frontend/):
   npm run test:coverage

   # Kør Playwright/Cucumber BDD-tests (fra frontend/):
   npm run test:bdd:api   # Hurtig API/kontrakt BDD
   npm run test:bdd       # Fuld UI + API + visuel regression
   ```
   `npm run test:coverage` håndhæver **100%** på alle 4 Istanbul-tællere (`Statements`, `Branches`, `Functions`, `Lines`).

---

## Trin 6 — Commit-tags, Pull Request & SDLC Full-Stack Gate

Under arbejdet kan du opdatere status på Projects v2 direkte fra commit-beskeder (via `sdlc-commit-sync.yml`):

| Commit-tag | Projects v2 Status | Brug hvornår |
| :--- | :--- | :--- |
| `#<ID> #spec` / `#spec-ready` | `Spec Ready` | Specifikation er opdateret |
| `#<ID> #invalid` / `#bdd` | `Invalid (Outer BDD)` | Ydre BDD-test er skrevet og invalid |
| `#<ID> #tdd` / `#inner-tdd` | `Inner TDD` | Aktiv implementering i Java/TS |
| `#<ID> #valid` / `#valid-gate` | `Valid Gate` | Klar til fuld gate-verifikation |

> [!NOTE]
> Statusserne **`Done`** og **`Released`** kan **ikke** sættes via commit-tags — `#done` og `#released` ignoreres bevidst af `parseCommitTagActions` og tildeles udelukkende af CI/CD.

Når du åbner Pull Requests mod **`dev`** på tværs af berørte repos (`backend`, `frontend`, `api`), kører [`.github/workflows/sdlc-verify-and-sync.yml`](../.github/workflows/sdlc-verify-and-sync.yml):
1. `backend-verify`: Kører JUnit 5, Cucumber-JVM, `mvn jacoco:check` (100%) og uploader `openapi.json`.
2. `frontend-verify`: Henter `openapi.json`, kører `npm run check:api-types`, `npx tsc --noEmit`, `npm run sdlc:verify-contracts`, `npm run test:coverage` (100%), `npm run build` og `npm run test:bdd`.
   *(Åbne PRs mod `dev`/`main` i `backend` og `frontend` validerer også Dockerfiles som build-check uden push via `docker-publish.yml`.)*
3. `sdlc-gate`: Evaluerer den samlede SDLC-tilstandsmaskine (`evaluateSdlcState`).
   - Hvis et tidligere `Done`-scenarie fejler eller OpenAPI-kontrakten er ude af synk, sættes status til **`Regression`** og merge blokeres.
   - Når alt er validt og alle Sub-Issues er `Done`, flyttes kortet til **`Valid Gate`**.

---

## Trin 7 — Staging (`:dev`), Production Release (`:main` / `vX.Y.Z`) & Rollback

### 7a. Merge til `dev` → Automatisk Staging Container Build (`:dev`)
1. Når PR'en merges til `dev`, markerer `sdlc-verify-and-sync.yml` issuet som **`Done`** og sender automatisk `sdlc-release` (`mode=staging`).
2. [`.github/workflows/sdlc-release-and-ghcr.yml`](../.github/workflows/sdlc-release-and-ghcr.yml) (`staging-build-and-publish`, Environment `staging`) gør følgende:
   - Bekræfter `sdlc:verify-contracts` og bygger OCI-labels med Git SHA, OpenAPI SHA-256 og inkluderede Issue-IDs (`sdlc:release-plan`).
   - Bygger `ghcr.io/7-3-n-3-7/backend:dev` og `ghcr.io/7-3-n-3-7/frontend:dev` (samt `:sha-<commit>`) med SBOM + build provenance.
   - Attesterer begge image-digests (`actions/attest-build-provenance@v2`).
   - Kører rådgivende Trivy vulnerability scan og uploader SARIF til GitHub **Security** (uden at blokere leveringen).
   - Gemmer verificerede digests i prereleaset `staging-latest` (`staging-manifest.json`), kommenterer digests på de inkluderede Issues og opdaterer Projects v2 (`Release: dev`, `Backend Digest`, `Frontend Digest`, `OpenAPI SHA`).

### 7b. Promotion til `main` → Production Release (`:main` & `vX.Y.Z`)
Når `dev` merges til `main` (eller du kører `workflow_dispatch` med `mode=promote` og vælger `bump: patch | minor | major`), kører jobbet **`promote-to-production`** under GitHub Environment **`production`**:
1. Henter `staging-manifest.json` fra `staging-latest` og tjekker igen OpenAPI-paritet mod `main`.
2. Beregner næste semver (`vX.Y.Z`) og **promoverer præcis samme verificerede container-digests** via `docker buildx imagetools create` til `:main` og `:vX.Y.Z` (**intet rebuild**, så det testede binære artefakt fra staging er det samme som i produktion).
3. Attesterer de promoverende digests og kalder `npm run sdlc:record-release -- --create-release`:
   - Opretter GitHub Release `vX.Y.Z` med vedhæftet `release-manifest.json` og `specs/openapi/openapi.json`.
   - Poster release-link og digests på hvert inkluderet GitHub Issue.
   - Sætter hvert inkluderet Issue til **`Released`** på GitHub Projects v2.
4. **Watchtower** i [`docker-compose.prod.yml`](../docker-compose.prod.yml) opdager automatisk det opdaterede `:main`-tag og udruller med rolling restart. Hvis repo-variablen `PROD_HEALTH_URL` er konfigureret, kører pipelinen et automatisk health smoke-check til sidst.

### 7c. 1-kliks Production Rollback
Hvis der opstår en fejl efter udrulning i produktion:
1. Gå til **`7-3-N-3-7/api` → Actions → `SDLC GHCR Release, Promotion & Rollback` → Run workflow**.
2. Vælg **`mode: rollback`** og angiv **`target_release`** (fx `v1.2.4`).
3. Jobbet **`rollback-production`** henter `release-manifest.json` fra `v1.2.4`, validerer OpenAPI/digest-format (`sdlc:rollback-plan`), genpeger `:main` i GHCR for både backend og frontend tilbage på de ældre verificerede digests (uden rebuild) og opdaterer Issues og Projects v2.

---

## Hurtig Kommando-Oversigt

| Formål | Mappe | Kommando |
| :--- | :--- | :--- |
| Bootstrap Projects v2-board & felter (éngangs) | `api/` | `npm run sdlc:bootstrap` |
| Kør backend tests + 100% JaCoCo + OpenAPI eksport | `api/backend/` | `mvn -B test jacoco:report jacoco:check` |
| Synkronisér Java OpenAPI → `specs/` + `frontend/` TS | `api/` | `npm run sdlc:sync-contracts -- --skip-backend-build` |
| Tjek OpenAPI SHA-256 paritet på tværs af alle lag | `api/` | `npm run sdlc:verify-contracts` |
| Tjek frontend TypeScript DTO-paritet | `api/frontend/` | `npm run check:api-types` |
| Kør 100% Istanbul unit + SDLC coverage gate | `api/frontend/` | `npm run test:coverage` |
| Kør frontend API/UI BDD suite | `api/frontend/` | `npm run test:bdd` |
| Planlæg staging/production GHCR-release lokalt (dry-run) | `api/` | `npm run sdlc:release-plan -- --channel staging --dry-run` |
