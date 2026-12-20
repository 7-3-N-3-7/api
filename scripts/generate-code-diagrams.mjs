#!/usr/bin/env node
/**
 * Generates live Diagrams-as-Code artifacts directly from source code:
 *   1. docs/diagrams/generated/backend-code-class-diagram.mmd   (Mermaid)
 *   2. docs/diagrams/generated/backend-code-class-diagram.puml  (PlantUML)
 *   3. docs/diagrams/generated/frontend-code-architecture.mmd   (Mermaid)
 *   4. docs/mindmaps/generated-codebase-map.mm.md               (Markmap)
 *
 * Gracefully preserves existing generated files when sibling backend/ or
 * frontend/ repositories are not present in the workspace.
 */

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, "..");
const BACKEND_JAVA_DIR = path.join(ROOT_DIR, "backend", "src", "main", "java", "com", "platform");
const FRONTEND_SRC_DIR = path.join(ROOT_DIR, "frontend", "src");
const FRONTEND_PACKAGES_DIR = path.join(ROOT_DIR, "frontend", "packages");
const SPECS_FEATURES_DIR = path.join(ROOT_DIR, "specs", "features");
const OPENAPI_PATH = path.join(ROOT_DIR, "specs", "openapi", "openapi.json");
const GENERATED_DIR = path.join(ROOT_DIR, "docs", "diagrams", "generated");
const MINDMAPS_DIR = path.join(ROOT_DIR, "docs", "mindmaps");

function walkFiles(dir, predicate) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full, predicate));
    } else if (predicate(full, entry.name)) {
      results.push(full);
    }
  }
  return results.sort();
}

function capitalize(str) {
  if (!str) return str;
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function sanitizeId(raw) {
  return String(raw).replace(/[^A-Za-z0-9_]/g, "_");
}

// Zero-dependency convention-driven Java regex scanner (not a full AST):
// classifies types by Spring/JPA annotations and naming suffixes.
function parseJavaFile(filePath) {
  const src = fs.readFileSync(filePath, "utf8");
  const relPath = path.relative(path.join(ROOT_DIR, "backend"), filePath).replace(/\\/g, "/");
  const pkgMatch = src.match(/^\s*package\s+([\w.]+)\s*;/m);
  const pkg = pkgMatch ? pkgMatch[1] : "com.platform";
  const sliceMatch = pkg.match(/^com\.platform\.features\.(\w+)/);
  const category = sliceMatch
    ? "feature"
    : pkg.startsWith("com.platform.core")
      ? "core"
      : pkg.startsWith("com.platform.config")
        ? "config"
        : "root";
  const sliceName = sliceMatch ? sliceMatch[1] : category;

  const mirrorMatch = src.match(/@Spejler:\s*([^\s*]+)/);
  const mirrorPath = mirrorMatch ? mirrorMatch[1].trim() : null;

  const lines = src.split(/\r?\n/);
  const types = [];
  const pendingAnnotations = [];
  let inBlockComment = false;

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    if (inBlockComment) {
      if (trimmed.includes("*/")) inBlockComment = false;
      continue;
    }
    if (trimmed.startsWith("/*")) {
      if (!trimmed.includes("*/")) inBlockComment = true;
      continue;
    }
    if (!trimmed || trimmed.startsWith("//") || trimmed.startsWith("*")) {
      continue;
    }

    if (trimmed.startsWith("@")) {
      pendingAnnotations.push(trimmed);
      continue;
    }

    const declMatch = trimmed.match(
      /^(?:(?:public|protected|private|static|final|abstract|sealed|non-sealed)\s+)*(class|interface|record|enum)\s+([A-Za-z_][A-Za-z0-9_]*)(.*)$/
    );

    if (declMatch) {
      const kind = declMatch[1];
      const name = declMatch[2];
      // Gather header across continuation lines until '{' or ';'
      let header = declMatch[3] || "";
      let j = i;
      while (!header.includes("{") && !header.includes(";") && j + 1 < Math.min(i + 10, lines.length)) {
        j += 1;
        header += " " + lines[j].trim();
      }
      const beforeBrace = header.split("{")[0];
      const extendsMatch = beforeBrace.match(/\bextends\s+([A-Za-z0-9_.,\s<>?]+?)(?:\bimplements\b|$)/);
      const implementsMatch = beforeBrace.match(/\bimplements\s+([A-Za-z0-9_.,\s<>?]+?)$/);

      const extractTypeNames = (clause) => {
        if (!clause) return [];
        // Strip generic type params <...> (assumes non-nested generics in extends/implements clauses).
        const noGenerics = clause.replace(/<[^>]*>/g, "");
        return noGenerics
          .split(",")
          .map((s) => s.trim().split(".").pop())
          .filter((s) => /^[A-Za-z_][A-Za-z0-9_]*$/.test(s));
      };

      const annotations = [...pendingAnnotations];
      pendingAnnotations.length = 0;

      const joinedAnn = annotations.join(" ");
      let role = kind === "record" ? "DTO" : kind === "enum" ? "Enum" : "Class";
      if (/@(?:[\w.]+\.)?RestControllerAdvice\b/.test(joinedAnn)) role = "ControllerAdvice";
      else if (/@(?:[\w.]+\.)?RestController\b/.test(joinedAnn)) role = "Controller";
      else if (/@(?:[\w.]+\.)?Service\b/.test(joinedAnn)) role = "Service";
      else if (/@(?:[\w.]+\.)?Repository\b/.test(joinedAnn)) role = "Repository";
      else if (/@(?:[\w.]+\.)?(?:Entity|Document)\b/.test(joinedAnn)) role = "Entity";
      else if (/@(?:[\w.]+\.)?Configuration\b/.test(joinedAnn)) role = "Config";
      else if (kind === "interface" && /Port$/.test(name)) role = "Port";
      else if (kind === "interface") role = "Interface";
      else if (/Feature$/.test(name)) role = "Slice";

      const routes = [];
      for (const ann of annotations) {
        const rm = ann.match(/@RequestMapping\s*\(\s*(?:value\s*=\s*)?(?:\{([^}]+)\}|"([^"]+)")/);
        if (rm) {
          const rawRoutes = rm[1] || `"${rm[2]}"`;
          for (const m of rawRoutes.matchAll(/"([^"]+)"/g)) {
            routes.push(m[1]);
          }
        }
      }

      types.push({
        name,
        kind,
        role,
        extendsTypes: extractTypeNames(extendsMatch ? extendsMatch[1] : ""),
        implementsTypes: extractTypeNames(implementsMatch ? implementsMatch[1] : ""),
        routes,
      });
    } else if (!trimmed.startsWith("import ") && !trimmed.startsWith("package ")) {
      // Reset buffered annotations on non-declaration lines so method/field annotations do not leak onto later types.
      pendingAnnotations.length = 0;
    }
  }

  return { filePath, relPath, pkg, category, sliceName, mirrorPath, types };
}

function scanBackend() {
  if (!fs.existsSync(BACKEND_JAVA_DIR)) return null;
  const files = walkFiles(BACKEND_JAVA_DIR, (_, name) => name.endsWith(".java"));
  if (files.length === 0) return null;
  return files.map(parseJavaFile);
}

function buildBackendMermaid(parsedFiles) {
  const lines = [
    "%% AUTO-GENERATED FROM 7-3-N-3-7/backend (scripts/generate-code-diagrams.mjs)",
    "%% Do not edit manually — updated automatically by Docs-as-Code CI/CD.",
    "classDiagram",
    "  direction TB",
    "",
  ];

  const coreFiles = parsedFiles.filter((f) => f.category === "core");
  const configFiles = parsedFiles.filter((f) => f.category === "config");
  const featureFiles = parsedFiles.filter((f) => f.category === "feature");

  const coreBaseNames = new Set([
    "HasId",
    "Identifiable",
    "BaseRepository",
    "BaseService",
    "BaseController",
    "ErrorCode",
    "DomainException",
    "GlobalExceptionHandler",
  ]);

  lines.push("  namespace Core {");
  for (const f of coreFiles) {
    for (const t of f.types) {
      if (t.role === "Slice" || t.name === "BaseDomainCore" || t.name === "BaseWebCore") continue;
      if (!coreBaseNames.has(t.name)) continue;
      const stereo =
        t.kind === "interface"
          ? "<<interface>>"
          : t.kind === "enum"
            ? "<<enumeration>>"
            : t.role === "ControllerAdvice"
              ? "<<RestControllerAdvice>>"
              : "<<abstract>>";
      lines.push(`    class ${sanitizeId(t.name)} {`);
      lines.push(`      ${stereo}`);
      lines.push("    }");
    }
  }
  lines.push("  }");
  lines.push("");

  lines.push("  namespace Config {");
  for (const f of configFiles) {
    for (const t of f.types) {
      if (t.kind === "record") continue;
      lines.push(`    class ${sanitizeId(t.name)} {`);
      lines.push(`      <<${t.role}>>`);
      lines.push("    }");
    }
  }
  lines.push("  }");
  lines.push("");

  const relations = new Set();
  const declaredIds = new Set([...coreBaseNames]);
  for (const f of configFiles) {
    for (const t of f.types) {
      if (t.kind !== "record") declaredIds.add(sanitizeId(t.name));
    }
  }

  const sliceGroups = new Map();
  for (const f of featureFiles) {
    if (!sliceGroups.has(f.sliceName)) {
      sliceGroups.set(f.sliceName, { primaryTypes: [], dtos: [] });
    }
    const group = sliceGroups.get(f.sliceName);
    for (const t of f.types) {
      if (["Entity", "Repository", "Service", "Controller", "Port"].includes(t.role)) {
        group.primaryTypes.push(t);
      } else if (t.role === "DTO") {
        group.dtos.push(t);
      }
    }
  }

  for (const [, group] of sliceGroups) {
    for (const t of group.primaryTypes) {
      declaredIds.add(sanitizeId(t.name));
    }
  }

  for (const [sliceName, group] of sliceGroups) {
    if (group.primaryTypes.length === 0) continue;
    const nsName = `Slice_${capitalize(sliceName)}`;
    const seenInSlice = new Set();

    lines.push(`  namespace ${nsName} {`);
    for (const t of group.primaryTypes) {
      const id = sanitizeId(t.name);
      if (seenInSlice.has(id)) continue;
      seenInSlice.add(id);
      lines.push(`    class ${id} {`);
      lines.push(`      <<${t.role}>>`);
      for (const r of t.routes) {
        lines.push(`      +route ${r}`);
      }
      if (t.role === "Controller" && group.dtos.length > 0) {
        lines.push(`      +dtos ${group.dtos.length} record contracts`);
      }
      lines.push("    }");
    }
    lines.push("  }");
    lines.push("");

    for (const t of group.primaryTypes) {
      const id = sanitizeId(t.name);
      for (const ext of t.extendsTypes) {
        const extId = sanitizeId(ext);
        if (coreBaseNames.has(ext) || declaredIds.has(extId)) {
          relations.add(`  ${extId} <|-- ${id}`);
        }
      }
      for (const imp of t.implementsTypes) {
        const impId = sanitizeId(imp);
        if (coreBaseNames.has(imp) || declaredIds.has(impId)) {
          relations.add(`  ${impId} <|.. ${id}`);
        }
      }
    }
  }

  lines.push("  %% Core & Slice Inheritance");
  lines.push("  HasId <|-- Identifiable");
  for (const rel of [...relations].sort()) {
    lines.push(rel);
  }
  lines.push("");
  return lines.join("\n");
}

function buildBackendPlantUml(parsedFiles) {
  const lines = [
    "@startuml",
    "' AUTO-GENERATED FROM 7-3-N-3-7/backend (scripts/generate-code-diagrams.mjs)",
    "title EduJournal Backend — Live Java 17 Vertical Slice Class Diagram",
    "left to right direction",
    "skinparam shadowing false",
    "skinparam roundcorner 8",
    "skinparam classAttributeIconSize 0",
    "skinparam defaultFontName Arial",
    "skinparam package {",
    "  BackgroundColor #F8FAFC",
    "  BorderColor #94A3B8",
    "}",
    "skinparam class {",
    "  BackgroundColor #FFFFFF",
    "  BorderColor #2563EB",
    "  HeaderBackgroundColor #EFF6FF",
    "}",
    "",
  ];

  const coreBaseNames = new Set([
    "HasId",
    "Identifiable",
    "BaseRepository",
    "BaseService",
    "BaseController",
    "ErrorCode",
    "DomainException",
    "GlobalExceptionHandler",
  ]);

  const coreFiles = parsedFiles.filter((f) => f.category === "core");
  const configFiles = parsedFiles.filter((f) => f.category === "config");
  const featureFiles = parsedFiles.filter((f) => f.category === "feature");

  lines.push('package "com.platform.core" #EFF6FF {');
  for (const f of coreFiles) {
    for (const t of f.types) {
      if (!coreBaseNames.has(t.name)) continue;
      const kw = t.kind === "interface" ? "interface" : t.kind === "enum" ? "enum" : "abstract class";
      lines.push(`  ${kw} ${sanitizeId(t.name)} <<Core>>`);
    }
  }
  lines.push("}");
  lines.push("");

  lines.push('package "com.platform.config" #FEFCE8 {');
  for (const f of configFiles) {
    for (const t of f.types) {
      if (t.kind === "record") continue;
      lines.push(`  class ${sanitizeId(t.name)} <<${t.role}>>`);
    }
  }
  lines.push("}");
  lines.push("");

  const relations = new Set(["HasId <|-- Identifiable"]);
  const knownIds = new Set([...coreBaseNames]);
  for (const f of configFiles) {
    for (const t of f.types) {
      if (t.kind !== "record") knownIds.add(sanitizeId(t.name));
    }
  }

  const sliceGroups = new Map();
  for (const f of featureFiles) {
    if (!sliceGroups.has(f.sliceName)) {
      sliceGroups.set(f.sliceName, { primaryTypes: [], dtos: [] });
    }
    const group = sliceGroups.get(f.sliceName);
    for (const t of f.types) {
      if (["Entity", "Repository", "Service", "Controller", "Port"].includes(t.role)) {
        group.primaryTypes.push(t);
        knownIds.add(sanitizeId(t.name));
      } else if (t.role === "DTO") {
        group.dtos.push(t);
      }
    }
  }

  for (const [sliceName, group] of sliceGroups) {
    if (group.primaryTypes.length === 0) continue;
    const seenInSlice = new Set();
    lines.push(`package "com.platform.features.${sliceName}" #ECFDF5 {`);
    for (const t of group.primaryTypes) {
      const id = sanitizeId(t.name);
      if (seenInSlice.has(id)) continue;
      seenInSlice.add(id);
      const kw = t.kind === "interface" ? "interface" : "class";
      lines.push(`  ${kw} ${id} <<${t.role}>> {`);
      for (const r of t.routes) {
        lines.push(`    route: ${r}`);
      }
      if (t.role === "Controller" && group.dtos.length > 0) {
        lines.push(`    dtos: ${group.dtos.length} record contracts`);
      }
      lines.push("  }");
    }
    lines.push("}");
    lines.push("");

    for (const t of group.primaryTypes) {
      const id = sanitizeId(t.name);
      for (const ext of t.extendsTypes) {
        const extId = sanitizeId(ext);
        if (coreBaseNames.has(ext) || knownIds.has(extId)) {
          relations.add(`${extId} <|-- ${id}`);
        }
      }
      for (const imp of t.implementsTypes) {
        const impId = sanitizeId(imp);
        if (coreBaseNames.has(imp) || knownIds.has(impId)) {
          relations.add(`${impId} <|.. ${id}`);
        }
      }
    }
  }

  for (const rel of [...relations].sort()) {
    lines.push(rel);
  }
  lines.push("");
  lines.push("@enduml");
  lines.push("");
  return lines.join("\n");
}

// Convention-driven regex scanner (no AST): components require a known UI suffix,
// DTOs must end in Dto, and Core edges are inferred from BaseApiService/useBaseCrud/@edujournal/contracts.
function parseTsFile(filePath) {
  const src = fs.readFileSync(filePath, "utf8");
  const relPath = path.relative(path.join(ROOT_DIR, "frontend"), filePath).replace(/\\/g, "/");
  const isContracts = relPath.startsWith("packages/contracts/src/");
  const isCore = relPath.startsWith("packages/core/src/") || relPath.startsWith("src/core/");
  const pkgFeatureMatch = relPath.match(/^packages\/feature-([^/]+)\/src\//);
  const legacyFeatureMatch = relPath.match(/^src\/features\/([^/]+)\//);
  const sliceName = isContracts
    ? "contracts"
    : isCore
      ? "core"
      : pkgFeatureMatch
        ? pkgFeatureMatch[1]
        : legacyFeatureMatch
          ? legacyFeatureMatch[1]
          : "other";
  const moduleName = path.basename(filePath, path.extname(filePath));

  const views = new Set();
  const hooks = new Set();
  const classes = new Set();
  const dtos = new Set();
  const helpers = new Set();

  for (const m of src.matchAll(/export\s+(?:const|function)\s+([A-Z][A-Za-z0-9_]*)\b/g)) {
    const name = m[1];
    if (/(View|Workspace|Shell|Guard|Dialog|Alert|Provider|Switcher|Panel|Modal|Banner)$/.test(name)) {
      views.add(name);
    }
  }
  for (const m of src.matchAll(/export\s+(?:async\s+)?function\s+(use[A-Z][A-Za-z0-9_]*)\b/g)) {
    hooks.add(m[1]);
  }
  for (const m of src.matchAll(/export\s+(?:abstract\s+)?class\s+([A-Za-z_][A-Za-z0-9_]*)\b/g)) {
    classes.add(m[1]);
  }
  for (const m of src.matchAll(/export\s+(?:type|interface)\s+([A-Za-z_][A-Za-z0-9_]*Dto)\b/g)) {
    dtos.add(m[1]);
  }
  for (const m of src.matchAll(/export\s+(?:const|function)\s+([a-z][A-Za-z0-9_]*)\b/g)) {
    if (!m[1].startsWith("use")) helpers.add(m[1]);
  }

  const usesBaseApi = /\bextends\s+BaseApiService\b/.test(src);
  const usesBaseCrud = /\buseBaseCrud\b/.test(src);
  const usesOpenApiTypes = /generated\/api-types|@edujournal\/contracts/.test(src);

  return {
    filePath,
    relPath,
    isContracts,
    isCore,
    sliceName,
    moduleName,
    views: [...views].sort(),
    hooks: [...hooks].sort(),
    classes: [...classes].sort(),
    dtos: [...dtos].sort(),
    helperCount: helpers.size,
    usesBaseApi,
    usesBaseCrud,
    usesOpenApiTypes,
  };
}

// Prefer monorepo workspace packages (packages/*/src) over the legacy src/{core,features} layout;
// exclude unit tests and the core root re-export barrel to avoid duplicate diagram nodes.
function scanFrontend() {
  const isSource = (fullPath, name) =>
    /\.(ts|tsx)$/.test(name) &&
    !/\.test\.(ts|tsx)$/.test(name) &&
    !fullPath.replace(/\\/g, "/").endsWith("packages/core/src/index.ts");

  if (fs.existsSync(FRONTEND_PACKAGES_DIR)) {
    const pkgDirs = fs
      .readdirSync(FRONTEND_PACKAGES_DIR, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => path.join(FRONTEND_PACKAGES_DIR, d.name, "src"))
      .filter((srcDir) => fs.existsSync(srcDir));
    const files = pkgDirs.flatMap((dir) => walkFiles(dir, isSource));
    if (files.length > 0) return files.map(parseTsFile);
  }

  const coreDir = path.join(FRONTEND_SRC_DIR, "core");
  const featuresDir = path.join(FRONTEND_SRC_DIR, "features");
  if (!fs.existsSync(coreDir) && !fs.existsSync(featuresDir)) return null;
  const files = [...walkFiles(coreDir, isSource), ...walkFiles(featuresDir, isSource)];
  if (files.length === 0) return null;
  return files.map(parseTsFile);
}

function buildFrontendMermaid(tsFiles) {
  const lines = [
    "%% AUTO-GENERATED FROM 7-3-N-3-7/frontend (scripts/generate-code-diagrams.mjs)",
    "%% Do not edit manually — updated automatically by Docs-as-Code CI/CD.",
    "classDiagram",
    "  direction TB",
    "",
  ];

  const coreModules = tsFiles.filter((f) => f.isCore);
  const featureModules = tsFiles.filter((f) => !f.isCore && !f.isContracts);

  lines.push("  namespace FrontendCore {");
  for (const m of coreModules) {
    const id = sanitizeId(m.moduleName);
    lines.push(`    class ${id} {`);
    lines.push("      <<CorePackage>>");
    for (const c of m.classes.slice(0, 6)) lines.push(`      +class ${c}`);
    for (const v of m.views.slice(0, 6)) lines.push(`      +component ${v}`);
    for (const h of m.hooks.slice(0, 4)) lines.push(`      +hook ${h}()`);
    lines.push("    }");
  }
  lines.push("    class EduJournalContracts {");
  lines.push("      <<OpenAPI_SSOT_DeepReadonly>>");
  lines.push("      +@edujournal/contracts");
  lines.push("      +DeepReadonly~T~");
  lines.push("      +src/generated/api-types.ts");
  lines.push("    }");
  lines.push("  }");
  lines.push("");

  const relations = [];
  const sliceGroups = new Map();
  for (const m of featureModules) {
    if (!sliceGroups.has(m.sliceName)) sliceGroups.set(m.sliceName, []);
    sliceGroups.get(m.sliceName).push(m);
  }

  for (const [sliceName, mods] of sliceGroups) {
    if (mods.length === 0) continue;
    const ns = `Slice_${capitalize(sliceName)}`;
    lines.push(`  namespace ${ns} {`);
    for (const m of mods) {
      const id = sanitizeId(m.moduleName);
      lines.push(`    class ${id} {`);
      lines.push("      <<WorkspaceSlice>>");
      for (const v of m.views.slice(0, 6)) lines.push(`      +view ${v}`);
      for (const h of m.hooks.slice(0, 3)) lines.push(`      +hook ${h}()`);
      if (m.dtos.length > 0) lines.push(`      +dtos ${m.dtos.length} DeepReadonly DTOs`);
      lines.push("    }");

      if (m.usesBaseApi) relations.push(`  baseDomainCore <|-- ${id} : extends BaseApiService`);
      if (m.usesBaseCrud) relations.push(`  ${id} --> baseUiCore : useBaseCrud / UI`);
      if (m.usesOpenApiTypes) relations.push(`  ${id} ..> EduJournalContracts : imports DeepReadonly DTOs`);
    }
    lines.push("  }");
    lines.push("");
  }

  for (const rel of relations) lines.push(rel);
  lines.push("");
  return lines.join("\n");
}

function scanFeatures() {
  if (!fs.existsSync(SPECS_FEATURES_DIR)) return [];
  const files = walkFiles(SPECS_FEATURES_DIR, (_, name) => name.endsWith(".feature"));
  return files.map((filePath) => {
    const text = fs.readFileSync(filePath, "utf8");
    const relPath = path.relative(ROOT_DIR, filePath).replace(/\\/g, "/");
    const featMatch = text.match(/^\s*Feature:\s*(.+)$/m);
    const title = featMatch ? featMatch[1].trim() : path.basename(filePath);
    const scenarioMatches = text.match(/^\s*Scenario(?: Outline)?:/gm) || [];
    return { relPath, title, scenarios: scenarioMatches.length };
  });
}

function scanOpenApi() {
  if (!fs.existsSync(OPENAPI_PATH)) return null;
  const raw = fs.readFileSync(OPENAPI_PATH, "utf8");
  const json = JSON.parse(raw);
  const sha256 = crypto.createHash("sha256").update(raw).digest("hex");
  const pathsCount = Object.keys(json.paths || {}).length;
  const schemasCount = Object.keys(json.components?.schemas || {}).length;
  return {
    openapiVersion: json.openapi || "3.0.1",
    title: json.info?.title || "EduJournal API",
    version: json.info?.version || "1.0.0",
    pathsCount,
    schemasCount,
    sha256,
  };
}

function buildCodebaseMarkmap(backendFiles, frontendFiles, featureSpecs, openApi) {
  const lines = [
    "# EduJournal Live Codebase Map (Auto-genereret)",
    "",
  ];

  if (openApi) {
    const verLabel = /^v/i.test(openApi.version) ? openApi.version : `v${openApi.version}`;
    lines.push(`## OpenAPI ${openApi.openapiVersion} Kontrakt (SSOT)`);
    lines.push(`- Spec: \`${openApi.title}\` (${verLabel})`);
    lines.push(`- Endpoints: **${openApi.pathsCount}** REST paths`);
    lines.push(`- Schemas: **${openApi.schemasCount}** DTO-kontrakter`);
    lines.push(`- SHA-256: \`${openApi.sha256.slice(0, 16)}…\``);
    lines.push("");
  }

  if (backendFiles && backendFiles.length > 0) {
    const featureFiles = backendFiles.filter((f) => f.category === "feature");
    const configs = backendFiles.filter((f) => f.category === "config");
    const backendSlices = new Map();
    for (const f of featureFiles) {
      if (!backendSlices.has(f.sliceName)) backendSlices.set(f.sliceName, []);
      backendSlices.get(f.sliceName).push(f);
    }
    lines.push(`## Backend Java 17 (${backendSlices.size} Vertical Slices)`);
    for (const [sliceName, files] of backendSlices) {
      const allTypes = files.flatMap((f) => f.types);
      const sliceClass =
        allTypes.find((t) => t.role === "Slice")?.name || `${capitalize(sliceName)}Feature`;
      const routes = [...new Set(allTypes.flatMap((t) => t.routes))];
      const entities = [...new Set(allTypes.filter((t) => t.role === "Entity").map((t) => t.name))];
      const services = [...new Set(allTypes.filter((t) => t.role === "Service").map((t) => t.name))];
      const controllers = [...new Set(allTypes.filter((t) => t.role === "Controller").map((t) => t.name))];
      const dtoCount = allTypes.filter((t) => t.role === "DTO").length;
      lines.push(`### ${sliceClass}`);
      if (routes.length > 0) lines.push(`- REST: ${routes.map((r) => `\`${r}\``).join(", ")}`);
      if (controllers.length > 0) lines.push(`- Controllers: ${controllers.join(", ")}`);
      if (services.length > 0) lines.push(`- Services: ${services.join(", ")}`);
      if (entities.length > 0) lines.push(`- Entities: ${entities.join(", ")}`);
      lines.push(`- DTO Records: ${dtoCount}`);
    }
    if (configs.length > 0) {
      lines.push("### Tværgående Infrastruktur (`com.platform.config`)");
      for (const c of configs) {
        const names = c.types.filter((t) => t.kind !== "record").map((t) => t.name);
        if (names.length > 0) lines.push(`- \`${names.join(", ")}\``);
      }
    }
    lines.push("");
  }

  if (frontendFiles && frontendFiles.length > 0) {
    const featureMods = frontendFiles.filter((f) => !f.isCore && !f.isContracts);
    const frontendSlices = new Map();
    for (const m of featureMods) {
      if (!frontendSlices.has(m.sliceName)) frontendSlices.set(m.sliceName, []);
      frontendSlices.get(m.sliceName).push(m);
    }
    lines.push(`## Frontend TypeScript / React (${frontendSlices.size} Workspace Slices + ESLint Gate)`);
    for (const [sliceName, mods] of frontendSlices) {
      const title =
        mods.find((m) => m.moduleName.endsWith("Feature"))?.moduleName ||
        `${capitalize(sliceName)}Feature`;
      const views = [...new Set(mods.flatMap((m) => m.views))].sort();
      const hooks = [...new Set(mods.flatMap((m) => m.hooks))].sort();
      const dtos = [...new Set(mods.flatMap((m) => m.dtos))].sort();
      const usesOpenApiTypes = mods.some((m) => m.usesOpenApiTypes);
      lines.push(`### @edujournal/feature-${sliceName} (${title})`);
      if (mods.length > 1) lines.push(`- Moduler: ${mods.length} interne filer bag \`package.json\` \`"exports"\``);
      if (views.length > 0) lines.push(`- Views: ${views.slice(0, 5).map((v) => `\`${v}\``).join(", ")}`);
      if (hooks.length > 0) lines.push(`- Hooks: ${hooks.map((h) => `\`${h}()\``).join(", ")}`);
      lines.push(`- DeepReadonly DTOs: ${dtos.length} (${usesOpenApiTypes ? "SSOT via @edujournal/contracts" : "lokal"})`);
    }
    lines.push("");
  }

  if (featureSpecs.length > 0) {
    const totalScenarios = featureSpecs.reduce((acc, f) => acc + f.scenarios, 0);
    lines.push(`## Fælles BDD Specifikationer (${featureSpecs.length} filer, ${totalScenarios} scenarier)`);
    for (const f of featureSpecs) {
      lines.push(`- \`${path.basename(f.relPath)}\` — ${f.scenarios} scenarier`);
    }
    lines.push("");
  }

  return lines.join("\n");
}

function main() {
  fs.mkdirSync(GENERATED_DIR, { recursive: true });
  fs.mkdirSync(MINDMAPS_DIR, { recursive: true });

  const backendFiles = scanBackend();
  const frontendFiles = scanFrontend();
  const featureSpecs = scanFeatures();
  const openApi = scanOpenApi();

  if (backendFiles) {
    const mmdPath = path.join(GENERATED_DIR, "backend-code-class-diagram.mmd");
    const pumlPath = path.join(GENERATED_DIR, "backend-code-class-diagram.puml");
    fs.writeFileSync(mmdPath, buildBackendMermaid(backendFiles), "utf8");
    fs.writeFileSync(pumlPath, buildBackendPlantUml(backendFiles), "utf8");
    console.log(
      `[diagrams:generate] Scanned ${backendFiles.length} Java files -> ${path.relative(ROOT_DIR, mmdPath)} & ${path.relative(ROOT_DIR, pumlPath)}`
    );
  } else {
    console.log("[diagrams:generate] backend/src/main/java not found — preserving committed backend generated diagrams.");
  }

  if (frontendFiles) {
    const feMmdPath = path.join(GENERATED_DIR, "frontend-code-architecture.mmd");
    fs.writeFileSync(feMmdPath, buildFrontendMermaid(frontendFiles), "utf8");
    console.log(
      `[diagrams:generate] Scanned ${frontendFiles.length} TypeScript files -> ${path.relative(ROOT_DIR, feMmdPath)}`
    );
  } else {
    console.log("[diagrams:generate] frontend/src not found — preserving committed frontend generated diagrams.");
  }

  if (backendFiles || frontendFiles || featureSpecs.length > 0) {
    const mapPath = path.join(MINDMAPS_DIR, "generated-codebase-map.mm.md");
    fs.writeFileSync(mapPath, buildCodebaseMarkmap(backendFiles, frontendFiles, featureSpecs, openApi), "utf8");
    console.log(
      `[diagrams:generate] Generated live Markmap -> ${path.relative(ROOT_DIR, mapPath)}`
    );
  }
}

main();
