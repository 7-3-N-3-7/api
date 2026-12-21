# Generisk GitHub SDLC & Quality Gates

## 2-Fils SDLC Core (`sdlc/core/`)
- `sdlc-domain.ts` — Ren, domæneuafhængig tilstandsmaskine
  - Branch-navngivning & hierarkisk sub-issue-evaluering
  - Parsere for Cucumber JSON, JaCoCo XML (6 tællere) og Istanbul JSON (4 tællere)
  - OpenAPI 3.1.0 SSOT SHA-256 kontraktvalidering
  - GHCR release-planlægning, digest-validering og rollback-kontrakt
- `sdlc-github.ts` — GitHub CLI / GraphQL adapter
  - Synkroniserer GitHub Issues, Sub-Issues og Projects v2 felter
  - Registrerer staging-, produktions- og rollback-releases
- `sdlc.config.json` — Deklarativ konfiguration (100 % tærskler, tags, statusnavne)

## Livscyklus & Projects v2 Tilstande
- `Backlog` → Idé og kravindsamling
- `Spec Ready` → Godkendt Gherkin-specifikation i `specs/features/`
- `Invalid (Outer BDD)` → Linked branch oprettet, ydre BDD-scenarier fejler bevidst (`#invalid-outer-bdd`)
- `Inner TDD` → Implementering og enhedstests i rød/grøn cyklus (`#invalid`)
- `Valid Gate` → Alle 100 % gates + fælles BDD + OpenAPI-kontrakt bestået (`#valid-gate`)
- `Done` → Merget til integrationsbranch `dev` efter bestået CI-gate (`#valid`)
- `Released` → Promoveret til produktion (`:main` + `vX.Y.Z`) via verificeret digest
- `Regression` → Tidligere `Done`/`Released` issue genåbnes automatisk ved fejlet `@issue-N`-scenarie

## Træ-Isomorfe Branches & Sporbarhed
- `main` — Produktion & immutable Semver-releases (`vX.Y.Z`)
- `dev` — Integration & staging (`:dev` / `staging-latest`)
- `feature/<id>-<slug>` — 1:1 bundet til GitHub Issue `#<id>`
- Hierarkiske Sub-Issues (`@parent-N` / `@issue-M`)
  - Parent blokeres i `Inner TDD` indtil alle child sub-issues er `Done` eller `Released`
  - Bottom-up `@spawn-subissue` opretter automatisk manglende sub-issues

## 100 % Full-Stack Quality Gates
- `2a` Backend Gate (`7-3-N-3-7/backend` — Java 25 LTS / Spring Boot 4.2.1)
  - JUnit 6 + Cucumber-JVM 8 mod fælles `specs/features/`
  - 100 % JaCoCo på alle 6 tællere (Instruction, Branch, Line, Complexity, Method, Class)
  - Deterministisk `OpenApiExportTest` eksport
- `2b` Frontend & SDLC Core Gate (`7-3-N-3-7/frontend` + `sdlc/core`)
  - OpenAPI TypeScript kontrakt-check (`check:api-types` + `tsc --noEmit`)
  - Vitest + 100 % Istanbul på alle 4 tællere (Lines, Statements, Functions, Branches)
  - Next.js produktionsbuild + Cucumber.js + Playwright UI & visuelle regressionstests
- `SDLC Full-Stack Gate`
  - Samler rapporter fra `2a`, `2b`, OpenAPI SSOT og sub-issues
  - Opdaterer GitHub Projects v2 og trigger central GHCR-release på `dev`/`main`
