#!/usr/bin/env node
/**
 * Validates the built Docs-as-Code portal (docs/diagrams/diagram-oversigt.html):
 *   1. Static checks: zero Git conflict markers, valid JS syntax across all
 *      <script> blocks via vm.Script, valid DIAGRAMS JSON payload, required
<<<<<<< HEAD
 *      slugs across all 5 engines (MMD, PUML, MARKMAP, D2, ASCII) + AUTO codegen,
 *      and contextual relatedLinks on every diagram.
 *   2. Optional --browser smoke test: opens the built HTML in headless Chromium
 *      and verifies live rendering, Markmap interactivity, AsciiFlow viewer,
 *      related GitHub links dropdown, source drawer, and zero console/page errors.
=======
<<<<<<< HEAD
 *      slugs across all 5 engines (MMD, PUML, MARKMAP, D2, ASCII) + AUTO codegen,
 *      and contextual relatedLinks on every diagram.
 *   2. Optional --browser smoke test: opens the built HTML in headless Chromium
 *      and verifies live rendering, Markmap interactivity, AsciiFlow viewer,
 *      related GitHub links dropdown, source drawer, and zero console/page errors.
=======
 *      slugs across all 4 engines (MMD, PUML, MARKMAP, D2) + AUTO codegen.
 *   2. Optional --browser smoke test: opens the built HTML in headless Chromium
 *      and verifies live rendering, Markmap interactivity, source drawer, and
 *      zero console/page errors across all engines.
>>>>>>> 0a0f7376079b6f6b9b625a7bb6083e021f914a58
>>>>>>> bb6864d4ff5e02b6da93a421f67c16cd0ca107d7
 */

import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import vm from "node:vm";
import { DOCS_DIAGRAMS_DIR, launchBrowser } from "./render-diagrams-pdf.mjs";

const HTML_PATH = path.join(DOCS_DIAGRAMS_DIR, "diagram-oversigt.html");
const RUN_BROWSER_CHECK = process.argv.includes("--browser");

const REQUIRED_SLUGS = [
  "backend_class_diagram",
  "generic-sdlc-architecture",
  "autogen-backend-classes",
  "autogen-backend-classes-puml",
  "autogen-frontend-architecture",
  "c4-system-context",
<<<<<<< HEAD
  "zero-trust-deployment-supply-chain",
=======
<<<<<<< HEAD
  "zero-trust-deployment-supply-chain",
  "markmap-edujournal-architecture-map",
  "markmap-traceability-exam-map",
  "markmap-generated-codebase-map",
  "ascii-zero-trust-request-flow",
  "ascii-git-ghcr-release-flow",
=======
>>>>>>> bb6864d4ff5e02b6da93a421f67c16cd0ca107d7
  "markmap-edujournal-architecture-map",
  "markmap-traceability-exam-map",
  "markmap-generated-codebase-map",
<<<<<<< HEAD
  "ascii-zero-trust-request-flow",
  "ascii-git-ghcr-release-flow",
=======
>>>>>>> 0a0f7376079b6f6b9b625a7bb6083e021f914a58
>>>>>>> bb6864d4ff5e02b6da93a421f67c16cd0ca107d7
];

const BROWSER_SMOKE_SLUGS = [
  "backend_class_diagram",
  "generic-sdlc-architecture",
  "markmap-edujournal-architecture-map",
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> bb6864d4ff5e02b6da93a421f67c16cd0ca107d7
  "markmap-traceability-exam-map",
  "c4-system-context",
  "zero-trust-deployment-supply-chain",
  "ascii-zero-trust-request-flow",
<<<<<<< HEAD
=======
=======
  "c4-system-context",
>>>>>>> 0a0f7376079b6f6b9b625a7bb6083e021f914a58
>>>>>>> bb6864d4ff5e02b6da93a421f67c16cd0ca107d7
  "autogen-backend-classes",
];

function validateStaticHtml() {
  if (!fs.existsSync(HTML_PATH)) {
    throw new Error(`Missing built diagram viewer at ${HTML_PATH}`);
  }
  const html = fs.readFileSync(HTML_PATH, "utf8");

  if (/^(<<<<<<<|=======|>>>>>>>)/m.test(html)) {
    throw new Error("Git merge conflict markers found in docs/diagrams/diagram-oversigt.html");
  }

  const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)];
  if (scripts.length < 3) {
    throw new Error(`Expected at least 3 <script> blocks (d3, markmap-view, app), found ${scripts.length}`);
  }
  for (let i = 0; i < scripts.length; i++) {
    const code = scripts[i][1];
    new vm.Script(code, { filename: `diagram-oversigt.html#script-${i + 1}` });
  }

  const payloadMatch = html.match(/const DIAGRAMS = (\[[\s\S]*?\]);/);
  if (!payloadMatch) {
    throw new Error("Missing DIAGRAMS JSON payload in docs/diagrams/diagram-oversigt.html");
  }
  const diagrams = JSON.parse(payloadMatch[1]);
  if (!Array.isArray(diagrams) || diagrams.length < 40) {
    throw new Error(`Expected >= 40 diagrams in DIAGRAMS payload, found ${diagrams?.length ?? 0}`);
  }

  const slugSet = new Set();
<<<<<<< HEAD
  const byType = { MMD: 0, PUML: 0, MARKMAP: 0, D2: 0, ASCII: 0 };
=======
<<<<<<< HEAD
  const byType = { MMD: 0, PUML: 0, MARKMAP: 0, D2: 0, ASCII: 0 };
=======
  const byType = { MMD: 0, PUML: 0, MARKMAP: 0, D2: 0 };
>>>>>>> 0a0f7376079b6f6b9b625a7bb6083e021f914a58
>>>>>>> bb6864d4ff5e02b6da93a421f67c16cd0ca107d7
  let autoCount = 0;

  for (const d of diagrams) {
    if (!d.slug || slugSet.has(d.slug)) {
      throw new Error(`Missing or duplicate diagram slug: ${d.slug}`);
    }
    slugSet.add(d.slug);
    if (!d.sourceCode || !d.sourceCode.trim()) {
      throw new Error(`Diagram '${d.slug}' is missing raw sourceCode`);
    }
    if (!d.githubBlobUrl || !d.githubEditUrl) {
      throw new Error(`Diagram '${d.slug}' is missing GitHub source links`);
    }
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> bb6864d4ff5e02b6da93a421f67c16cd0ca107d7
    if (!Array.isArray(d.relatedLinks) || d.relatedLinks.length < 2) {
      throw new Error(`Diagram '${d.slug}' is missing contextual relatedLinks`);
    }
    for (const rl of d.relatedLinks) {
      if (!rl.label || !rl.url || !rl.url.startsWith("https://github.com/7-3-N-3-7/")) {
        throw new Error(`Diagram '${d.slug}' has invalid relatedLink: ${JSON.stringify(rl)}`);
      }
    }
<<<<<<< HEAD
=======
=======
>>>>>>> 0a0f7376079b6f6b9b625a7bb6083e021f914a58
>>>>>>> bb6864d4ff5e02b6da93a421f67c16cd0ca107d7
    if (d.type === "MARKMAP") {
      if (!d.markmapRoot || !d.markmapRoot.content) {
        throw new Error(`Markmap '${d.slug}' is missing valid markmapRoot`);
      }
      byType.MARKMAP += 1;
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> bb6864d4ff5e02b6da93a421f67c16cd0ca107d7
    } else if (d.type === "ASCII") {
      if (!Number.isFinite(d.lines) || d.lines < 5 || !Number.isFinite(d.cols) || d.cols < 20) {
        throw new Error(`AsciiFlow '${d.slug}' has invalid line/col metadata (${d.lines}x${d.cols})`);
      }
      byType.ASCII += 1;
<<<<<<< HEAD
=======
=======
>>>>>>> 0a0f7376079b6f6b9b625a7bb6083e021f914a58
>>>>>>> bb6864d4ff5e02b6da93a421f67c16cd0ca107d7
    } else {
      if (!d.rawSvg || !d.rawSvg.includes("<svg")) {
        throw new Error(`Diagram '${d.slug}' (${d.type}) is missing valid <svg> payload`);
      }
      if (byType[d.type] === undefined) {
        throw new Error(`Unexpected diagram type '${d.type}' on '${d.slug}'`);
      }
      byType[d.type] += 1;
    }
    if (d.autoGenerated) autoCount += 1;
  }

  for (const slug of REQUIRED_SLUGS) {
    if (!slugSet.has(slug)) {
      throw new Error(`Required diagram slug '${slug}' missing from built viewer`);
    }
  }

  console.log(
<<<<<<< HEAD
    `[validate] Static check PASS: ${diagrams.length} items (MMD=${byType.MMD}, PUML=${byType.PUML}, MARKMAP=${byType.MARKMAP}, D2=${byType.D2}, ASCII=${byType.ASCII}, AUTO=${autoCount}), ${scripts.length} scripts valid, 0 conflict markers.`
=======
<<<<<<< HEAD
    `[validate] Static check PASS: ${diagrams.length} items (MMD=${byType.MMD}, PUML=${byType.PUML}, MARKMAP=${byType.MARKMAP}, D2=${byType.D2}, ASCII=${byType.ASCII}, AUTO=${autoCount}), ${scripts.length} scripts valid, 0 conflict markers.`
=======
    `[validate] Static check PASS: ${diagrams.length} items (MMD=${byType.MMD}, PUML=${byType.PUML}, MARKMAP=${byType.MARKMAP}, D2=${byType.D2}, AUTO=${autoCount}), ${scripts.length} scripts valid, 0 conflict markers.`
>>>>>>> 0a0f7376079b6f6b9b625a7bb6083e021f914a58
>>>>>>> bb6864d4ff5e02b6da93a421f67c16cd0ca107d7
  );
  return diagrams;
}

async function validateInBrowser(diagrams) {
  const bySlug = new Map(diagrams.map((d) => [d.slug, d]));
  const browser = await launchBrowser();
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  const consoleErrors = [];
  const pageErrors = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  });
  page.on("pageerror", (err) => {
    pageErrors.push(String(err));
  });

  const baseUrl = pathToFileURL(HTML_PATH).href;

  try {
    for (const slug of BROWSER_SMOKE_SLUGS) {
      const expected = bySlug.get(slug);
      await page.goto(`${baseUrl}#${encodeURIComponent(slug)}`, { waitUntil: "domcontentloaded" });
      await page.waitForTimeout(350);

      const title = (await page.locator("#active-title").textContent())?.trim();
      if (title !== expected.title) {
        throw new Error(`Hash #${slug}: expected title '${expected.title}', got '${title}'`);
      }

      if (expected.type === "MARKMAP") {
        const box = await page.locator("#markmap-svg").boundingBox();
        if (!box || box.width < 100 || box.height < 100) {
          throw new Error(`Hash #${slug}: Markmap SVG has invalid bounding box ${JSON.stringify(box)}`);
        }
        const nodeCount = await page.locator("#markmap-svg .markmap-node").count();
        if (nodeCount < 3) {
          throw new Error(`Hash #${slug}: expected >= 3 rendered Markmap nodes, got ${nodeCount}`);
        }
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> bb6864d4ff5e02b6da93a421f67c16cd0ca107d7
      } else if (expected.type === "ASCII") {
        const box = await page.locator("#ascii-pre").boundingBox();
        if (!box || box.width < 200 || box.height < 150) {
          throw new Error(`Hash #${slug}: AsciiFlow pre has invalid bounding box ${JSON.stringify(box)}`);
        }
        const asciiText = await page.locator("#ascii-pre").textContent();
        if (!asciiText || asciiText.trim().length < 100) {
          throw new Error(`Hash #${slug}: AsciiFlow content is unexpectedly empty`);
        }
<<<<<<< HEAD
=======
=======
>>>>>>> 0a0f7376079b6f6b9b625a7bb6083e021f914a58
>>>>>>> bb6864d4ff5e02b6da93a421f67c16cd0ca107d7
      } else {
        const box = await page.locator("#canvas-viewport svg").first().boundingBox();
        if (!box || box.width < 100 || box.height < 100) {
          throw new Error(`Hash #${slug}: SVG has invalid bounding box ${JSON.stringify(box)}`);
        }
      }

<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> bb6864d4ff5e02b6da93a421f67c16cd0ca107d7
      // Verify contextual "Relateret på GitHub" dropdown opens, lists valid links, and closes on Escape
      await page.locator("#btn-related-links").click();
      const relatedCount = await page.locator("#related-links-menu a.dropdown-item").count();
      if (relatedCount < 2) {
        throw new Error(`Hash #${slug}: expected >= 2 related GitHub links in dropdown, got ${relatedCount}`);
      }
      const firstRelatedHref = await page.locator("#related-links-menu a.dropdown-item").first().getAttribute("href");
      if (!firstRelatedHref || !firstRelatedHref.startsWith("https://github.com/7-3-N-3-7/")) {
        throw new Error(`Hash #${slug}: invalid related GitHub href '${firstRelatedHref}'`);
      }
      await page.keyboard.press("Escape");
      const menuClosed = await page.locator("#related-links-menu").evaluate((el) => el.classList.contains("hidden"));
      if (!menuClosed) {
        throw new Error(`Hash #${slug}: related GitHub dropdown did not close on Escape`);
      }

<<<<<<< HEAD
=======
=======
>>>>>>> 0a0f7376079b6f6b9b625a7bb6083e021f914a58
>>>>>>> bb6864d4ff5e02b6da93a421f67c16cd0ca107d7
      // Verify source code drawer opens and shows non-empty source + GitHub edit link
      const drawerHiddenBefore = await page.locator("#source-drawer").evaluate((el) => el.classList.contains("hidden"));
      if (drawerHiddenBefore) {
        await page.locator("#btn-toggle-source").click();
      }
      const sourceText = await page.locator("#source-code-content").textContent();
      if (!sourceText || sourceText.trim().length < 20) {
        throw new Error(`Hash #${slug}: source drawer content is unexpectedly empty`);
      }
      const editHref = await page.locator("#link-github-edit").getAttribute("href");
      if (!editHref || !editHref.startsWith("https://github.com/7-3-N-3-7/api/edit/main/")) {
        throw new Error(`Hash #${slug}: invalid GitHub edit href '${editHref}'`);
      }
      await page.locator("#btn-close-source").click();

      console.log(`[validate] Browser smoke PASS: #${slug} (${expected.type})`);
    }
  } finally {
    await page.close();
    await context.close();
    await browser.close();
  }

  if (pageErrors.length > 0 || consoleErrors.length > 0) {
    throw new Error(
      `Browser runtime errors detected: pageErrors=${JSON.stringify(pageErrors)}, consoleErrors=${JSON.stringify(consoleErrors)}`
    );
  }
  console.log(`[validate] Browser smoke check PASS across all ${BROWSER_SMOKE_SLUGS.length} engines (0 console/page errors).`);
}

async function main() {
  const diagrams = validateStaticHtml();
  if (RUN_BROWSER_CHECK) {
    await validateInBrowser(diagrams);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
