#!/usr/bin/env node
/**
 * Builds the standalone interactive Docs-as-Code & Diagrams-as-Code portal
 * (docs/diagrams/diagram-oversigt.html) hosted on https://7-3-n-3-7.github.io/api/
 *
 * Supported engines & sources:
 *   - Mermaid (MMD): docs/diagrams/*.mmd, infrastructure/diagrams/*.mmd,
 *                    docs/diagrams/generated/*.mmd, HOVEDOPGAVE_DIAGRAMMER.md
 *   - PlantUML (PUML): infrastructure/diagrams/backend_class_diagram.puml,
 *                      docs/diagrams/generated/backend-code-class-diagram.puml
 *   - Markmap (MARKMAP): docs/mindmaps/*.mm.md (interactive collapsible mindmaps)
 *   - D2 (D2): docs/diagrams/*.d2 (declarative C4 / container architecture diagrams)
<<<<<<< HEAD
 *   - AsciiFlow (ASCII): docs/diagrams/*.ascii.txt (IDE-, terminal- & AI-readable diagrams)
=======
<<<<<<< HEAD
 *   - AsciiFlow (ASCII): docs/diagrams/*.ascii.txt (IDE-, terminal- & AI-readable diagrams)
=======
>>>>>>> 0a0f7376079b6f6b9b625a7bb6083e021f914a58
>>>>>>> bb6864d4ff5e02b6da93a421f67c16cd0ca107d7
 */

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { Transformer } from "markmap-lib";
import {
  DEFAULT_THEME_INIT,
  DIAGRAM_FONT_FAMILY,
  DOCS_DIAGRAMS_DIR,
  EXCLUDED_INFRA_SLUGS,
  INFRA_DIAGRAMS_DIR,
  MERMAID_MIN_JS,
  ROOT_DIR,
  injectDefaultThemeIfMissing,
  launchBrowser,
  parseKatalogMermaidJobs,
} from "./render-diagrams-pdf.mjs";

const GITHUB_REPO = "7-3-N-3-7/api";
const GITHUB_BRANCH = "main";
const OUT_HTML_PATH = path.join(DOCS_DIAGRAMS_DIR, "diagram-oversigt.html");
const GENERATED_DIAGRAMS_DIR = path.join(DOCS_DIAGRAMS_DIR, "generated");
const MINDMAPS_DIR = path.join(ROOT_DIR, "docs", "mindmaps");
const D3_MIN_JS = path.join(ROOT_DIR, "node_modules", "d3", "dist", "d3.min.js");
const MARKMAP_VIEW_JS = path.join(
  ROOT_DIR,
  "node_modules",
  "markmap-view",
  "dist",
  "browser",
  "index.js"
);

const REFRESH_PUML = process.argv.includes("--refresh-puml");
const REFRESH_D2 = process.argv.includes("--refresh-d2");

const FONT_CSS_PREFIX =
  `svg, foreignObject, foreignObject div, foreignObject span, foreignObject p { font-family: ${DIAGRAM_FONT_FAMILY}; font-size: 14px; line-height: 1.45; } foreignObject { overflow: visible; } * { box-sizing: border-box; } `;

const DOCS_META = {
  "core-and-slice-class-diagram": {
    title: "Core & Vertical Slice Klassediagram",
    note: "Klassediagram der viser sammenhængen mellem det generiske 2-fils Core-lag (BaseDomainCore & BaseWebCore) og en package-private Vertical Slice (AppointmentFeature).",
  },
  "double-loop-tdd": {
    title: "Outside-In Double-Loop TDD",
    note: "Flowchart over Outside-In Double-Loop TDD-arbejdsgangen, der kobler det ydre BDD/Cucumber-loop (API-kontrakt & RFC 7807) med det indre JUnit 5/Mockito-loop (isoleret domænelogik).",
  },
  "fullstack-symmetry": {
    title: "1:1 Full-Stack Arkitektursymmetri",
    note: "Arkitekturdiagram der illustrerer 1:1 full-stack symmetrien mellem Java/Spring Boot-backenden og den todelte TypeScript/React-frontend (apps/landing Zero-Trust Gateway + apps/dashboard med 2-fils Core og rollebeskyttede Vertical Slices).",
  },
  "generic-sdlc-architecture": {
    title: "Generisk GitHub SDLC-Framework",
    note: "Arkitekturdiagram over det domæneuafhængige 2-fils SDLC Core (sdlc-domain.ts & sdlc-github.ts), GitHub Projects v2 tilstandsmaskine, træ-isomorfe branches, fælles specs/features/ og 100 % JaCoCo/Istanbul-gates.",
  },
};

const GENERATED_META = {
  "backend-code-class-diagram": {
    mmdSlug: "autogen-backend-classes",
    pumlSlug: "autogen-backend-classes-puml",
    mmdTitle: "Live Backend Klassediagram (Auto-genereret fra Java 17)",
    mmdNote:
      "Auto-genereret Mermaid-klassediagram udtrukket direkte fra Java 17-kildekoden i 7-3-N-3-7/backend (Core, Config og alle Vertical Feature Slices inkl. REST-ruter og DTO-kontrakter).",
    pumlTitle: "Live Backend Klassediagram (Auto-genereret PlantUML)",
    pumlNote:
      "Auto-genereret PlantUML-klassediagram udtrukket direkte fra Java 17-kildekoden i 7-3-N-3-7/backend og renderet automatisk i CI.",
  },
  "frontend-code-architecture": {
    mmdSlug: "autogen-frontend-architecture",
    mmdTitle: "Live Frontend Slice-Arkitektur (Auto-genereret fra TypeScript)",
    mmdNote:
      "Auto-genereret Mermaid-diagram udtrukket direkte fra TypeScript/React-kildekoden i 7-3-N-3-7/frontend (2-fils Core, OpenAPI SSOT-typer, eksporterede views og hooks).",
  },
};

const MINDMAP_META = {
  "edujournal-architecture-map": {
    title: "EduJournal Platform Arkitektur & Tech Stack (Markmap)",
    note: "Interaktivt, foldbart Markmap-mindmap over hele EduJournal-platformen: Dual-App Frontend, Spring Boot 3.3 Vertical Slices, Polyglot Persistens og GHCR Supply Chain.",
  },
  "sdlc-governance-map": {
    title: "Generisk GitHub SDLC & Quality Gates (Markmap)",
    note: "Interaktivt Markmap-mindmap over SDLC-frameworket, GitHub Projects v2 tilstande, træ-isomorfe branches, commit-tags og 100 % JaCoCo/Istanbul/OpenAPI-gates.",
  },
  "vertical-slices-map": {
    title: "Vertical Feature Slices & Domæneoversigt (Markmap)",
    note: "Interaktivt Markmap-mindmap over Core-frameworket og alle 8 indkapslede Vertical Feature Slices med REST-ruter, persistens og frontend-spejling.",
  },
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> bb6864d4ff5e02b6da93a421f67c16cd0ca107d7
  "traceability-exam-map": {
    title: "Krav → Slice → Test Gate → Release Sporbarhed (Markmap)",
    note: "Eksamens- og sporbarhedsmindmap der kobler samtlige funktionelle krav (FK-01–FK-07) og non-funktionelle krav (NFK-01–NFK-06) direkte til Vertical Slices, delte Gherkin-kontrakter, 100 % gates og GHCR digest-releases.",
  },
<<<<<<< HEAD
=======
=======
>>>>>>> 0a0f7376079b6f6b9b625a7bb6083e021f914a58
>>>>>>> bb6864d4ff5e02b6da93a421f67c16cd0ca107d7
  "generated-codebase-map": {
    title: "Live Codebase Map — Slices, REST, BDD & OpenAPI (Auto-genereret)",
    note: "Auto-genereret interaktivt Markmap-træ bygget direkte fra live Java-slices, TypeScript-views, OpenAPI 3.1 SSOT og fælles Gherkin .feature-specifikationer.",
  },
};

const D2_META = {
  "c4-system-context": {
    title: "C4 System Context & Container Arkitektur (D2)",
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> bb6864d4ff5e02b6da93a421f67c16cd0ca107d7
    note: "Deklarativt D2 Diagrams-as-Code arkitekturdiagram over aktører, Traefik edge proxy, Next.js Dual-App/BFF, Spring Boot Vertical Slice API (7 aktive slices), Polyglot Persistens og Keycloak IAM.",
  },
  "zero-trust-deployment-supply-chain": {
    title: "Zero-Trust Netværksisolering & GHCR Supply Chain (D2)",
    note: "Deklarativt D2 arkitekturdiagram over de 4 isolerede Docker-netværk (public-net, keycloak-net, backend-net, kafka-net), Traefik strip-bff-identity, Docker Secrets, sanitized Keycloak prod-realm samt GHCR digest-promotion med SLSA, Trivy SARIF og Watchtower.",
  },
};

const ASCII_META = {
  "zero-trust-request-flow": {
    title: "Zero-Trust Request & Netværksflow (AsciiFlow)",
    note: "Ren-tekst AsciiFlow-oversigt til IDE, terminal, README.md og AI-kontekst over hele HTTP- og sikkerhedsvejen fra Browser gennem Traefik, Next.js BFF, Keycloak og Spring Boot til de fire isolerede Docker-netværk.",
  },
  "git-ghcr-release-flow": {
    title: "SDLC Branch, CI Gate & GHCR Release Flow (AsciiFlow)",
    note: "Ren-tekst AsciiFlow-oversigt over udviklings- og leverancepipelinen fra GitHub Issue og træ-isomorf branch gennem 100 % full-stack CI-gates til GHCR :dev staging, digest-promotion til :main (v0.1.0) og Watchtower.",
<<<<<<< HEAD
=======
=======
    note: "Deklarativt D2 Diagrams-as-Code arkitekturdiagram over aktører, Traefik edge proxy, Next.js Dual-App/BFF, Spring Boot Vertical Slice API, Polyglot Persistens, Keycloak IAM og Vipps/MobilePay.",
>>>>>>> 0a0f7376079b6f6b9b625a7bb6083e021f914a58
>>>>>>> bb6864d4ff5e02b6da93a421f67c16cd0ca107d7
  },
};

const INFRA_META = {
  "activity-diagram": {
    title: "Aktivitetsdiagram (Dynamisk API-flow)",
    note: "Aktivitetsdiagram med lagdelte trin, der viser det dynamiske runtime-flow for et API-kald hele vejen fra Dual-App/BFF gennem BaseController, BaseService og BaseRepository ned til PostgreSQL, MongoDB, Timefold Solver, JGit, Redis og Kafka.",
  },
  "bdd-tdd-workflow": {
    title: "Generisk GitHub SDLC & BDD/TDD Workflow (9 trin)",
    note: "Procesdiagram over den lukkede udviklingslivscyklus fra GitHub Issue & Projects v2, træ-isomorf branch og fælles specs/features/ gennem Backend/Frontend 100 % gates til SDLC Full-Stack Gate & Living Spec synk.",
  },
  "class-diagram-backend": {
    title: "Samlet Backend Arkitekturoverblik",
    note: "Samlet backend-arkitekturoverblik (Java 17 / Spring Boot 3.3), der viser samspillet mellem 2-fils Core-laget, tværgående sikkerheds-/cache-/event-services og alle 7 aktive indkapslede Vertical Slices i opgavens scope inkl. ManagementFeature.",
  },
  "class-diagram-frontend": {
    title: "Frontend Dual-App & Slice Arkitektur",
    note: "Komponent- og arkitekturoverblik over Dual-App frontenden (apps/landing, apps/dashboard, Next.js BFF, 2-fils TypeScript/React Core og alle rollebeskyttede Vertical Slices).",
  },
  "class-diagram-swimlane-appointment": {
    title: "Swimlane 1: Appointment & Timefold AI",
    note: "Detaljeret UML-klassediagram for Swimlane 1: Tidsbestilling, kollisionskontrol og Timefold AI-planlægning (/api/v1/appointments) i AppointmentFeature.",
  },
  "class-diagram-swimlane-clinic-platform": {
    title: "Swimlane 5: Klinikplatform & Handshakes",
    note: "Detaljeret UML-klassediagram for Swimlane 5: Klinikplatform, CVR-organisationer, behandler-onboarding, ydelser og klient-terapeut-handshakes (/api/v1/clinic) i ClinicPlatformFeature.",
  },
  "class-diagram-swimlane-core": {
    title: "Swimlane 0: Generic 2-Fils Core Framework",
    note: "Detaljeret UML-klassediagram for Swimlane 0: Det generiske 2-fils Core-framework (BaseDomainCore og BaseWebCore) samt tværgående sikkerheds-, cache- og event-komponenter.",
  },
  "class-diagram-swimlane-i18n": {
    title: "Swimlane 6: I18n & MongoDB Sprogordbog",
    note: "Detaljeret UML-klassediagram for Swimlane 6: Internationalisering og dynamiske sprogordbøger (/api/v1/i18n) persisteret i Spring Data MongoDB via I18nFeature.",
  },
  "class-diagram-swimlane-journal": {
    title: "Swimlane 2: Journal & JGit Versionsstyring",
    note: "Detaljeret UML-klassediagram for Swimlane 2: Patientjournaler, fortrolige terapeutnoter og uforanderlig JGit-versionsstyring (/api/v1/journals) i JournalFeature.",
  },
  "class-diagram-swimlane-psychotraumatology": {
    title: "Swimlane 3: Psykotraumatologi (PCL-5)",
    note: "Detaljeret UML-klassediagram for Swimlane 3: Psykotraumatologiske PCL-5-screeninger (score 0-80, klinisk grænseværdi 33) på /api/v1/psychotraumatology/tests.",
  },
  "class-diagram-swimlane-user": {
    title: "Swimlane 4: Bruger- & Profilhåndtering",
    note: "Detaljeret UML-klassediagram for Swimlane 4: Brugerstyring, profilopslag og sikkerhedsendpoints (/api/users, /api/v1/user/profile og /api/v1/public/health) i UserFeature.",
  },
  "deployment-diagram": {
    title: "Deployment-diagram (Lokal Docker Compose)",
    note: "Deployment-diagram over det samlede lokale, containeriserede Docker Compose-miljø med Traefik, Keycloak IAM, Dual-App Frontend/BFF, Spring Boot API (7 aktive Vertical Slices), PostgreSQL, MongoDB, Redis, Kafka og JGit.",
  },
  "domain-model": {
    title: "Konceptuel Domænemodel",
    note: "Konceptuel domænemodel over forretningsbegreberne (Bruger, Klient, Terapeut, Organisation, Handshake, Ydelse, Aftale, Journalindlæg, Fortrolig Terapeutnote, PCL-5 Test, Revisionshistorik og Sprogordbog).",
  },
  "eer-diagram": {
    title: "EER-Databasemodel (Polyglot Persistens)",
    note: "Enhanced Entity-Relationship (EER) databasemodel uden overflødige superklasse-pile, der viser polyglot-persistensen på tværs af PostgreSQL (klinik- og brugertabeller), MongoDB (i18n) og JGit-revisionssporet.",
  },
};

const KATALOG_NOTES = {
  "katalog-05-cicd-pipeline-bdd-tdd":
    "Samlet CI/CD- og SDLC-pipeline fra lokal BDD/TDD-kodning over GitHub Actions commit-tag-synk og 100 % JaCoCo/Istanbul gates til GHCR-image-build og lokal Docker Compose-verifikation.",
  "katalog-06-er-diagram-polyglot":
    "Komplet Polyglot ER-diagram for PostgreSQL (business-db), MongoDB (i18n_dictionaries) og Eclipse JGit (journal-repo).",
  "katalog-07-state-samtykke-handshake":
    "Tilstandsmaskine (stateDiagram-v2) for ClientTherapistHandshake og de fire sekventielle JGit-privatlivsfiltre.",
  "katalog-08-state-aftale-livscyklus":
    "Tilstandsmaskine for aftale-livscyklus (Appointment) med Timefold Solver-validering, Eclipse JGit revisionsspor og Kafka-events.",
  "katalog-09-class-fullstack-symmetry":
    "Klassediagram over 1:1 kode-symmetri mellem backend-kerne (BaseDomainCore/BaseWebCore) og frontend-kerne (baseDomainCore/baseUiCore).",
  "katalog-10-activity-core":
    "Aktivitetsdiagram for com.platform.core og standardiseret RFC 7807 ProblemDetail-fejlhåndtering.",
  "katalog-11-sequence-core":
    "Sekvensdiagram for BaseController → BaseService → ErrorCode.require() / ProblemDetail.",
  "katalog-12-activity-appointment":
    "Aktivitetsdiagram for AppointmentFeature (booking, konflikttjek, Timefold Solver og JGit).",
  "katalog-13-sequence-appointment":
    "Sekvensdiagram for AppointmentFeature (Timefold AI Solver, JGit commit, Redis cache-invalidering og Kafka-event).",
  "katalog-14-activity-clinic-platform":
    "Aktivitetsdiagram for ClinicPlatformFeature (CVR/IBAN-onboarding, ydelseskatalog og samtykke-handshakes).",
  "katalog-15-sequence-clinic-platform":
    "Sekvensdiagram for ClinicPlatformFeature inkl. Next.js BFF Keycloak rolle-synkronisering.",
  "katalog-16-activity-i18n":
    "Aktivitetsdiagram for I18nFeature (MongoDB sprogordbøger og HTTP/Redis-caching).",
  "katalog-17-sequence-i18n":
    "Sekvensdiagram for I18nFeature (opslag med fallback og opdatering af nøgle-værdi-træ i MongoDB).",
  "katalog-18-activity-journal":
    "Aktivitetsdiagram for JournalFeature (klientjournal, fortrolige terapeutnoter og JGit privatlivsfiltrering).",
  "katalog-19-sequence-journal":
    "Sekvensdiagram for JournalFeature (samtykkevalidering via HandshakePort og rollebaseret JGit-læsning).",
  "katalog-20-activity-psychotraumatology":
    "Aktivitetsdiagram for PsychotraumatologyFeature (DSM-5 PCL-5 scoring 0–80 og Zero-Trust ejerskabstjek).",
  "katalog-21-sequence-psychotraumatology":
    "Sekvensdiagram for PsychotraumatologyFeature (indsendelse og isoleret klientopslag af PCL-5 test).",
  "katalog-22-activity-user":
    "Aktivitetsdiagram for UserFeature og SecurityConfig OAuth2 JWT FilterChain.",
  "katalog-23-sequence-user":
    "Sekvensdiagram for UserFeature (brugeroprettelse med rollevalidering og JWT-profilopslag).",
  "katalog-24-architecture-dual-app-rbac":
    "Dual-App Frontend-arkitektur (apps/landing Port 5173 vs. apps/dashboard Port 5174) og RBAC via <RoleGuard />.",
  "katalog-25-sequence-landing-to-roleguard":
    "End-to-end frontend-sekvens fra LandingFeatureView og AuthGateway til <RoleGuard /> og modul-privat API-service.",
};

function cleanCatalogTitle(heading) {
  return heading
    .replace(/`/g, "")
    .replace(/\$\\rightarrow\$/g, "→")
    .replace(/\s+/g, " ")
    .trim();
}

<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> bb6864d4ff5e02b6da93a421f67c16cd0ca107d7
const API_BLOB = `https://github.com/${GITHUB_REPO}/blob/${GITHUB_BRANCH}/`;
const BE_BLOB = `https://github.com/7-3-N-3-7/backend/blob/${GITHUB_BRANCH}/`;
const FE_BLOB = `https://github.com/7-3-N-3-7/frontend/blob/${GITHUB_BRANCH}/`;
const API_RELEASES = `https://github.com/${GITHUB_REPO}/releases`;
const API_ACTIONS = `https://github.com/${GITHUB_REPO}/actions`;

<<<<<<< HEAD
=======
=======
>>>>>>> 0a0f7376079b6f6b9b625a7bb6083e021f914a58
>>>>>>> bb6864d4ff5e02b6da93a421f67c16cd0ca107d7
function buildGithubUrls(relPath) {
  const fileOnly = relPath.split("#")[0];
  return {
    githubBlobUrl: `https://github.com/${GITHUB_REPO}/blob/${GITHUB_BRANCH}/${fileOnly}`,
    githubEditUrl: `https://github.com/${GITHUB_REPO}/edit/${GITHUB_BRANCH}/${fileOnly}`,
  };
}

<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> bb6864d4ff5e02b6da93a421f67c16cd0ca107d7
function resolveRelatedGithubLinks(job) {
  const slug = (job.slug || "").toLowerCase();
  const links = [];
  const seen = new Set();
  const add = (repo, label, url) => {
    if (!url || seen.has(url)) return;
    seen.add(url);
    links.push({ repo, label, url });
  };

  if (slug.includes("appointment") || slug.includes("aftale-livscyklus")) {
    add("backend", "AppointmentFeature.java", `${BE_BLOB}src/main/java/com/platform/features/appointment/AppointmentFeature.java`);
    add("frontend", "AppointmentFeature.tsx", `${FE_BLOB}src/features/appointment/AppointmentFeature.tsx`);
    add("frontend", "BookingFeature.tsx", `${FE_BLOB}src/features/booking/BookingFeature.tsx`);
    add("api", "specs/features/appointment.feature", `${API_BLOB}specs/features/appointment.feature`);
  } else if (slug.includes("clinic-platform") || slug.includes("samtykke-handshake")) {
    add("backend", "ClinicPlatformFeature.java", `${BE_BLOB}src/main/java/com/platform/features/clinic/ClinicPlatformFeature.java`);
    add("frontend", "ClinicPlatformFeature.tsx", `${FE_BLOB}src/features/clinic/ClinicPlatformFeature.tsx`);
    add("api", "specs/features/clinic.feature", `${API_BLOB}specs/features/clinic.feature`);
    add("api", "specs/features/journal.feature", `${API_BLOB}specs/features/journal.feature`);
  } else if (slug.includes("journal")) {
    add("backend", "JournalFeature.java", `${BE_BLOB}src/main/java/com/platform/features/journal/JournalFeature.java`);
    add("frontend", "JournalFeature.tsx", `${FE_BLOB}src/features/journal/JournalFeature.tsx`);
    add("api", "specs/features/journal.feature", `${API_BLOB}specs/features/journal.feature`);
  } else if (slug.includes("psychotraumatology")) {
    add("backend", "PsychotraumatologyFeature.java", `${BE_BLOB}src/main/java/com/platform/features/psychotraumatology/PsychotraumatologyFeature.java`);
    add("frontend", "PsychotraumatologyFeature.tsx", `${FE_BLOB}src/features/psychotraumatology/PsychotraumatologyFeature.tsx`);
    add("api", "specs/features/psychotraumatology.feature", `${API_BLOB}specs/features/psychotraumatology.feature`);
  } else if (slug.includes("i18n")) {
    add("backend", "I18nFeature.java", `${BE_BLOB}src/main/java/com/platform/features/i18n/I18nFeature.java`);
    add("frontend", "I18nFeature.tsx", `${FE_BLOB}src/features/i18n/I18nFeature.tsx`);
    add("api", "specs/features/i18n.feature", `${API_BLOB}specs/features/i18n.feature`);
  } else if (slug.includes("user")) {
    add("backend", "UserFeature.java", `${BE_BLOB}src/main/java/com/platform/features/user/UserFeature.java`);
    add("backend", "SecurityConfig.java", `${BE_BLOB}src/main/java/com/platform/config/SecurityConfig.java`);
    add("frontend", "UserFeature.tsx", `${FE_BLOB}src/features/user/UserFeature.tsx`);
    add("api", "specs/features/user.feature", `${API_BLOB}specs/features/user.feature`);
  } else if (slug.includes("zero-trust") || slug.includes("deployment")) {
    add("api", "docker-compose.prod.yml", `${API_BLOB}docker-compose.prod.yml`);
    add("api", "EduJournal-realm.prod.json", `${API_BLOB}infrastructure/keycloak/EduJournal-realm.prod.json`);
    add("api", "entrypoint-secrets.sh", `${API_BLOB}scripts/entrypoint-secrets.sh`);
    add("api", "sdlc-release-and-ghcr.yml", `${API_BLOB}.github/workflows/sdlc-release-and-ghcr.yml`);
    add("backend", "SecurityConfig.java", `${BE_BLOB}src/main/java/com/platform/config/SecurityConfig.java`);
    add("release", "GitHub Releases (v0.1.0)", API_RELEASES);
  } else if (slug.includes("traceability-exam-map")) {
    add("api", "hovedopgave.tex", `${API_BLOB}hovedopgave.tex`);
    add("api", "sdlc/core/sdlc-domain.ts", `${API_BLOB}sdlc/core/sdlc-domain.ts`);
    add("api", "sdlc-verify-and-sync.yml", `${API_BLOB}.github/workflows/sdlc-verify-and-sync.yml`);
    add("api", "sdlc-release-and-ghcr.yml", `${API_BLOB}.github/workflows/sdlc-release-and-ghcr.yml`);
    add("api", "specs/openapi/openapi.json", `${API_BLOB}specs/openapi/openapi.json`);
    add("release", "GitHub Releases (v0.1.0)", API_RELEASES);
  } else if (
    slug.includes("sdlc") ||
    slug.includes("double-loop-tdd") ||
    slug.includes("bdd-tdd-workflow") ||
    slug.includes("cicd") ||
    slug.includes("git-ghcr-release-flow")
  ) {
    add("api", "sdlc/core/sdlc-domain.ts", `${API_BLOB}sdlc/core/sdlc-domain.ts`);
    add("api", "sdlc/core/sdlc-github.ts", `${API_BLOB}sdlc/core/sdlc-github.ts`);
    add("api", "sdlc.config.json", `${API_BLOB}sdlc.config.json`);
    add("api", "sdlc-verify-and-sync.yml", `${API_BLOB}.github/workflows/sdlc-verify-and-sync.yml`);
    add("api", "sdlc-release-and-ghcr.yml", `${API_BLOB}.github/workflows/sdlc-release-and-ghcr.yml`);
    add("release", "GitHub Releases & Actions", API_RELEASES);
  } else if (
    slug.includes("dual-app") ||
    slug.includes("landing-to-roleguard") ||
    slug.includes("frontend")
  ) {
    add("frontend", "src/core/authGateway.ts", `${FE_BLOB}src/core/authGateway.ts`);
    add("frontend", "src/core/baseDomainCore.ts", `${FE_BLOB}src/core/baseDomainCore.ts`);
    add("frontend", "src/core/baseUiCore.tsx", `${FE_BLOB}src/core/baseUiCore.tsx`);
    add("frontend", "src/features/landing/LandingFeature.tsx", `${FE_BLOB}src/features/landing/LandingFeature.tsx`);
    add("frontend", "BFF Proxy (/api/backend)", `${FE_BLOB}src/app/api/backend/[...path]/route.ts`);
    add("frontend", "src/generated/api-types.ts", `${FE_BLOB}src/generated/api-types.ts`);
  } else if (slug.includes("core") || slug.includes("symmetry")) {
    add("backend", "BaseDomainCore.java", `${BE_BLOB}src/main/java/com/platform/core/BaseDomainCore.java`);
    add("backend", "BaseWebCore.java", `${BE_BLOB}src/main/java/com/platform/core/BaseWebCore.java`);
    add("frontend", "baseDomainCore.ts", `${FE_BLOB}src/core/baseDomainCore.ts`);
    add("frontend", "baseUiCore.tsx", `${FE_BLOB}src/core/baseUiCore.tsx`);
    add("api", "specs/features/core_architecture.feature", `${API_BLOB}specs/features/core_architecture.feature`);
  } else if (
    slug.includes("backend") ||
    slug.includes("vertical-slices-map") ||
    slug.includes("generated-codebase-map")
  ) {
    add("backend", "BaseDomainCore.java", `${BE_BLOB}src/main/java/com/platform/core/BaseDomainCore.java`);
    add("backend", "BaseWebCore.java", `${BE_BLOB}src/main/java/com/platform/core/BaseWebCore.java`);
    add("backend", "AppointmentFeature.java", `${BE_BLOB}src/main/java/com/platform/features/appointment/AppointmentFeature.java`);
    add("backend", "JournalFeature.java", `${BE_BLOB}src/main/java/com/platform/features/journal/JournalFeature.java`);
    add("backend", "ClinicPlatformFeature.java", `${BE_BLOB}src/main/java/com/platform/features/clinic/ClinicPlatformFeature.java`);
    add("api", "specs/openapi/openapi.json", `${API_BLOB}specs/openapi/openapi.json`);
  } else {
    add("api", "docker-compose.prod.yml", `${API_BLOB}docker-compose.prod.yml`);
    add("api", "specs/openapi/openapi.json", `${API_BLOB}specs/openapi/openapi.json`);
    add("backend", "BaseDomainCore.java", `${BE_BLOB}src/main/java/com/platform/core/BaseDomainCore.java`);
    add("frontend", "BFF Proxy (/api/backend)", `${FE_BLOB}src/app/api/backend/[...path]/route.ts`);
    add("api", "README.md", `${API_BLOB}README.md`);
  }

  add("api", "Kildekode i GitHub (" + job.relPath.split("#")[0] + ")", job.githubBlobUrl);
  if (links.length < 3) {
    add("api", "GitHub Actions CI/CD", API_ACTIONS);
  }
  return links;
}

<<<<<<< HEAD
=======
=======
>>>>>>> 0a0f7376079b6f6b9b625a7bb6083e021f914a58
>>>>>>> bb6864d4ff5e02b6da93a421f67c16cd0ca107d7
function escapeInlineScript(code) {
  return code
    .replace(/<\/script/gi, "<\\/script")
    .replace(/<!--/g, "<\\!--");
}

function stripInjectedDefaultTheme(code) {
  if (code.startsWith(`${DEFAULT_THEME_INIT}\n`)) {
    return code.slice(DEFAULT_THEME_INIT.length + 1);
  }
  return code;
}

function extractFirstHeading(markdown, fallback) {
  const m = markdown.match(/^\s*#\s+(.+)$/m);
  return m ? m[1].trim() : fallback;
}

function collectViewerJobs() {
  const jobs = [];

  // 1. docs/diagrams/*.mmd (4 existing Mermaid diagrams)
  const docsFiles = fs
    .readdirSync(DOCS_DIAGRAMS_DIR)
    .filter((f) => f.endsWith(".mmd"))
    .sort();
  const docsGroupLabel = `docs/diagrams/ — Kernearkitektur, Generisk SDLC, Full-Stack Symmetri & Double-Loop TDD (${docsFiles.length})`;
  for (const file of docsFiles) {
    const slug = path.basename(file, ".mmd");
    const meta = DOCS_META[slug];
    if (!meta) {
      throw new Error(`Missing DOCS_META entry for docs/diagrams/${file}`);
    }
    const rawSource = fs.readFileSync(path.join(DOCS_DIAGRAMS_DIR, file), "utf8");
    const relPath = `docs/diagrams/${file}`;
    jobs.push({
      slug,
      groupId: "docs",
      groupLabel: docsGroupLabel,
      relPath,
      fileName: `${slug}.svg`,
      type: "MMD",
      title: meta.title,
      note: meta.note,
      autoGenerated: false,
      sourceCode: rawSource,
      code: injectDefaultThemeIfMissing(rawSource),
      ...buildGithubUrls(relPath),
    });
  }

  // 2. Auto-generated live code diagrams (Java & TypeScript)
  if (fs.existsSync(GENERATED_DIAGRAMS_DIR)) {
    const genItems = [];
    const beMmd = path.join(GENERATED_DIAGRAMS_DIR, "backend-code-class-diagram.mmd");
    const bePuml = path.join(GENERATED_DIAGRAMS_DIR, "backend-code-class-diagram.puml");
    const beSvg = path.join(GENERATED_DIAGRAMS_DIR, "backend-code-class-diagram.svg");
    const feMmd = path.join(GENERATED_DIAGRAMS_DIR, "frontend-code-architecture.mmd");

    if (fs.existsSync(beMmd)) {
      const rawSource = fs.readFileSync(beMmd, "utf8");
      const relPath = "docs/diagrams/generated/backend-code-class-diagram.mmd";
      genItems.push({
        slug: GENERATED_META["backend-code-class-diagram"].mmdSlug,
        relPath,
        fileName: "autogen-backend-classes.svg",
        type: "MMD",
        title: GENERATED_META["backend-code-class-diagram"].mmdTitle,
        note: GENERATED_META["backend-code-class-diagram"].mmdNote,
        autoGenerated: true,
        sourceCode: rawSource,
        code: injectDefaultThemeIfMissing(rawSource),
        ...buildGithubUrls(relPath),
      });
    }
    if (fs.existsSync(bePuml)) {
      const rawSource = fs.readFileSync(bePuml, "utf8");
      const relPath = "docs/diagrams/generated/backend-code-class-diagram.puml";
      genItems.push({
        slug: GENERATED_META["backend-code-class-diagram"].pumlSlug,
        relPath,
        fileName: "autogen-backend-classes-puml.svg",
        type: "PUML",
        title: GENERATED_META["backend-code-class-diagram"].pumlTitle,
        note: GENERATED_META["backend-code-class-diagram"].pumlNote,
        autoGenerated: true,
        sourceCode: rawSource,
        pumlPath: bePuml,
        svgPath: beSvg,
        ...buildGithubUrls(relPath),
      });
    }
    if (fs.existsSync(feMmd)) {
      const rawSource = fs.readFileSync(feMmd, "utf8");
      const relPath = "docs/diagrams/generated/frontend-code-architecture.mmd";
      genItems.push({
        slug: GENERATED_META["frontend-code-architecture"].mmdSlug,
        relPath,
        fileName: "autogen-frontend-architecture.svg",
        type: "MMD",
        title: GENERATED_META["frontend-code-architecture"].mmdTitle,
        note: GENERATED_META["frontend-code-architecture"].mmdNote,
        autoGenerated: true,
        sourceCode: rawSource,
        code: injectDefaultThemeIfMissing(rawSource),
        ...buildGithubUrls(relPath),
      });
    }
    if (genItems.length > 0) {
      const genGroupLabel = `Auto-genereret fra Kildekode — Live Java & TypeScript (${genItems.length})`;
      for (const item of genItems) {
        jobs.push({ ...item, groupId: "generated", groupLabel: genGroupLabel });
      }
    }
  }

  // 3. docs/mindmaps/*.mm.md (Interactive Markmap Mindmaps)
  if (fs.existsSync(MINDMAPS_DIR)) {
    const mmFiles = fs
      .readdirSync(MINDMAPS_DIR)
      .filter((f) => f.endsWith(".mm.md"))
      .sort();
    if (mmFiles.length > 0) {
      const mmGroupLabel = `docs/mindmaps/ — Interaktive Markmap Mindmaps (${mmFiles.length})`;
      for (const file of mmFiles) {
        const base = file.replace(/\.mm\.md$/i, "");
        const slug = `markmap-${base}`;
        const rawSource = fs.readFileSync(path.join(MINDMAPS_DIR, file), "utf8");
        const meta = MINDMAP_META[base];
        const relPath = `docs/mindmaps/${file}`;
        jobs.push({
          slug,
          groupId: "mindmaps",
          groupLabel: mmGroupLabel,
          relPath,
          fileName: `${slug}.svg`,
          type: "MARKMAP",
          title: meta ? meta.title : extractFirstHeading(rawSource, base),
          note: meta
            ? meta.note
            : `Interaktivt Markmap-mindmap genereret fra ${relPath}. Klik på noder for at folde grene ind og ud.`,
          autoGenerated: base.startsWith("generated-"),
          sourceCode: rawSource,
          ...buildGithubUrls(relPath),
        });
      }
    }
  }

  // 4. docs/diagrams/*.d2 (Declarative D2 C4 / Architecture Diagrams)
  const d2Files = fs
    .readdirSync(DOCS_DIAGRAMS_DIR)
    .filter((f) => f.endsWith(".d2"))
    .sort();
  if (d2Files.length > 0) {
    const d2GroupLabel = `docs/diagrams/*.d2 — Moderne D2 / C4 Arkitekturdiagrammer (${d2Files.length})`;
    for (const file of d2Files) {
      const slug = path.basename(file, ".d2");
      const d2Path = path.join(DOCS_DIAGRAMS_DIR, file);
      const svgPath = path.join(DOCS_DIAGRAMS_DIR, `${slug}.svg`);
      const rawSource = fs.readFileSync(d2Path, "utf8");
      const meta = D2_META[slug];
      const relPath = `docs/diagrams/${file}`;
      jobs.push({
        slug,
        groupId: "d2",
        groupLabel: d2GroupLabel,
        relPath,
        fileName: `${slug}.svg`,
        type: "D2",
        title: meta ? meta.title : `${slug} (D2)`,
        note: meta
          ? meta.note
          : `Deklarativt D2 arkitekturdiagram genereret fra ${relPath}.`,
        autoGenerated: false,
        sourceCode: rawSource,
        d2Path,
        svgPath,
        ...buildGithubUrls(relPath),
      });
    }
  }

<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> bb6864d4ff5e02b6da93a421f67c16cd0ca107d7
  // 4b. docs/diagrams/*.ascii.txt (AsciiFlow Plain-Text Diagrams for IDE/Terminal/AI)
  const asciiFiles = fs
    .readdirSync(DOCS_DIAGRAMS_DIR)
    .filter((f) => f.endsWith(".ascii.txt"))
    .sort();
  if (asciiFiles.length > 0) {
    const asciiGroupLabel = `docs/diagrams/*.ascii.txt — AsciiFlow Ren-Tekst Arkitektur (${asciiFiles.length})`;
    for (const file of asciiFiles) {
      const base = file.replace(/\.ascii\.txt$/i, "");
      const slug = `ascii-${base}`;
      const asciiPath = path.join(DOCS_DIAGRAMS_DIR, file);
      const rawSource = fs.readFileSync(asciiPath, "utf8");
      const meta = ASCII_META[base];
      const relPath = `docs/diagrams/${file}`;
      jobs.push({
        slug,
        groupId: "ascii",
        groupLabel: asciiGroupLabel,
        relPath,
        fileName: `${slug}.txt`,
        type: "ASCII",
        title: meta ? meta.title : `${base} (AsciiFlow)`,
        note: meta
          ? meta.note
          : `Ren-tekst AsciiFlow-diagram fra ${relPath} designet til IDE, terminal, README og AI-kontekst.`,
        autoGenerated: false,
        sourceCode: rawSource,
        ...buildGithubUrls(relPath),
      });
    }
  }

<<<<<<< HEAD
=======
=======
>>>>>>> 0a0f7376079b6f6b9b625a7bb6083e021f914a58
>>>>>>> bb6864d4ff5e02b6da93a421f67c16cd0ca107d7
  // 5. infrastructure/diagrams/ — 14 Mermaid + 1 PlantUML (exact original 15 slugs!)
  const infraFiles = fs
    .readdirSync(INFRA_DIAGRAMS_DIR)
    .filter((f) => f.endsWith(".mmd"))
    .sort()
    .filter((f) => !EXCLUDED_INFRA_SLUGS.has(path.basename(f, ".mmd")));
  const infraGroupLabel = `infrastructure/diagrams/ — Systemarkitektur, UML, Swimlanes, EER & PlantUML (${infraFiles.length + 1})`;
  for (const file of infraFiles) {
    const slug = path.basename(file, ".mmd");
    const meta = INFRA_META[slug];
    if (!meta) {
      throw new Error(`Missing INFRA_META entry for infrastructure/diagrams/${file}`);
    }
    const rawSource = fs.readFileSync(path.join(INFRA_DIAGRAMS_DIR, file), "utf8");
    const relPath = `infrastructure/diagrams/${file}`;
    jobs.push({
      slug,
      groupId: "infrastructure",
      groupLabel: infraGroupLabel,
      relPath,
      fileName: `${slug}.svg`,
      type: "MMD",
      title: meta.title,
      note: meta.note,
      autoGenerated: false,
      sourceCode: rawSource,
      code: injectDefaultThemeIfMissing(rawSource),
      ...buildGithubUrls(relPath),
    });
  }

  const legacyPumlPath = path.join(INFRA_DIAGRAMS_DIR, "backend_class_diagram.puml");
  const legacyPumlRel = "infrastructure/diagrams/backend_class_diagram.puml";
  jobs.push({
    slug: "backend_class_diagram",
    groupId: "infrastructure",
    groupLabel: infraGroupLabel,
    relPath: legacyPumlRel,
    fileName: "backend_class_diagram.svg",
    type: "PUML",
    title: "Oprindeligt Samlet Backend-Klassediagram (PlantUML)",
    note: "Historisk PlantUML-klassediagram over den oprindelige Package-by-Layer backend-struktur (før Vertical Slice-konsolidering).",
    autoGenerated: false,
    sourceCode: fs.readFileSync(legacyPumlPath, "utf8"),
    pumlPath: legacyPumlPath,
    svgPath: path.join(INFRA_DIAGRAMS_DIR, "backend_class_diagram.svg"),
    ...buildGithubUrls(legacyPumlRel),
  });

  // 6. HOVEDOPGAVE_DIAGRAMMER.md — 21 Catalog Mermaid diagrams (exact original slugs!)
  const katalogJobs = parseKatalogMermaidJobs();
  const katalogGroupLabel = `HOVEDOPGAVE_DIAGRAMMER.md — Bilag 17.4–17.5: CI/CD-Pipeline, Polyglot ER, State & Sekvensdiagrammer (${katalogJobs.length})`;
  for (const kj of katalogJobs) {
    const note = KATALOG_NOTES[kj.slug];
    if (!note) {
      throw new Error(`Missing KATALOG_NOTES entry for ${kj.slug}`);
    }
    const relPath = `HOVEDOPGAVE_DIAGRAMMER.md#${kj.slug}`;
    jobs.push({
      slug: kj.slug,
      groupId: "katalog",
      groupLabel: katalogGroupLabel,
      relPath,
      fileName: `${kj.slug}.svg`,
      type: "MMD",
      title: cleanCatalogTitle(kj.title),
      note,
      autoGenerated: false,
      sourceCode: stripInjectedDefaultTheme(kj.code),
      code: kj.code,
      ...buildGithubUrls(relPath),
    });
  }

  for (const job of jobs) {
    job.relatedLinks = resolveRelatedGithubLinks(job);
  }

  return jobs;
}

function parseSvgDimensions(rawSvg, label) {
  const svgStart = rawSvg.indexOf("<svg");
  if (svgStart === -1) {
    throw new Error(`Missing <svg> root in ${label}`);
  }
  const cleanSvg = rawSvg.slice(svgStart).trim();
  const openTagMatch = cleanSvg.match(/^<svg\b[^>]*>/i);
  const openTag = openTagMatch ? openTagMatch[0] : "";
  const vbMatch = openTag.match(/\bviewBox="([^"]+)"/i) || cleanSvg.match(/\bviewBox="([^"]+)"/i);
  if (vbMatch) {
    const parts = vbMatch[1].trim().split(/[\s,]+/).map(Number);
    if (parts.length === 4 && parts.every((n) => Number.isFinite(n)) && parts[2] > 0 && parts[3] > 0) {
      return {
        origX: parts[0],
        origY: parts[1],
        origW: parts[2],
        origH: parts[3],
        rawSvg: cleanSvg,
      };
    }
  }
  const wMatch = openTag.match(/\bwidth="([0-9.]+)/i);
  const hMatch = openTag.match(/\bheight="([0-9.]+)/i);
  const origW = wMatch ? Number(wMatch[1]) : 1200;
  const origH = hMatch ? Number(hMatch[1]) : 800;
  return {
    origX: 0,
    origY: 0,
    origW: Number.isFinite(origW) && origW > 0 ? origW : 1200,
    origH: Number.isFinite(origH) && origH > 0 ? origH : 800,
    rawSvg: cleanSvg,
  };
}

function isValidSvg(text) {
  return (
    typeof text === "string" &&
    text.includes("<svg") &&
    !text.includes("An error has occured") &&
    !text.includes("Syntax Error?")
  );
}

async function resolvePlantUmlSvgForViewer(pumlPath, svgPath) {
  const needsRender = REFRESH_PUML || !fs.existsSync(svgPath);
  if (needsRender && fs.existsSync(pumlPath)) {
    const pumlCode = fs.readFileSync(pumlPath, "utf8");

    // 1. Prefer local plantuml binary (fast, offline, deterministic in CI)
    try {
      const res = spawnSync("plantuml", ["-tsvg", "-pipe"], {
        input: pumlCode,
        encoding: "utf8",
        maxBuffer: 32 * 1024 * 1024,
      });
      if (res.status === 0 && isValidSvg(res.stdout)) {
        fs.writeFileSync(svgPath, res.stdout, "utf8");
        return parseSvgDimensions(res.stdout, svgPath);
      }
    } catch {
      // fall through to Kroki / pre-rendered SVG
    }

    // 2. Fallback to Kroki API
    try {
      const response = await fetch("https://kroki.io/plantuml/svg", {
        method: "POST",
        headers: { "Content-Type": "text/plain; charset=utf-8" },
        body: pumlCode,
      });
      if (response.ok) {
        const svg = await response.text();
        if (isValidSvg(svg)) {
          fs.writeFileSync(svgPath, svg, "utf8");
          return parseSvgDimensions(svg, svgPath);
        }
      }
    } catch {
      // fall through to cached sibling SVG
    }
  }

  if (!fs.existsSync(svgPath)) {
    throw new Error(`Missing pre-rendered PlantUML SVG at ${svgPath} (install plantuml or run with Kroki access).`);
  }
  const cached = fs.readFileSync(svgPath, "utf8");
  if (!isValidSvg(cached)) {
    throw new Error(`Invalid PlantUML SVG at ${svgPath}`);
  }
  return parseSvgDimensions(cached, svgPath);
}

async function resolveD2SvgForViewer(d2Path, svgPath) {
  const needsRender = REFRESH_D2 || !fs.existsSync(svgPath);
  if (needsRender && fs.existsSync(d2Path)) {
    // 1. Prefer local d2 CLI (fast, offline, deterministic in CI)
    try {
      const res = spawnSync("d2", ["--pad", "24", d2Path, svgPath], {
        encoding: "utf8",
        maxBuffer: 16 * 1024 * 1024,
      });
      if (res.status === 0 && fs.existsSync(svgPath)) {
        const svg = fs.readFileSync(svgPath, "utf8");
        if (isValidSvg(svg)) {
          return parseSvgDimensions(svg, svgPath);
        }
      }
    } catch {
      // fall through
    }

    // 2. Fallback to Kroki API
    try {
      const d2Code = fs.readFileSync(d2Path, "utf8");
      const response = await fetch("https://kroki.io/d2/svg", {
        method: "POST",
        headers: { "Content-Type": "text/plain; charset=utf-8" },
        body: d2Code,
      });
      if (response.ok) {
        const svg = await response.text();
        if (isValidSvg(svg)) {
          fs.writeFileSync(svgPath, svg, "utf8");
          return parseSvgDimensions(svg, svgPath);
        }
      }
    } catch {
      // fall through to cached sibling SVG
    }
  }

  if (!fs.existsSync(svgPath)) {
    throw new Error(`Missing pre-rendered D2 SVG at ${svgPath} (install d2 CLI or run via Docker terrastruct/d2).`);
  }
  const cached = fs.readFileSync(svgPath, "utf8");
  if (!isValidSvg(cached)) {
    throw new Error(`Invalid D2 SVG at ${svgPath}`);
  }
  return parseSvgDimensions(cached, svgPath);
}

async function renderMermaidForViewer(page, index, diagramCode) {
  return page.evaluate(
    async ({ idx, code, fontCssPrefix }) => {
      const mermaid = window.mermaid;
      const stage = document.getElementById("stage");
      stage.innerHTML = "";

      const renderId = `mmd-diag-${idx}`;
      const { svg } = await mermaid.render(renderId, code);
      stage.innerHTML = svg;

      const svgEl = stage.querySelector("svg");
      if (!svgEl) {
        throw new Error("Mermaid produced no <svg> element.");
      }
      const errorText = svgEl.textContent || "";
      if (
        svgEl.getAttribute("aria-roledescription") === "error" ||
        svgEl.querySelector(".error-icon") ||
        errorText.includes("Syntax error in text")
      ) {
        throw new Error(`Mermaid syntax error: ${errorText.slice(0, 300)}`);
      }

      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
      }

      svgEl.style.maxWidth = "none";
      svgEl.style.display = "block";

      const vb = svgEl.viewBox?.baseVal;
      if (vb && vb.width > 0 && vb.height > 0) {
        const attrW = svgEl.getAttribute("width") || "";
        const attrH = svgEl.getAttribute("height") || "";
        if (!attrW || attrW.includes("%")) {
          svgEl.setAttribute("width", `${vb.width}`);
        }
        if (!attrH || attrH.includes("%")) {
          svgEl.setAttribute("height", `${vb.height}`);
        }
      }

      await new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve))
      );

      let bbox = null;
      try {
        bbox = svgEl.getBBox();
      } catch {
        bbox = null;
      }

      let origX = vb ? vb.x : 0;
      let origY = vb ? vb.y : 0;
      let origW = vb ? vb.width : 0;
      let origH = vb ? vb.height : 0;

      if ((!origW || !origH) && bbox && bbox.width > 0 && bbox.height > 0) {
        origX = bbox.x - 12;
        origY = bbox.y - 12;
        origW = bbox.width + 24;
        origH = bbox.height + 24;
        svgEl.setAttribute("viewBox", `${origX} ${origY} ${origW} ${origH}`);
      } else if (vb && bbox && bbox.width > 0 && bbox.height > 0) {
        const margin = 8;
        const minX = Math.min(vb.x, bbox.x - margin);
        const minY = Math.min(vb.y, bbox.y - margin);
        const maxX = Math.max(vb.x + vb.width, bbox.x + bbox.width + margin);
        const maxY = Math.max(vb.y + vb.height, bbox.y + bbox.height + margin);
        const newW = maxX - minX;
        const newH = maxY - minY;
        if (
          newW > vb.width + 1 ||
          newH > vb.height + 1 ||
          minX < vb.x - 1 ||
          minY < vb.y - 1
        ) {
          origX = minX;
          origY = minY;
          origW = newW;
          origH = newH;
          svgEl.setAttribute("viewBox", `${minX} ${minY} ${newW} ${newH}`);
        }
      }

      if (!origW || !origH) {
        const rect = svgEl.getBoundingClientRect();
        origX = 0;
        origY = 0;
        origW = Math.max(1, Math.ceil(rect.width));
        origH = Math.max(1, Math.ceil(rect.height));
        svgEl.setAttribute("viewBox", `0 0 ${origW} ${origH}`);
      }

      svgEl.setAttribute("width", "100%");
      svgEl.removeAttribute("height");
      svgEl.style.maxWidth = `${origW}px`;
      svgEl.style.removeProperty("display");

      let firstStyle = svgEl.querySelector("style");
      if (!firstStyle) {
        firstStyle = document.createElementNS("http://www.w3.org/2000/svg", "style");
        svgEl.insertBefore(firstStyle, svgEl.firstChild);
      }
      if (!firstStyle.textContent.includes("box-sizing: border-box")) {
        firstStyle.textContent = fontCssPrefix + firstStyle.textContent;
      }

      return {
        origX,
        origY,
        origW,
        origH,
        rawSvg: svgEl.outerHTML,
      };
    },
    { idx: index, code: diagramCode, fontCssPrefix: FONT_CSS_PREFIX }
  );
}

function buildHtmlDocument(diagrams, d3Bundle, markmapViewBundle) {
  const total = diagrams.length;
  const safeJson = JSON.stringify(diagrams)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");

  const safeD3 = escapeInlineScript(d3Bundle);
  const safeMarkmapView = escapeInlineScript(markmapViewBundle);

  return `<!DOCTYPE html>
<html lang="da">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
<<<<<<< HEAD
  <title>EduJournal Docs-as-Code — Mermaid, PlantUML, Markmap, D2 &amp; AsciiFlow (${total} visninger)</title>
=======
<<<<<<< HEAD
  <title>EduJournal Docs-as-Code — Mermaid, PlantUML, Markmap, D2 &amp; AsciiFlow (${total} visninger)</title>
=======
  <title>EduJournal Docs-as-Code — Diagrammer, PlantUML, Markmap &amp; D2 (${total} visninger)</title>
>>>>>>> 0a0f7376079b6f6b9b625a7bb6083e021f914a58
>>>>>>> bb6864d4ff5e02b6da93a421f67c16cd0ca107d7
  <style>
    :root {
      --bg-app: #f8fafc;
      --bg-sidebar: #ffffff;
      --bg-header: #ffffff;
      --bg-canvas: #f1f5f9;
      --dot-canvas: #cbd5e1;
      --border: #e2e8f0;
      --border-strong: #cbd5e1;
      --text-main: #0f172a;
      --text-muted: #475569;
      --text-soft: #64748b;
      --accent: #2563eb;
      --accent-soft: #eff6ff;
      --accent-border: #bfdbfe;
      --note-bg: #fefce8;
      --note-border: #fde68a;
      --note-text: #713f12;
      --mmd-bg: #ecfdf5;
      --mmd-text: #065f46;
      --puml-bg: #f3e8ff;
      --puml-text: #6b21a8;
      --markmap-bg: #fff7ed;
      --markmap-text: #c2410c;
      --d2-bg: #ecfeff;
      --d2-text: #0e7490;
<<<<<<< HEAD
      --ascii-bg: #f1f5f9;
      --ascii-text: #334155;
=======
<<<<<<< HEAD
      --ascii-bg: #f1f5f9;
      --ascii-text: #334155;
=======
>>>>>>> 0a0f7376079b6f6b9b625a7bb6083e021f914a58
>>>>>>> bb6864d4ff5e02b6da93a421f67c16cd0ca107d7
      --auto-bg: #eef2ff;
      --auto-text: #3730a3;
      --shadow-sm: 0 1px 2px rgba(15, 23, 42, 0.06);
      --shadow-md: 0 4px 12px rgba(15, 23, 42, 0.08);
    }

    * { box-sizing: border-box; }

    html, body {
      margin: 0;
      padding: 0;
      width: 100%;
      height: 100%;
      overflow: hidden;
      background: var(--bg-app);
      color: var(--text-main);
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      font-size: 14px;
      line-height: 1.45;
    }

    .app-shell {
      display: flex;
      width: 100%;
      height: 100%;
      overflow: hidden;
    }

    .sidebar {
      width: 350px;
      min-width: 350px;
      height: 100%;
      background: var(--bg-sidebar);
      border-right: 1px solid var(--border);
      display: flex;
      flex-direction: column;
      transition: width 0.18s ease, min-width 0.18s ease;
      overflow: hidden;
      z-index: 10;
    }

    .app-shell.sidebar-hidden .sidebar {
      width: 0;
      min-width: 0;
      border-right: none;
    }

    .sidebar-top {
      padding: 14px 16px 12px;
      border-bottom: 1px solid var(--border);
      background: #ffffff;
    }

    .brand-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 2px;
    }

    .brand-title {
      font-size: 15px;
      font-weight: 700;
      color: var(--text-main);
      letter-spacing: -0.01em;
    }

    .brand-sub {
      font-size: 11px;
      color: var(--text-soft);
      margin-bottom: 10px;
    }

    .count-pill {
      font-size: 11px;
      font-weight: 600;
      padding: 2px 8px;
      border-radius: 999px;
      background: var(--accent-soft);
      color: var(--accent);
      border: 1px solid var(--accent-border);
      white-space: nowrap;
    }

    .search-wrap {
      position: relative;
      margin-bottom: 8px;
    }

    .search-input {
      width: 100%;
      padding: 8px 30px 8px 10px;
      border: 1px solid var(--border-strong);
      border-radius: 8px;
      font-size: 13px;
      color: var(--text-main);
      background: #f8fafc;
      outline: none;
      transition: border-color 0.15s ease, background 0.15s ease;
    }

    .search-input:focus {
      border-color: var(--accent);
      background: #ffffff;
      box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.12);
    }

    .search-clear {
      position: absolute;
      right: 6px;
      top: 50%;
      transform: translateY(-50%);
      border: none;
      background: transparent;
      color: var(--text-soft);
      cursor: pointer;
      font-size: 14px;
      padding: 2px 5px;
      border-radius: 4px;
      display: none;
    }

    .search-clear.visible {
      display: block;
    }

    .search-clear:hover {
      background: var(--border);
      color: var(--text-main);
    }

    .filter-row {
      display: flex;
      flex-wrap: wrap;
      gap: 4px;
    }

    .filter-chip {
      appearance: none;
      border: 1px solid var(--border-strong);
      background: #f8fafc;
      color: var(--text-muted);
      font-size: 11px;
      font-weight: 600;
      padding: 3px 8px;
      border-radius: 999px;
      cursor: pointer;
      transition: background 0.12s ease, border-color 0.12s ease, color 0.12s ease;
    }

    .filter-chip:hover {
      background: #e2e8f0;
      color: var(--text-main);
    }

    .filter-chip.active {
      background: var(--accent);
      border-color: var(--accent);
      color: #ffffff;
    }

    .sidebar-list {
      flex: 1;
      overflow-y: auto;
      padding: 10px 10px 16px;
    }

    .group-header {
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--text-soft);
      padding: 10px 8px 6px;
      margin-top: 4px;
    }

    .group-header:first-child {
      margin-top: 0;
      padding-top: 4px;
    }

    .diagram-btn {
      width: 100%;
      text-align: left;
      background: transparent;
      border: 1px solid transparent;
      border-radius: 8px;
      padding: 9px 10px;
      margin-bottom: 4px;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      gap: 3px;
      transition: background 0.12s ease, border-color 0.12s ease;
    }

    .diagram-btn:hover {
      background: #f1f5f9;
    }

    .diagram-btn.active {
      background: var(--accent-soft);
      border-color: var(--accent-border);
    }

    .diagram-btn-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
    }

    .diagram-btn-title {
      font-size: 13px;
      font-weight: 600;
      color: var(--text-main);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      flex: 1;
    }

    .diagram-btn.active .diagram-btn-title {
      color: #1d4ed8;
    }

    .diagram-btn-badges {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      flex-shrink: 0;
    }

    .diagram-btn-sub {
      font-size: 11px;
      color: var(--text-soft);
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .type-badge {
      font-size: 10px;
      font-weight: 700;
      padding: 1px 6px;
      border-radius: 4px;
      letter-spacing: 0.03em;
      flex-shrink: 0;
    }

    .type-MMD { background: var(--mmd-bg); color: var(--mmd-text); }
    .type-PUML { background: var(--puml-bg); color: var(--puml-text); }
    .type-MARKMAP { background: var(--markmap-bg); color: var(--markmap-text); }
    .type-D2 { background: var(--d2-bg); color: var(--d2-text); }
<<<<<<< HEAD
    .type-ASCII { background: var(--ascii-bg); color: var(--ascii-text); }
=======
<<<<<<< HEAD
    .type-ASCII { background: var(--ascii-bg); color: var(--ascii-text); }
=======
>>>>>>> 0a0f7376079b6f6b9b625a7bb6083e021f914a58
>>>>>>> bb6864d4ff5e02b6da93a421f67c16cd0ca107d7
    .badge-auto { background: var(--auto-bg); color: var(--auto-text); }

    .sidebar-footer {
      padding: 10px 12px;
      border-top: 1px solid var(--border);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      background: #ffffff;
    }

    .empty-state {
      padding: 24px 12px;
      text-align: center;
      color: var(--text-soft);
      font-size: 13px;
    }

    .main-area {
      flex: 1;
      min-width: 0;
      height: 100%;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }

    .topbar {
      background: var(--bg-header);
      border-bottom: 1px solid var(--border);
      padding: 10px 16px 12px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      box-shadow: var(--shadow-sm);
      z-index: 5;
    }

    .topbar-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
    }

    .title-block {
      display: flex;
      flex-direction: column;
      min-width: 220px;
      flex: 1;
    }

    .title-line {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }

    .active-title {
      margin: 0;
      font-size: 17px;
      font-weight: 700;
      color: var(--text-main);
      letter-spacing: -0.01em;
    }

    .meta-line {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
      font-size: 12px;
      color: var(--text-soft);
      margin-top: 2px;
    }

    .mono-path {
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      background: #f1f5f9;
      padding: 1px 6px;
      border-radius: 4px;
      color: var(--text-muted);
    }

    .toolbar {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
    }

    .btn-group {
      display: inline-flex;
      align-items: center;
      border: 1px solid var(--border-strong);
      border-radius: 8px;
      overflow: hidden;
      background: #ffffff;
    }

    .btn-group .btn {
      border: none;
      border-right: 1px solid var(--border);
      border-radius: 0;
    }

    .btn-group .btn:last-child {
      border-right: none;
    }

    .btn {
      appearance: none;
      border: 1px solid var(--border-strong);
      background: #ffffff;
      color: var(--text-main);
      font-size: 12px;
      font-weight: 600;
      padding: 6px 10px;
      border-radius: 8px;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      white-space: nowrap;
      text-decoration: none;
      transition: background 0.12s ease, border-color 0.12s ease, color 0.12s ease;
    }

    .btn:hover:not(:disabled) {
      background: #f8fafc;
      border-color: #94a3b8;
    }

    .btn:active:not(:disabled) {
      background: #e2e8f0;
    }

    .btn:disabled {
      opacity: 0.45;
      cursor: not-allowed;
    }

    .btn-active {
      background: var(--accent-soft);
      border-color: var(--accent);
      color: #1d4ed8;
    }

    .btn-primary {
      background: var(--accent);
      border-color: var(--accent);
      color: #ffffff;
    }

    .btn-primary:hover:not(:disabled) {
      background: #1d4ed8;
      border-color: #1d4ed8;
    }

    .hidden {
      display: none !important;
    }

<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> bb6864d4ff5e02b6da93a421f67c16cd0ca107d7
    .dropdown-wrap {
      position: relative;
      display: inline-flex;
    }

    .dropdown-menu {
      position: absolute;
      top: calc(100% + 6px);
      right: 0;
      min-width: 290px;
      max-width: 390px;
      background: #ffffff;
      border: 1px solid var(--border-strong);
      border-radius: 10px;
      box-shadow: 0 10px 25px rgba(15, 23, 42, 0.14);
      padding: 6px;
      z-index: 40;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .dropdown-header {
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--text-soft);
      padding: 4px 8px 6px;
      border-bottom: 1px solid var(--border);
      margin-bottom: 2px;
    }

    .dropdown-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 7px 9px;
      border-radius: 6px;
      text-decoration: none;
      color: var(--text-main);
      font-size: 12px;
      font-weight: 500;
      transition: background 0.12s ease, color 0.12s ease;
    }

    .dropdown-item:hover {
      background: var(--accent-soft);
      color: #1d4ed8;
    }

    .dropdown-item-label {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      flex: 1;
    }

    .dropdown-repo-tag {
      font-size: 10px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.03em;
      padding: 1px 6px;
      border-radius: 999px;
      background: #f1f5f9;
      color: #475569;
      flex-shrink: 0;
    }

    .dropdown-repo-backend { background: #ecfdf5; color: #065f46; }
    .dropdown-repo-frontend { background: #eff6ff; color: #1d4ed8; }
    .dropdown-repo-api { background: #f8fafc; color: #334155; border: 1px solid #cbd5e1; }
    .dropdown-repo-release { background: #fef3c7; color: #92400e; }

<<<<<<< HEAD
=======
=======
>>>>>>> 0a0f7376079b6f6b9b625a7bb6083e021f914a58
>>>>>>> bb6864d4ff5e02b6da93a421f67c16cd0ca107d7
    .zoom-readout {
      min-width: 56px;
      text-align: center;
      font-size: 12px;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      color: var(--text-main);
      padding: 0 6px;
      border-right: 1px solid var(--border);
      user-select: none;
    }

    .note-box {
      background: var(--note-bg);
      border: 1px solid var(--note-border);
      color: var(--note-text);
      border-radius: 8px;
      padding: 8px 12px;
      font-size: 13px;
      display: flex;
      align-items: baseline;
      gap: 8px;
    }

    .note-label {
      font-weight: 700;
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      flex-shrink: 0;
    }

    .workspace-split {
      display: flex;
      flex: 1;
      min-height: 0;
      overflow: hidden;
      position: relative;
    }

    .canvas-stage {
      position: relative;
      flex: 1;
      min-width: 0;
      min-height: 0;
      background-color: var(--bg-canvas);
      background-image: radial-gradient(var(--dot-canvas) 1px, transparent 1px);
      background-size: 20px 20px;
      overflow: hidden;
    }

    #canvas-viewport,
<<<<<<< HEAD
    #markmap-viewport,
    #ascii-viewport {
=======
<<<<<<< HEAD
    #markmap-viewport,
    #ascii-viewport {
=======
    #markmap-viewport {
>>>>>>> 0a0f7376079b6f6b9b625a7bb6083e021f914a58
>>>>>>> bb6864d4ff5e02b6da93a421f67c16cd0ca107d7
      width: 100%;
      height: 100%;
      overflow: hidden;
    }

<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> bb6864d4ff5e02b6da93a421f67c16cd0ca107d7
    #ascii-viewport {
      overflow: auto;
      padding: 28px;
      display: flex;
      align-items: flex-start;
      justify-content: center;
    }

    .ascii-paper {
      background: #ffffff;
      border: 1.5px solid #cbd5e1;
      border-radius: 12px;
      box-shadow: var(--shadow-md);
      padding: 24px 28px;
      max-width: none;
      margin: auto;
    }

    .ascii-pre {
      margin: 0;
      font-family: "JetBrains Mono", "Cascadia Mono", "Fira Code", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-size: 14px;
      line-height: 1.32;
      color: #0f172a;
      white-space: pre;
      tab-size: 4;
      user-select: text;
      -webkit-user-select: text;
    }

<<<<<<< HEAD
=======
=======
>>>>>>> 0a0f7376079b6f6b9b625a7bb6083e021f914a58
>>>>>>> bb6864d4ff5e02b6da93a421f67c16cd0ca107d7
    #canvas-viewport {
      cursor: grab;
      user-select: none;
      -webkit-user-select: none;
      touch-action: none;
    }

    #canvas-viewport.is-grabbing {
      cursor: grabbing;
    }

    #canvas-viewport svg foreignObject {
      overflow: visible;
    }

    #canvas-viewport svg,
    #canvas-viewport svg foreignObject,
    #canvas-viewport svg foreignObject div,
    #canvas-viewport svg foreignObject span,
    #canvas-viewport svg foreignObject p {
      font-family: ${DIAGRAM_FONT_FAMILY};
      line-height: 1.45;
    }

    #markmap-viewport {
      background: #ffffff;
    }

    #markmap-svg {
      width: 100%;
      height: 100%;
      display: block;
    }

    .markmap {
      --markmap-max-width: 340px;
      --markmap-a-color: #2563eb;
      --markmap-a-hover-color: #1d4ed8;
      --markmap-code-bg: #f1f5f9;
      --markmap-code-color: #0f172a;
      --markmap-highlight-bg: #fef08a;
      --markmap-table-border: 1px solid currentColor;
      --markmap-font: 300 14px/20px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
      --markmap-circle-open-bg: #ffffff;
      --markmap-text-color: #0f172a;
      font: var(--markmap-font);
      color: var(--markmap-text-color);
    }

    .markmap-link { fill: none; }
    .markmap-node > circle { cursor: pointer; }
    .markmap-foreign { display: inline-block; }
    .markmap-foreign a { color: var(--markmap-a-color); }
    .markmap-foreign code {
      padding: 0.15em 0.35em;
      font-size: 0.88em;
      color: var(--markmap-code-color);
      background-color: var(--markmap-code-bg);
      border-radius: 4px;
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    }
    .markmap-foreign strong { font-weight: 700; }

    .source-drawer {
      width: 440px;
      min-width: 340px;
      max-width: 48vw;
      height: 100%;
      background: #0f172a;
      color: #e2e8f0;
      border-left: 1px solid #334155;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      z-index: 8;
    }

    .source-header {
      padding: 10px 12px;
      border-bottom: 1px solid #1e293b;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      background: #020617;
      flex-wrap: wrap;
    }

    .source-path {
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-size: 11px;
      color: #94a3b8;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      max-width: 240px;
    }

    .source-actions {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
    }

    .btn-dark {
      background: #1e293b;
      border-color: #334155;
      color: #f8fafc;
    }

    .btn-dark:hover:not(:disabled) {
      background: #334155;
      border-color: #475569;
    }

    .source-pre {
      margin: 0;
      padding: 14px 16px;
      flex: 1;
      overflow: auto;
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-size: 12px;
      line-height: 1.55;
      tab-size: 2;
      white-space: pre;
      color: #e2e8f0;
    }

    .hint-pill {
      position: absolute;
      right: 16px;
      bottom: 14px;
      background: rgba(15, 23, 42, 0.82);
      color: #f8fafc;
      font-size: 12px;
      padding: 6px 12px;
      border-radius: 999px;
      box-shadow: var(--shadow-md);
      pointer-events: none;
      backdrop-filter: blur(4px);
    }

    @media (max-width: 900px) {
      .sidebar {
        position: absolute;
        left: 0;
        top: 0;
        bottom: 0;
        box-shadow: var(--shadow-md);
      }
      .source-drawer {
        position: absolute;
        right: 0;
        top: 0;
        bottom: 0;
        width: 92vw;
        max-width: 92vw;
        box-shadow: var(--shadow-md);
      }
    }
  </style>
</head>
<body>
  <div class="app-shell" id="app-shell">
    <aside class="sidebar" id="sidebar" aria-label="Diagramnavigation">
      <div class="sidebar-top">
        <div class="brand-row">
          <div class="brand-title">EduJournal Docs-as-Code</div>
          <span class="count-pill" id="count-pill">${total} / ${total}</span>
        </div>
<<<<<<< HEAD
        <div class="brand-sub">Mermaid • PlantUML • Markmap • D2 • AsciiFlow • Codegen</div>
=======
<<<<<<< HEAD
        <div class="brand-sub">Mermaid • PlantUML • Markmap • D2 • AsciiFlow • Codegen</div>
=======
        <div class="brand-sub">Mermaid • PlantUML • Markmap • D2 • Live Codegen</div>
>>>>>>> 0a0f7376079b6f6b9b625a7bb6083e021f914a58
>>>>>>> bb6864d4ff5e02b6da93a421f67c16cd0ca107d7
        <div class="search-wrap">
          <input
            type="text"
            id="search-input"
            class="search-input"
            placeholder="Søg efter diagram, slice eller emne..."
            autocomplete="off"
          >
          <button type="button" id="search-clear" class="search-clear" title="Ryd søgning" aria-label="Ryd søgning">×</button>
        </div>
        <div class="filter-row" id="filter-row" role="group" aria-label="Filtrér efter format">
          <button type="button" class="filter-chip active" data-filter="ALL">Alle</button>
          <button type="button" class="filter-chip" data-filter="MMD">MMD</button>
          <button type="button" class="filter-chip" data-filter="PUML">PUML</button>
          <button type="button" class="filter-chip" data-filter="MARKMAP">MARKMAP</button>
          <button type="button" class="filter-chip" data-filter="D2">D2</button>
<<<<<<< HEAD
          <button type="button" class="filter-chip" data-filter="ASCII">ASCII</button>
=======
<<<<<<< HEAD
          <button type="button" class="filter-chip" data-filter="ASCII">ASCII</button>
=======
>>>>>>> 0a0f7376079b6f6b9b625a7bb6083e021f914a58
>>>>>>> bb6864d4ff5e02b6da93a421f67c16cd0ca107d7
          <button type="button" class="filter-chip" data-filter="AUTO">AUTO</button>
        </div>
      </div>

      <div class="sidebar-list" id="sidebar-list"></div>

      <div class="sidebar-footer">
        <button type="button" class="btn" id="btn-prev" title="Forrige diagram (Pil op)">← Forrige</button>
        <span id="nav-index" style="font-size: 12px; color: var(--text-soft); font-variant-numeric: tabular-nums;">1 / ${total}</span>
        <button type="button" class="btn" id="btn-next" title="Næste diagram (Pil ned)">Næste →</button>
      </div>
    </aside>

    <main class="main-area">
      <header class="topbar">
        <div class="topbar-row">
          <div class="title-block">
            <div class="title-line">
              <button type="button" class="btn" id="btn-toggle-sidebar" title="Skjul eller vis menu (B)">Skjul menu</button>
              <h1 class="active-title" id="active-title">Indlæser...</h1>
              <span class="type-badge type-MMD" id="active-badge">MMD</span>
              <span class="type-badge badge-auto hidden" id="active-auto-badge">AUTO</span>
            </div>
            <div class="meta-line">
              <span class="mono-path" id="active-path"></span>
              <span id="active-dims"></span>
            </div>
          </div>

          <div class="toolbar">
            <div class="btn-group" id="svg-fit-group">
              <button type="button" class="btn" id="btn-fit-all" title="Tilpas hele diagrammet til skærmen (0)">Tilpas skærm</button>
              <button type="button" class="btn" id="btn-fit-width" title="Tilpas bredden fra toppen (W)">Tilpas bredde</button>
              <button type="button" class="btn" id="btn-fit-height" title="Tilpas højden (H)">Tilpas højde</button>
              <button type="button" class="btn" id="btn-zoom-100" title="Vis i 100% størrelse (1)">100%</button>
            </div>

            <div class="btn-group hidden" id="markmap-controls">
              <button type="button" class="btn" id="btn-mm-fit" title="Tilpas mindmap til skærm (0)">Tilpas skærm</button>
              <button type="button" class="btn" id="btn-mm-expand" title="Fold alle grene ud">Fold ud</button>
              <button type="button" class="btn" id="btn-mm-collapse" title="Fold ind til niveau 2">Fold ind</button>
            </div>

<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> bb6864d4ff5e02b6da93a421f67c16cd0ca107d7
            <div class="btn-group hidden" id="ascii-controls">
              <button type="button" class="btn" id="btn-ascii-fit" title="Tilpas AsciiFlow-størrelse til skærm (0)">Tilpas skærm</button>
              <button type="button" class="btn" id="btn-ascii-100" title="Standard skriftstørrelse (1)">100%</button>
              <button type="button" class="btn" id="btn-ascii-copy" title="Kopiér hele AsciiFlow-diagrammet til udklipsholder">Kopiér ASCII</button>
            </div>

<<<<<<< HEAD
=======
=======
>>>>>>> 0a0f7376079b6f6b9b625a7bb6083e021f914a58
>>>>>>> bb6864d4ff5e02b6da93a421f67c16cd0ca107d7
            <div class="btn-group">
              <button type="button" class="btn" id="btn-zoom-out" title="Zoom ud (-)">−</button>
              <span class="zoom-readout" id="zoom-readout">100%</span>
              <button type="button" class="btn" id="btn-zoom-in" title="Zoom ind (+)">+</button>
            </div>

<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> bb6864d4ff5e02b6da93a421f67c16cd0ca107d7
            <div class="dropdown-wrap" id="related-dropdown">
              <button type="button" class="btn" id="btn-related-links" aria-haspopup="menu" aria-expanded="false" title="Åbn relateret kildekode, Gherkin-specs og workflows på GitHub">Relateret på GitHub ▾</button>
              <div class="dropdown-menu hidden" id="related-links-menu" role="menu"></div>
            </div>

<<<<<<< HEAD
=======
=======
>>>>>>> 0a0f7376079b6f6b9b625a7bb6083e021f914a58
>>>>>>> bb6864d4ff5e02b6da93a421f67c16cd0ca107d7
            <button type="button" class="btn" id="btn-toggle-source" title="Vis eller skjul rå kildekode (C)">Vis kildekode</button>
            <button type="button" class="btn" id="btn-copy-link" title="Kopiér direkte link til dette diagram">Kopiér link</button>
            <button type="button" class="btn btn-primary" id="btn-download" title="Download aktuelt diagram">Download .svg</button>
          </div>
        </div>

        <div class="note-box">
          <span class="note-label">Note</span>
          <span id="active-note"></span>
        </div>
      </header>

      <div class="workspace-split">
        <div class="canvas-stage">
          <div id="canvas-viewport" aria-label="Interaktivt diagramlærred"></div>
          <div id="markmap-viewport" class="hidden" aria-label="Interaktivt Markmap mindmap">
            <svg id="markmap-svg" class="markmap"></svg>
          </div>
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> bb6864d4ff5e02b6da93a421f67c16cd0ca107d7
          <div id="ascii-viewport" class="hidden" aria-label="AsciiFlow ren-tekst arkitekturdiagram">
            <div class="ascii-paper">
              <pre class="ascii-pre" id="ascii-pre"></pre>
            </div>
          </div>
<<<<<<< HEAD
=======
=======
>>>>>>> 0a0f7376079b6f6b9b625a7bb6083e021f914a58
>>>>>>> bb6864d4ff5e02b6da93a421f67c16cd0ca107d7
          <div class="hint-pill" id="hint-pill">Scroll: Zoom • Træk: Panorér • Dobbeltklik: 2× Zoom • C: Kildekode</div>
        </div>

        <aside class="source-drawer hidden" id="source-drawer" aria-label="Diagram kildekode">
          <div class="source-header">
            <span class="source-path" id="source-path"></span>
            <div class="source-actions">
              <button type="button" class="btn btn-dark" id="btn-copy-source">Kopiér kode</button>
              <a class="btn btn-dark" id="link-github-blob" href="#" target="_blank" rel="noopener noreferrer">GitHub</a>
              <a class="btn btn-dark" id="link-github-edit" href="#" target="_blank" rel="noopener noreferrer">Redigér</a>
              <button type="button" class="btn btn-dark" id="btn-close-source" aria-label="Luk kildekode">×</button>
            </div>
          </div>
          <pre class="source-pre"><code id="source-code-content"></code></pre>
        </aside>
      </div>
    </main>
  </div>

  <script>${safeD3}</script>
  <script>${safeMarkmapView}</script>
  <script>
    const DIAGRAMS = ${safeJson};

    const appShell = document.getElementById('app-shell');
    const sidebarList = document.getElementById('sidebar-list');
    const searchInput = document.getElementById('search-input');
    const searchClear = document.getElementById('search-clear');
    const filterRow = document.getElementById('filter-row');
    const countPill = document.getElementById('count-pill');
    const navIndexEl = document.getElementById('nav-index');
    const btnPrev = document.getElementById('btn-prev');
    const btnNext = document.getElementById('btn-next');
    const btnToggleSidebar = document.getElementById('btn-toggle-sidebar');

    const activeTitleEl = document.getElementById('active-title');
    const activeBadgeEl = document.getElementById('active-badge');
    const activeAutoBadgeEl = document.getElementById('active-auto-badge');
    const activePathEl = document.getElementById('active-path');
    const activeDimsEl = document.getElementById('active-dims');
    const activeNoteEl = document.getElementById('active-note');

    const svgFitGroup = document.getElementById('svg-fit-group');
    const markmapControls = document.getElementById('markmap-controls');
<<<<<<< HEAD
    const asciiControls = document.getElementById('ascii-controls');
=======
<<<<<<< HEAD
    const asciiControls = document.getElementById('ascii-controls');
=======
>>>>>>> 0a0f7376079b6f6b9b625a7bb6083e021f914a58
>>>>>>> bb6864d4ff5e02b6da93a421f67c16cd0ca107d7
    const btnFitAll = document.getElementById('btn-fit-all');
    const btnFitWidth = document.getElementById('btn-fit-width');
    const btnFitHeight = document.getElementById('btn-fit-height');
    const btnZoom100 = document.getElementById('btn-zoom-100');
    const btnMmFit = document.getElementById('btn-mm-fit');
    const btnMmExpand = document.getElementById('btn-mm-expand');
    const btnMmCollapse = document.getElementById('btn-mm-collapse');
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> bb6864d4ff5e02b6da93a421f67c16cd0ca107d7
    const btnAsciiFit = document.getElementById('btn-ascii-fit');
    const btnAscii100 = document.getElementById('btn-ascii-100');
    const btnAsciiCopy = document.getElementById('btn-ascii-copy');
    const btnZoomOut = document.getElementById('btn-zoom-out');
    const btnZoomIn = document.getElementById('btn-zoom-in');
    const zoomReadout = document.getElementById('zoom-readout');
    const relatedDropdown = document.getElementById('related-dropdown');
    const btnRelatedLinks = document.getElementById('btn-related-links');
    const relatedLinksMenu = document.getElementById('related-links-menu');
<<<<<<< HEAD
=======
=======
    const btnZoomOut = document.getElementById('btn-zoom-out');
    const btnZoomIn = document.getElementById('btn-zoom-in');
    const zoomReadout = document.getElementById('zoom-readout');
>>>>>>> 0a0f7376079b6f6b9b625a7bb6083e021f914a58
>>>>>>> bb6864d4ff5e02b6da93a421f67c16cd0ca107d7
    const btnToggleSource = document.getElementById('btn-toggle-source');
    const btnCopyLink = document.getElementById('btn-copy-link');
    const btnDownload = document.getElementById('btn-download');

    const viewport = document.getElementById('canvas-viewport');
    const markmapViewport = document.getElementById('markmap-viewport');
    const markmapSvgEl = document.getElementById('markmap-svg');
<<<<<<< HEAD
    const asciiViewport = document.getElementById('ascii-viewport');
    const asciiPre = document.getElementById('ascii-pre');
=======
<<<<<<< HEAD
    const asciiViewport = document.getElementById('ascii-viewport');
    const asciiPre = document.getElementById('ascii-pre');
=======
>>>>>>> 0a0f7376079b6f6b9b625a7bb6083e021f914a58
>>>>>>> bb6864d4ff5e02b6da93a421f67c16cd0ca107d7
    const hintPill = document.getElementById('hint-pill');

    const sourceDrawer = document.getElementById('source-drawer');
    const sourcePathEl = document.getElementById('source-path');
    const sourceCodeContent = document.getElementById('source-code-content');
    const btnCopySource = document.getElementById('btn-copy-source');
    const btnCloseSource = document.getElementById('btn-close-source');
    const linkGithubBlob = document.getElementById('link-github-blob');
    const linkGithubEdit = document.getElementById('link-github-edit');

    let activeIndex = 0;
    let activeFilter = 'ALL';
    let activeSvg = null;
    let activeMarkmap = null;
    let activeMarkmapRoot = null;
<<<<<<< HEAD
    let asciiFontSize = 14;
=======
<<<<<<< HEAD
    let asciiFontSize = 14;
=======
>>>>>>> 0a0f7376079b6f6b9b625a7bb6083e021f914a58
>>>>>>> bb6864d4ff5e02b6da93a421f67c16cd0ca107d7
    let camX = 0;
    let camY = 0;
    let zoom = 1;
    let isDragging = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let dragStartCamX = 0;
    let dragStartCamY = 0;

    function deepClone(obj) {
      return JSON.parse(JSON.stringify(obj));
    }

    function engineDisplayName(type) {
      if (type === 'PUML') return 'PlantUML Vektor';
      if (type === 'MARKMAP') return 'Markmap Interaktivt Mindmap';
      if (type === 'D2') return 'D2 Deklarativ Vektor';
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> bb6864d4ff5e02b6da93a421f67c16cd0ca107d7
      if (type === 'ASCII') return 'AsciiFlow Ren-Tekst (IDE / Terminal / AI)';
      return 'Mermaid Vektor';
    }

    function setAsciiFontSize(px) {
      asciiFontSize = Math.max(8, Math.min(26, Math.round(px * 10) / 10));
      asciiPre.style.fontSize = asciiFontSize + 'px';
      zoomReadout.textContent = Math.round((asciiFontSize / 14) * 100) + '%';
    }

    function fitAscii() {
      const item = DIAGRAMS[activeIndex];
      if (!item || item.type !== 'ASCII') return;
      const availW = Math.max(300, asciiViewport.clientWidth - 116);
      const availH = Math.max(220, asciiViewport.clientHeight - 116);
      const cols = Math.max(40, item.cols || 84);
      const lines = Math.max(12, item.lines || 32);
      const byW = availW / (cols * 0.62);
      const byH = availH / (lines * 1.34);
      setAsciiFontSize(Math.max(10, Math.min(16, Math.min(byW, byH))));
    }

    function toggleRelatedDropdown(forceOpen) {
      const willOpen = typeof forceOpen === 'boolean' ? forceOpen : relatedLinksMenu.classList.contains('hidden');
      relatedLinksMenu.classList.toggle('hidden', !willOpen);
      btnRelatedLinks.classList.toggle('btn-active', willOpen);
      btnRelatedLinks.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
    }

    function renderRelatedLinksMenu(item) {
      relatedLinksMenu.innerHTML = '';
      const links = Array.isArray(item.relatedLinks) ? item.relatedLinks : [];
      const header = document.createElement('div');
      header.className = 'dropdown-header';
      header.textContent = 'Relateret kode, specs & workflows (' + links.length + ')';
      relatedLinksMenu.appendChild(header);

      for (const link of links) {
        const a = document.createElement('a');
        a.className = 'dropdown-item';
        a.setAttribute('role', 'menuitem');
        a.href = link.url;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';

        const lbl = document.createElement('span');
        lbl.className = 'dropdown-item-label';
        lbl.textContent = link.label;
        a.appendChild(lbl);

        const tag = document.createElement('span');
        tag.className = 'dropdown-repo-tag dropdown-repo-' + (link.repo || 'api');
        tag.textContent = link.repo || 'api';
        a.appendChild(tag);

        a.addEventListener('click', () => toggleRelatedDropdown(false));
        relatedLinksMenu.appendChild(a);
      }
      btnRelatedLinks.disabled = links.length === 0;
    }

<<<<<<< HEAD
=======
=======
      return 'Mermaid Vektor';
    }

>>>>>>> 0a0f7376079b6f6b9b625a7bb6083e021f914a58
>>>>>>> bb6864d4ff5e02b6da93a421f67c16cd0ca107d7
    function getFilteredDiagrams() {
      const q = searchInput.value.trim().toLowerCase();
      return DIAGRAMS.filter((d) => {
        if (activeFilter === 'AUTO' && !d.autoGenerated) return false;
        if (activeFilter !== 'ALL' && activeFilter !== 'AUTO' && d.type !== activeFilter) return false;
        if (!q) return true;
        return (
          d.slug.toLowerCase().includes(q) ||
          d.title.toLowerCase().includes(q) ||
          d.relPath.toLowerCase().includes(q) ||
          d.note.toLowerCase().includes(q) ||
          d.groupLabel.toLowerCase().includes(q) ||
          d.type.toLowerCase().includes(q)
        );
      });
    }

    function renderSidebar() {
      const filtered = getFilteredDiagrams();
      countPill.textContent = filtered.length + ' / ' + DIAGRAMS.length;
      searchClear.classList.toggle('visible', searchInput.value.length > 0);
      sidebarList.innerHTML = '';

      if (filtered.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'empty-state';
        empty.textContent = 'Ingen diagrammer matcher filteret.';
        sidebarList.appendChild(empty);
        return;
      }

      let lastGroupId = null;
      for (const item of filtered) {
        if (item.groupId !== lastGroupId) {
          lastGroupId = item.groupId;
          const header = document.createElement('div');
          header.className = 'group-header';
          header.textContent = item.groupLabel;
          sidebarList.appendChild(header);
        }

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'diagram-btn' + (item.index === activeIndex ? ' active' : '');
        btn.dataset.index = String(item.index);

        const row = document.createElement('div');
        row.className = 'diagram-btn-row';

        const titleSpan = document.createElement('span');
        titleSpan.className = 'diagram-btn-title';
        titleSpan.textContent = item.title;
        row.appendChild(titleSpan);

        const badges = document.createElement('span');
        badges.className = 'diagram-btn-badges';
        if (item.autoGenerated) {
          const autoBadge = document.createElement('span');
          autoBadge.className = 'type-badge badge-auto';
          autoBadge.textContent = 'AUTO';
          badges.appendChild(autoBadge);
        }
        const typeBadge = document.createElement('span');
        typeBadge.className = 'type-badge type-' + item.type;
        typeBadge.textContent = item.type;
        badges.appendChild(typeBadge);
        row.appendChild(badges);

        const sub = document.createElement('div');
        sub.className = 'diagram-btn-sub';
        sub.textContent =
          item.type === 'MARKMAP'
            ? item.relPath + ' (Interaktivt træ)'
<<<<<<< HEAD
            : item.type === 'ASCII'
              ? item.relPath + ' (' + (item.lines || 0) + ' linjer)'
              : item.relPath + ' (' + Math.round(item.origW) + '×' + Math.round(item.origH) + ')';
=======
<<<<<<< HEAD
            : item.type === 'ASCII'
              ? item.relPath + ' (' + (item.lines || 0) + ' linjer)'
              : item.relPath + ' (' + Math.round(item.origW) + '×' + Math.round(item.origH) + ')';
=======
            : item.relPath + ' (' + Math.round(item.origW) + '×' + Math.round(item.origH) + ')';
>>>>>>> 0a0f7376079b6f6b9b625a7bb6083e021f914a58
>>>>>>> bb6864d4ff5e02b6da93a421f67c16cd0ca107d7

        btn.appendChild(row);
        btn.appendChild(sub);
        btn.addEventListener('click', () => selectDiagram(item.index));
        sidebarList.appendChild(btn);
      }
    }

    function updateCamera() {
      if (!activeSvg) return;
      const vpW = Math.max(1, viewport.clientWidth);
      const vpH = Math.max(1, viewport.clientHeight);
      const vbW = vpW / zoom;
      const vbH = vpH / zoom;
      activeSvg.setAttribute('viewBox', camX + ' ' + camY + ' ' + vbW + ' ' + vbH);
      zoomReadout.textContent = Math.round(zoom * 100) + '%';
    }

    function safeMarkmapFit() {
      if (!activeMarkmap) return;
      const rect = activeMarkmap.state && activeMarkmap.state.rect;
      const box = markmapSvgEl.getBoundingClientRect();
      if (!rect || box.width <= 0 || box.height <= 0) return;
      if (!Number.isFinite(rect.x1) || !Number.isFinite(rect.x2) || !Number.isFinite(rect.y1) || !Number.isFinite(rect.y2)) return;
      if (rect.x2 <= rect.x1 || rect.y2 <= rect.y1) return;
      activeMarkmap.fit();
    }

    function fitAll() {
      const item = DIAGRAMS[activeIndex];
      if (item && item.type === 'MARKMAP' && activeMarkmap) {
        safeMarkmapFit();
        zoomReadout.textContent = 'FIT';
        return;
      }
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> bb6864d4ff5e02b6da93a421f67c16cd0ca107d7
      if (item && item.type === 'ASCII') {
        fitAscii();
        return;
      }
<<<<<<< HEAD
=======
=======
>>>>>>> 0a0f7376079b6f6b9b625a7bb6083e021f914a58
>>>>>>> bb6864d4ff5e02b6da93a421f67c16cd0ca107d7
      const vpW = Math.max(1, viewport.clientWidth);
      const vpH = Math.max(1, viewport.clientHeight);
      const pad = 80;
      const availW = Math.max(40, vpW - pad);
      const availH = Math.max(40, vpH - pad);
      zoom = Math.max(0.02, Math.min(availW / item.origW, availH / item.origH, 1.5));
      camX = (item.origX + item.origW / 2) - (vpW / zoom) / 2;
      camY = (item.origY + item.origH / 2) - (vpH / zoom) / 2;
      updateCamera();
    }

    function fitHeight() {
      const item = DIAGRAMS[activeIndex];
<<<<<<< HEAD
      if (!item || item.type === 'MARKMAP' || item.type === 'ASCII') return;
=======
<<<<<<< HEAD
      if (!item || item.type === 'MARKMAP' || item.type === 'ASCII') return;
=======
      if (!item || item.type === 'MARKMAP') return;
>>>>>>> 0a0f7376079b6f6b9b625a7bb6083e021f914a58
>>>>>>> bb6864d4ff5e02b6da93a421f67c16cd0ca107d7
      const vpH = Math.max(1, viewport.clientHeight);
      const availH = Math.max(40, vpH - 60);
      zoom = Math.max(0.02, Math.min(availH / item.origH, 4));
      camX = item.origX - 30 / zoom;
      camY = (item.origY + item.origH / 2) - (vpH / zoom) / 2;
      updateCamera();
    }

    function fitWidth() {
      const item = DIAGRAMS[activeIndex];
<<<<<<< HEAD
      if (!item || item.type === 'MARKMAP' || item.type === 'ASCII') return;
=======
<<<<<<< HEAD
      if (!item || item.type === 'MARKMAP' || item.type === 'ASCII') return;
=======
      if (!item || item.type === 'MARKMAP') return;
>>>>>>> 0a0f7376079b6f6b9b625a7bb6083e021f914a58
>>>>>>> bb6864d4ff5e02b6da93a421f67c16cd0ca107d7
      const vpW = Math.max(1, viewport.clientWidth);
      const availW = Math.max(40, vpW - 60);
      zoom = Math.max(0.02, Math.min(availW / item.origW, 1.25));
      camX = (item.origX + item.origW / 2) - (vpW / zoom) / 2;
      camY = item.origY - 30 / zoom;
      updateCamera();
    }

    function fitReadable() {
      const item = DIAGRAMS[activeIndex];
<<<<<<< HEAD
      if (!item || item.type === 'MARKMAP' || item.type === 'ASCII') return;
=======
<<<<<<< HEAD
      if (!item || item.type === 'MARKMAP' || item.type === 'ASCII') return;
=======
      if (!item || item.type === 'MARKMAP') return;
>>>>>>> 0a0f7376079b6f6b9b625a7bb6083e021f914a58
>>>>>>> bb6864d4ff5e02b6da93a421f67c16cd0ca107d7
      const vpW = Math.max(1, viewport.clientWidth);
      const vpH = Math.max(1, viewport.clientHeight);
      const allZoom = Math.min(Math.max(40, vpW - 80) / item.origW, Math.max(40, vpH - 80) / item.origH, 1.5);
      if (allZoom >= 0.55) {
        fitAll();
        return;
      }
      if (item.origH >= item.origW * 1.2) {
        const availW = Math.max(40, vpW - 60);
        zoom = Math.max(0.65, Math.min(availW / item.origW, 1.15));
        camX = (item.origX + item.origW / 2) - (vpW / zoom) / 2;
        camY = item.origY - 30 / zoom;
        updateCamera();
      } else {
        const availH = Math.max(40, vpH - 60);
        zoom = Math.max(0.65, Math.min(availH / item.origH, 1.15));
        camX = item.origX - 30 / zoom;
        camY = (item.origY + item.origH / 2) - (vpH / zoom) / 2;
        updateCamera();
      }
    }

    function autoFitForeignObjects(svgEl) {
      if (!svgEl) return;
      const fos = svgEl.querySelectorAll('foreignObject');
      fos.forEach((fo) => {
        const inner = fo.firstElementChild;
        if (!inner || !(inner.textContent || '').trim()) return;
        const foW = parseFloat(fo.getAttribute('width') || '0');
        const foH = parseFloat(fo.getAttribute('height') || '0');
        if (foW <= 0 || foH <= 0) return;
        const sw = inner.scrollWidth;
        const sh = inner.scrollHeight;
        if (sw <= foW + 1 && sh <= foH + 1) return;
        const isFreeLabel = Boolean(fo.closest('.edgeLabel, .cluster-label'));
        if (isFreeLabel) {
          const newW = Math.max(foW, Math.ceil(sw + 6));
          const newH = Math.max(foH, Math.ceil(sh + 2));
          const curX = parseFloat(fo.getAttribute('x') || '0');
          const curY = parseFloat(fo.getAttribute('y') || '0');
          fo.setAttribute('width', String(newW));
          fo.setAttribute('height', String(newH));
          if (fo.hasAttribute('x')) fo.setAttribute('x', String(curX - (newW - foW) / 2));
          if (fo.hasAttribute('y')) fo.setAttribute('y', String(curY - (newH - foH) / 2));
        } else {
          const scale = Math.max(0.75, Math.min(foW / Math.max(1, sw), foH / Math.max(1, sh), 1));
          inner.style.transformOrigin = 'center center';
          inner.style.transform = 'scale(' + scale.toFixed(4) + ')';
        }
      });
    }

    function zoomAroundPoint(targetZoom, mx, my) {
      const clamped = Math.min(25, Math.max(0.02, targetZoom));
      const svgX = camX + mx / zoom;
      const svgY = camY + my / zoom;
      zoom = clamped;
      camX = svgX - mx / zoom;
      camY = svgY - my / zoom;
      updateCamera();
    }

    function zoom100() {
      const item = DIAGRAMS[activeIndex];
      if (item && item.type === 'ASCII') {
        setAsciiFontSize(14);
        return;
      }
      zoomAroundPoint(1.0, viewport.clientWidth / 2, viewport.clientHeight / 2);
    }

    function setFoldDepth(node, maxOpenDepth, depth) {
      if (!node) return;
      node.payload = node.payload || {};
      if (maxOpenDepth === null) {
        node.payload.fold = 0;
      } else {
        node.payload.fold = depth >= maxOpenDepth && node.children && node.children.length > 0 ? 1 : 0;
      }
      if (Array.isArray(node.children)) {
        for (const child of node.children) {
          setFoldDepth(child, maxOpenDepth, depth + 1);
        }
      }
    }

    function destroyActiveMarkmap() {
      if (activeMarkmap) {
        try {
          if (typeof activeMarkmap.destroy === 'function') {
            activeMarkmap.destroy();
          }
        } catch (_) {}
        activeMarkmap = null;
        activeMarkmapRoot = null;
      }
      markmapSvgEl.innerHTML = '';
    }

    function updateSourceDrawerContent(item) {
      sourcePathEl.textContent = item.relPath;
      sourceCodeContent.textContent = item.sourceCode || '';
      linkGithubBlob.href = item.githubBlobUrl || '#';
      linkGithubEdit.href = item.githubEditUrl || '#';
    }

    function toggleSourceDrawer(forceOpen) {
      const willOpen = typeof forceOpen === 'boolean' ? forceOpen : sourceDrawer.classList.contains('hidden');
      sourceDrawer.classList.toggle('hidden', !willOpen);
      btnToggleSource.classList.toggle('btn-active', willOpen);
      btnToggleSource.textContent = willOpen ? 'Skjul kildekode' : 'Vis kildekode';
      requestAnimationFrame(() => {
        if (activeMarkmap) {
          safeMarkmapFit();
        } else {
          updateCamera();
        }
      });
    }

    function selectDiagram(index) {
      if (index < 0 || index >= DIAGRAMS.length) return;
      activeIndex = index;
      const item = DIAGRAMS[index];

      activeTitleEl.textContent = item.title;
      activeBadgeEl.textContent = item.type;
      activeBadgeEl.className = 'type-badge type-' + item.type;
      activeAutoBadgeEl.classList.toggle('hidden', !item.autoGenerated);
      activePathEl.textContent = item.relPath;
      activeDimsEl.textContent =
        item.type === 'MARKMAP'
          ? engineDisplayName(item.type) + ' • Klik noder for at folde'
<<<<<<< HEAD
          : item.type === 'ASCII'
            ? engineDisplayName(item.type) + ' • ' + (item.lines || 0) + ' linjer × ' + (item.cols || 0) + ' kolonner'
            : engineDisplayName(item.type) + ' • Originalmål: ' + Math.round(item.origW) + ' × ' + Math.round(item.origH);
      activeNoteEl.textContent = item.note;
      navIndexEl.textContent = (index + 1) + ' / ' + DIAGRAMS.length;

      toggleRelatedDropdown(false);
      renderRelatedLinksMenu(item);
=======
<<<<<<< HEAD
          : item.type === 'ASCII'
            ? engineDisplayName(item.type) + ' • ' + (item.lines || 0) + ' linjer × ' + (item.cols || 0) + ' kolonner'
            : engineDisplayName(item.type) + ' • Originalmål: ' + Math.round(item.origW) + ' × ' + Math.round(item.origH);
      activeNoteEl.textContent = item.note;
      navIndexEl.textContent = (index + 1) + ' / ' + DIAGRAMS.length;

      toggleRelatedDropdown(false);
      renderRelatedLinksMenu(item);
=======
          : engineDisplayName(item.type) + ' • Originalmål: ' + Math.round(item.origW) + ' × ' + Math.round(item.origH);
      activeNoteEl.textContent = item.note;
      navIndexEl.textContent = (index + 1) + ' / ' + DIAGRAMS.length;

>>>>>>> 0a0f7376079b6f6b9b625a7bb6083e021f914a58
>>>>>>> bb6864d4ff5e02b6da93a421f67c16cd0ca107d7
      updateSourceDrawerContent(item);
      destroyActiveMarkmap();

      if (item.type === 'MARKMAP') {
        activeSvg = null;
        viewport.innerHTML = '';
        viewport.classList.add('hidden');
<<<<<<< HEAD
        asciiViewport.classList.add('hidden');
=======
<<<<<<< HEAD
        asciiViewport.classList.add('hidden');
        markmapViewport.classList.remove('hidden');
        svgFitGroup.classList.add('hidden');
        asciiControls.classList.add('hidden');
        markmapControls.classList.remove('hidden');
        btnDownload.textContent = 'Download .svg';
=======
>>>>>>> bb6864d4ff5e02b6da93a421f67c16cd0ca107d7
        markmapViewport.classList.remove('hidden');
        svgFitGroup.classList.add('hidden');
        asciiControls.classList.add('hidden');
        markmapControls.classList.remove('hidden');
<<<<<<< HEAD
        btnDownload.textContent = 'Download .svg';
=======
>>>>>>> 0a0f7376079b6f6b9b625a7bb6083e021f914a58
>>>>>>> bb6864d4ff5e02b6da93a421f67c16cd0ca107d7
        hintPill.textContent = 'Scroll: Zoom • Træk: Panorér • Klik node: Fold ind/ud • C: Kildekode';

        activeMarkmapRoot = deepClone(item.markmapRoot);
        void markmapSvgEl.getBoundingClientRect();
        activeMarkmap = window.markmap.Markmap.create(
          markmapSvgEl,
          { autoFit: false, duration: 150, maxWidth: 340, initialExpandLevel: 3 },
          activeMarkmapRoot
        );
        zoomReadout.textContent = 'FIT';
        requestAnimationFrame(() => {
          safeMarkmapFit();
        });
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> bb6864d4ff5e02b6da93a421f67c16cd0ca107d7
      } else if (item.type === 'ASCII') {
        activeSvg = null;
        viewport.innerHTML = '';
        viewport.classList.add('hidden');
        markmapViewport.classList.add('hidden');
        asciiViewport.classList.remove('hidden');
        svgFitGroup.classList.add('hidden');
        markmapControls.classList.add('hidden');
        asciiControls.classList.remove('hidden');
        btnDownload.textContent = 'Download .txt';
        hintPill.textContent = '+ / −: Skriftstørrelse • Marker eller kopiér ren tekst • C: Kildekode';

        asciiPre.textContent = item.sourceCode || '';
        requestAnimationFrame(() => {
          fitAscii();
        });
<<<<<<< HEAD
=======
      } else {
        markmapViewport.classList.add('hidden');
        asciiViewport.classList.add('hidden');
        viewport.classList.remove('hidden');
        markmapControls.classList.add('hidden');
        asciiControls.classList.add('hidden');
        svgFitGroup.classList.remove('hidden');
        btnDownload.textContent = 'Download .svg';
=======
>>>>>>> bb6864d4ff5e02b6da93a421f67c16cd0ca107d7
      } else {
        markmapViewport.classList.add('hidden');
        asciiViewport.classList.add('hidden');
        viewport.classList.remove('hidden');
        markmapControls.classList.add('hidden');
        asciiControls.classList.add('hidden');
        svgFitGroup.classList.remove('hidden');
<<<<<<< HEAD
        btnDownload.textContent = 'Download .svg';
=======
>>>>>>> 0a0f7376079b6f6b9b625a7bb6083e021f914a58
>>>>>>> bb6864d4ff5e02b6da93a421f67c16cd0ca107d7
        hintPill.textContent = 'Scroll: Zoom • Træk: Panorér • Dobbeltklik: 2× Zoom • C: Kildekode';

        const svgStart = item.rawSvg.indexOf('<svg');
        viewport.innerHTML = svgStart >= 0 ? item.rawSvg.slice(svgStart) : item.rawSvg;
        activeSvg = viewport.querySelector('svg');

        if (activeSvg) {
          const paper = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
          paper.setAttribute('x', String(item.origX - 24));
          paper.setAttribute('y', String(item.origY - 24));
          paper.setAttribute('width', String(item.origW + 48));
          paper.setAttribute('height', String(item.origH + 48));
          paper.setAttribute('rx', '10');
          paper.setAttribute('fill', '#FFFFFF');
          paper.setAttribute('stroke', '#CBD5E1');
          paper.setAttribute('stroke-width', '1.5');
          const directG = Array.from(activeSvg.children).find((el) => el.tagName && el.tagName.toLowerCase() === 'g');
          activeSvg.insertBefore(paper, directG || activeSvg.firstChild);

          activeSvg.style.removeProperty('max-width');
          activeSvg.style.removeProperty('background');
          activeSvg.style.removeProperty('background-color');
          activeSvg.setAttribute('width', '100%');
          activeSvg.setAttribute('height', '100%');
          activeSvg.style.width = '100%';
          activeSvg.style.height = '100%';
          activeSvg.style.display = 'block';
          activeSvg.setAttribute('preserveAspectRatio', 'xMinYMin meet');
          autoFitForeignObjects(activeSvg);
        }

        fitReadable();
      }

      const buttons = sidebarList.querySelectorAll('.diagram-btn');
      buttons.forEach((btn) => {
        const isActive = Number(btn.dataset.index) === index;
        btn.classList.toggle('active', isActive);
        if (isActive) {
          btn.scrollIntoView({ block: 'nearest' });
        }
      });

      try {
        history.replaceState(null, '', '#' + encodeURIComponent(item.slug));
      } catch (_) {}
    }

    function stepDiagram(delta) {
      const filtered = getFilteredDiagrams();
      if (filtered.length > 0) {
        const pos = filtered.findIndex((d) => d.index === activeIndex);
        if (pos !== -1) {
          const nextPos = (pos + delta + filtered.length) % filtered.length;
          selectDiagram(filtered[nextPos].index);
          return;
        }
      }
      const nextIndex = (activeIndex + delta + DIAGRAMS.length) % DIAGRAMS.length;
      selectDiagram(nextIndex);
    }

    function toggleSidebar() {
      const hidden = appShell.classList.toggle('sidebar-hidden');
      btnToggleSidebar.textContent = hidden ? 'Vis menu' : 'Skjul menu';
    }

    function resolveDiagramIndexFromLocation() {
      const hashRaw = location.hash && location.hash.length > 1 ? location.hash.slice(1) : '';
      const queryRaw = new URLSearchParams(location.search).get('diagram') || '';
      const candidate = hashRaw || queryRaw;
      if (!candidate) return -1;
      let decoded = candidate;
      try {
        decoded = decodeURIComponent(candidate);
      } catch (_) {}
      const cleaned = decoded.trim().replace(/\\.pdf$/i, '');
      return DIAGRAMS.findIndex(
        (d) =>
          d.slug === cleaned ||
          d.relPath === decoded ||
          d.relPath === cleaned ||
          d.fileName === decoded ||
          d.fileName === cleaned
      );
    }

    async function copyToClipboard(text, btnEl, defaultLabel) {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(text);
        } else {
          const ta = document.createElement('textarea');
          ta.value = text;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          document.body.removeChild(ta);
        }
        btnEl.textContent = 'Kopieret!';
        clearTimeout(btnEl._copyTimer);
        btnEl._copyTimer = setTimeout(() => {
          btnEl.textContent = defaultLabel;
        }, 1600);
      } catch (_) {}
    }

    viewport.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        if (!activeSvg) return;
        const rect = viewport.getBoundingClientRect();
        const mx = e.clientX - rect.left;
        const my = e.clientY - rect.top;
        const factor = Math.exp(-e.deltaY * (e.ctrlKey ? 0.006 : 0.0018));
        zoomAroundPoint(zoom * factor, mx, my);
      },
      { passive: false }
    );

    viewport.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || !activeSvg) return;
      isDragging = true;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      dragStartCamX = camX;
      dragStartCamY = camY;
      viewport.classList.add('is-grabbing');
      try {
        viewport.setPointerCapture(e.pointerId);
      } catch (_) {}
    });

    viewport.addEventListener('pointermove', (e) => {
      if (!isDragging || !activeSvg) return;
      camX = dragStartCamX - (e.clientX - dragStartX) / zoom;
      camY = dragStartCamY - (e.clientY - dragStartY) / zoom;
      updateCamera();
    });

    function endDrag(e) {
      if (!isDragging) return;
      isDragging = false;
      viewport.classList.remove('is-grabbing');
      try {
        viewport.releasePointerCapture(e.pointerId);
      } catch (_) {}
    }

    viewport.addEventListener('pointerup', endDrag);
    viewport.addEventListener('pointercancel', endDrag);

    viewport.addEventListener('dblclick', (e) => {
      if (!activeSvg) return;
      const rect = viewport.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      zoomAroundPoint(zoom * (e.shiftKey ? 0.5 : 2), mx, my);
    });

    new ResizeObserver(() => {
      if (activeMarkmap) {
        safeMarkmapFit();
      } else {
        updateCamera();
      }
    }).observe(viewport.parentElement);

    filterRow.addEventListener('click', (e) => {
      const chip = e.target.closest('.filter-chip');
      if (!chip) return;
      activeFilter = chip.dataset.filter || 'ALL';
      filterRow.querySelectorAll('.filter-chip').forEach((c) => {
        c.classList.toggle('active', c === chip);
      });
      renderSidebar();
    });

    searchInput.addEventListener('input', renderSidebar);
    searchClear.addEventListener('click', () => {
      searchInput.value = '';
      renderSidebar();
      searchInput.focus();
    });

    btnPrev.addEventListener('click', () => stepDiagram(-1));
    btnNext.addEventListener('click', () => stepDiagram(1));
    btnToggleSidebar.addEventListener('click', toggleSidebar);
    btnFitAll.addEventListener('click', fitAll);
    btnFitWidth.addEventListener('click', fitWidth);
    btnFitHeight.addEventListener('click', fitHeight);
    btnZoom100.addEventListener('click', zoom100);
    btnMmFit.addEventListener('click', () => {
      if (activeMarkmap) {
        safeMarkmapFit();
        zoomReadout.textContent = 'FIT';
      }
    });
    btnMmExpand.addEventListener('click', () => {
      if (activeMarkmap && activeMarkmapRoot) {
        setFoldDepth(activeMarkmapRoot, null, 0);
        activeMarkmap.setData(activeMarkmapRoot);
        requestAnimationFrame(safeMarkmapFit);
      }
    });
    btnMmCollapse.addEventListener('click', () => {
      if (activeMarkmap && activeMarkmapRoot) {
        setFoldDepth(activeMarkmapRoot, 2, 0);
        activeMarkmap.setData(activeMarkmapRoot);
        requestAnimationFrame(safeMarkmapFit);
      }
    });
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> bb6864d4ff5e02b6da93a421f67c16cd0ca107d7
    btnAsciiFit.addEventListener('click', fitAscii);
    btnAscii100.addEventListener('click', () => setAsciiFontSize(14));
    btnAsciiCopy.addEventListener('click', () => {
      const item = DIAGRAMS[activeIndex];
      copyToClipboard(item ? item.sourceCode || '' : '', btnAsciiCopy, 'Kopiér ASCII');
    });
    btnRelatedLinks.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleRelatedDropdown();
    });
    document.addEventListener('click', (e) => {
      if (!relatedDropdown.contains(e.target)) {
        toggleRelatedDropdown(false);
      }
    });
<<<<<<< HEAD
    btnZoomIn.addEventListener('click', () => {
      const item = DIAGRAMS[activeIndex];
      if (item && item.type === 'ASCII') {
        setAsciiFontSize(asciiFontSize + 1.5);
      } else if (activeMarkmap) {
=======
    btnZoomIn.addEventListener('click', () => {
      const item = DIAGRAMS[activeIndex];
      if (item && item.type === 'ASCII') {
        setAsciiFontSize(asciiFontSize + 1.5);
      } else if (activeMarkmap) {
=======
    btnZoomIn.addEventListener('click', () => {
      if (activeMarkmap) {
>>>>>>> 0a0f7376079b6f6b9b625a7bb6083e021f914a58
>>>>>>> bb6864d4ff5e02b6da93a421f67c16cd0ca107d7
        activeMarkmap.rescale(1.25);
        zoomReadout.textContent = 'ZOOM';
      } else {
        zoomAroundPoint(zoom * 1.25, viewport.clientWidth / 2, viewport.clientHeight / 2);
      }
    });
    btnZoomOut.addEventListener('click', () => {
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> bb6864d4ff5e02b6da93a421f67c16cd0ca107d7
      const item = DIAGRAMS[activeIndex];
      if (item && item.type === 'ASCII') {
        setAsciiFontSize(asciiFontSize - 1.5);
      } else if (activeMarkmap) {
<<<<<<< HEAD
=======
=======
      if (activeMarkmap) {
>>>>>>> 0a0f7376079b6f6b9b625a7bb6083e021f914a58
>>>>>>> bb6864d4ff5e02b6da93a421f67c16cd0ca107d7
        activeMarkmap.rescale(0.8);
        zoomReadout.textContent = 'ZOOM';
      } else {
        zoomAroundPoint(zoom / 1.25, viewport.clientWidth / 2, viewport.clientHeight / 2);
      }
    });

    btnToggleSource.addEventListener('click', () => toggleSourceDrawer());
    btnCloseSource.addEventListener('click', () => toggleSourceDrawer(false));
    btnCopyLink.addEventListener('click', () => copyToClipboard(location.href, btnCopyLink, 'Kopiér link'));
    btnCopySource.addEventListener('click', () => {
      const item = DIAGRAMS[activeIndex];
      copyToClipboard(item ? item.sourceCode || '' : '', btnCopySource, 'Kopiér kode');
    });

    btnDownload.addEventListener('click', () => {
      const item = DIAGRAMS[activeIndex];
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> bb6864d4ff5e02b6da93a421f67c16cd0ca107d7
      if (item.type === 'ASCII') {
        const blob = new Blob([item.sourceCode || ''], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = item.fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        return;
      }
<<<<<<< HEAD
=======
=======
>>>>>>> 0a0f7376079b6f6b9b625a7bb6083e021f914a58
>>>>>>> bb6864d4ff5e02b6da93a421f67c16cd0ca107d7
      let svgContent = item.rawSvg || '';
      if (item.type === 'MARKMAP') {
        const clone = markmapSvgEl.cloneNode(true);
        clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
        const styleEl = document.createElementNS('http://www.w3.org/2000/svg', 'style');
        styleEl.textContent =
          '.markmap-link{fill:none}.markmap-foreign{display:inline-block;font:300 14px/20px Arial,sans-serif;color:#0f172a}.markmap-foreign code{background:#f1f5f9;padding:1px 4px;border-radius:4px}';
        clone.insertBefore(styleEl, clone.firstChild);
        svgContent = new XMLSerializer().serializeToString(clone);
      }
      const blob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = item.fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });

    document.addEventListener('keydown', (e) => {
      if (document.activeElement === searchInput) {
        if (e.key === 'Escape') {
          if (searchInput.value) {
            searchInput.value = '';
            renderSidebar();
          } else {
            searchInput.blur();
          }
        }
        return;
      }

<<<<<<< HEAD
      if (e.key === 'Escape' && !relatedLinksMenu.classList.contains('hidden')) {
        toggleRelatedDropdown(false);
      } else if (e.key === 'Escape' && !sourceDrawer.classList.contains('hidden')) {
=======
<<<<<<< HEAD
      if (e.key === 'Escape' && !relatedLinksMenu.classList.contains('hidden')) {
        toggleRelatedDropdown(false);
      } else if (e.key === 'Escape' && !sourceDrawer.classList.contains('hidden')) {
=======
      if (e.key === 'Escape' && !sourceDrawer.classList.contains('hidden')) {
>>>>>>> 0a0f7376079b6f6b9b625a7bb6083e021f914a58
>>>>>>> bb6864d4ff5e02b6da93a421f67c16cd0ca107d7
        toggleSourceDrawer(false);
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        e.preventDefault();
        stepDiagram(-1);
      } else if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        e.preventDefault();
        stepDiagram(1);
      } else if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        btnZoomIn.click();
      } else if (e.key === '-' || e.key === '_') {
        e.preventDefault();
        btnZoomOut.click();
      } else if (e.key === '0') {
        e.preventDefault();
        fitAll();
      } else if (e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        fitWidth();
      } else if (e.key === 'h' || e.key === 'H') {
        e.preventDefault();
        fitHeight();
      } else if (e.key === '1') {
        e.preventDefault();
        zoom100();
      } else if (e.key === 'b' || e.key === 'B') {
        e.preventDefault();
        toggleSidebar();
      } else if (e.key === 'c' || e.key === 'C') {
        e.preventDefault();
        toggleSourceDrawer();
      }
    });

    renderSidebar();
    const resolvedInitial = resolveDiagramIndexFromLocation();
    selectDiagram(resolvedInitial !== -1 ? resolvedInitial : 0);

    window.addEventListener('hashchange', () => {
      const idx = resolveDiagramIndexFromLocation();
      if (idx !== -1 && idx !== activeIndex) {
        selectDiagram(idx);
      }
    });
  </script>
</body>
</html>
`;
}

async function main() {
  for (const [label, filePath] of [
    ["Mermaid bundle", MERMAID_MIN_JS],
    ["D3 bundle", D3_MIN_JS],
    ["Markmap view bundle", MARKMAP_VIEW_JS],
  ]) {
    if (!fs.existsSync(filePath)) {
      throw new Error(`Missing ${label} at ${filePath}. Run 'npm install' first.`);
    }
  }

  const mermaidJsContent = fs.readFileSync(MERMAID_MIN_JS, "utf8");
  const d3Bundle = fs.readFileSync(D3_MIN_JS, "utf8");
  const markmapViewBundle = fs.readFileSync(MARKMAP_VIEW_JS, "utf8");
  const markmapTransformer = new Transformer();

  const jobs = collectViewerJobs();
  console.log(`Building interactive Docs-as-Code portal with ${jobs.length} items...`);

  const browser = await launchBrowser();
  const context = await browser.newContext({ deviceScaleFactor: 1 });
  const page = await context.newPage();

  const diagrams = [];
  const errors = [];

  try {
    await page.setViewportSize({ width: 2400, height: 1800 });
    await page.setContent(
      `<!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <style>
            * { box-sizing: border-box; }
            html, body, #stage, svg, foreignObject, foreignObject div, foreignObject span, foreignObject p {
              font-family: ${DIAGRAM_FONT_FAMILY};
              font-size: 14px;
              line-height: 1.45;
            }
            foreignObject { overflow: visible; }
          </style>
        </head>
        <body><div id="stage"></div></body>
      </html>`,
      { waitUntil: "domcontentloaded" }
    );
    await page.addScriptTag({ content: mermaidJsContent });
    await page.evaluate((fontFamily) => {
      window.mermaid.initialize({
        startOnLoad: false,
        securityLevel: "loose",
        maxTextSize: 200000,
        maxEdges: 2000,
        fontFamily,
        flowchart: { htmlLabels: true, wrappingWidth: 360, padding: 16 },
        class: { htmlLabels: true },
      });
    }, DIAGRAM_FONT_FAMILY);

    for (let i = 0; i < jobs.length; i++) {
      const job = jobs[i];
      try {
        let entry;
        if (job.type === "MARKMAP") {
          const { root } = markmapTransformer.transform(job.sourceCode);
          if (!root || !root.content) {
            throw new Error(`Markmap transform returned empty root for ${job.relPath}`);
          }
          entry = {
            index: i,
            slug: job.slug,
            groupId: job.groupId,
            groupLabel: job.groupLabel,
            relPath: job.relPath,
            fileName: job.fileName,
            type: job.type,
            title: job.title,
            note: job.note,
            autoGenerated: Boolean(job.autoGenerated),
            sourceCode: job.sourceCode,
            githubBlobUrl: job.githubBlobUrl,
            githubEditUrl: job.githubEditUrl,
<<<<<<< HEAD
            relatedLinks: job.relatedLinks || [],
=======
<<<<<<< HEAD
            relatedLinks: job.relatedLinks || [],
=======
>>>>>>> 0a0f7376079b6f6b9b625a7bb6083e021f914a58
>>>>>>> bb6864d4ff5e02b6da93a421f67c16cd0ca107d7
            origX: 0,
            origY: 0,
            origW: 1200,
            origH: 760,
            rawSvg: "",
            markmapRoot: root,
          };
          console.log(
            `[${String(i + 1).padStart(2, "0")}/${jobs.length}] OK  ${job.slug} (MARKMAP, children=${(root.children || []).length})`
          );
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> bb6864d4ff5e02b6da93a421f67c16cd0ca107d7
        } else if (job.type === "ASCII") {
          const linesArr = job.sourceCode.replace(/\r\n/g, "\n").trimEnd().split("\n");
          const lines = linesArr.length;
          const cols = linesArr.reduce((m, l) => Math.max(m, [...l].length), 0);
          entry = {
            index: i,
            slug: job.slug,
            groupId: job.groupId,
            groupLabel: job.groupLabel,
            relPath: job.relPath,
            fileName: job.fileName,
            type: job.type,
            title: job.title,
            note: job.note,
            autoGenerated: Boolean(job.autoGenerated),
            sourceCode: job.sourceCode,
            githubBlobUrl: job.githubBlobUrl,
            githubEditUrl: job.githubEditUrl,
            relatedLinks: job.relatedLinks || [],
            origX: 0,
            origY: 0,
            origW: cols * 9,
            origH: lines * 19,
            lines,
            cols,
            rawSvg: "",
          };
          console.log(
            `[${String(i + 1).padStart(2, "0")}/${jobs.length}] OK  ${job.slug} (ASCII, ${lines} lines × ${cols} cols)`
          );
<<<<<<< HEAD
=======
=======
>>>>>>> 0a0f7376079b6f6b9b625a7bb6083e021f914a58
>>>>>>> bb6864d4ff5e02b6da93a421f67c16cd0ca107d7
        } else {
          let rendered;
          if (job.type === "PUML") {
            rendered = await resolvePlantUmlSvgForViewer(job.pumlPath, job.svgPath);
          } else if (job.type === "D2") {
            rendered = await resolveD2SvgForViewer(job.d2Path, job.svgPath);
          } else {
            rendered = await renderMermaidForViewer(page, i, job.code);
          }

          entry = {
            index: i,
            slug: job.slug,
            groupId: job.groupId,
            groupLabel: job.groupLabel,
            relPath: job.relPath,
            fileName: job.fileName,
            type: job.type,
            title: job.title,
            note: job.note,
            autoGenerated: Boolean(job.autoGenerated),
            sourceCode: job.sourceCode,
            githubBlobUrl: job.githubBlobUrl,
            githubEditUrl: job.githubEditUrl,
<<<<<<< HEAD
            relatedLinks: job.relatedLinks || [],
=======
<<<<<<< HEAD
            relatedLinks: job.relatedLinks || [],
=======
>>>>>>> 0a0f7376079b6f6b9b625a7bb6083e021f914a58
>>>>>>> bb6864d4ff5e02b6da93a421f67c16cd0ca107d7
            origX: rendered.origX,
            origY: rendered.origY,
            origW: rendered.origW,
            origH: rendered.origH,
            rawSvg: rendered.rawSvg,
          };
          console.log(
            `[${String(i + 1).padStart(2, "0")}/${jobs.length}] OK  ${job.slug} (${job.type}, ${Math.round(rendered.origW)}x${Math.round(rendered.origH)})`
          );
        }

        diagrams.push(entry);
      } catch (err) {
        console.error(
          `[${String(i + 1).padStart(2, "0")}/${jobs.length}] ERR ${job.slug}: ${err.message}`
        );
        errors.push({ slug: job.slug, error: err.message });
      }
    }
  } finally {
    await page.close();
    await context.close();
    await browser.close();
  }

  if (errors.length > 0) {
    throw new Error(`Failed to render ${errors.length} diagram(s): ${errors.map((e) => e.slug).join(", ")}`);
  }

  const html = buildHtmlDocument(diagrams, d3Bundle, markmapViewBundle);
  fs.writeFileSync(OUT_HTML_PATH, html, "utf8");
  console.log(`\nWrote ${path.relative(ROOT_DIR, OUT_HTML_PATH)} (${diagrams.length} diagrams, ${html.length} bytes).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
