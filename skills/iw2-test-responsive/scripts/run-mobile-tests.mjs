#!/usr/bin/env node
// run-mobile-tests.mjs
// Loads each route at several mobile screen sizes with Playwright, checks for
// responsiveness and interaction problems, screenshots failing pages, and
// writes results.json. It does NOT modify the application.
//
// Usage:
//   node run-mobile-tests.mjs --base-url http://localhost:3000 \
//     [--routes "/,/pricing,/login"] [--crawl] [--out .iw2-responsive-report] \
//     [--max-pages 20]
//
// Playwright resolution (reuse first):
//   1. The project's install (node_modules in the current working directory).
//   2. An install local to this skill directory.
// If neither is found, install Playwright into THIS SKILL's directory only
// (never into the app). Run, from the skill directory printed in the error:
//   npm i --no-save playwright && npx playwright install chromium

import { createRequire } from "node:module";
import { pathToFileURL, fileURLToPath } from "node:url";
import { dirname, resolve, join } from "node:path";
import { mkdirSync, writeFileSync } from "node:fs";

const require = createRequire(import.meta.url);
const __dirname = dirname(fileURLToPath(import.meta.url));
const SKILL_DIR = dirname(__dirname);

// ── Device matrix ─────────────────────────────────────────────────────────────
const DEVICES = [
  { name: "iPhone SE", slug: "iphone-se", viewport: { width: 375, height: 667 }, dsf: 2, mobile: true,
    ua: "Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.0 Mobile/15E148 Safari/604.1" },
  { name: "iPhone 14 Pro", slug: "iphone-14-pro", viewport: { width: 393, height: 852 }, dsf: 3, mobile: true,
    ua: "Mozilla/5.0 (iPhone; CPU iPhone OS 16_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.6 Mobile/15E148 Safari/604.1" },
  { name: "Pixel 7", slug: "pixel-7", viewport: { width: 412, height: 915 }, dsf: 2.625, mobile: true,
    ua: "Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114.0.0.0 Mobile Safari/537.36" },
  { name: "Galaxy S8", slug: "galaxy-s8", viewport: { width: 360, height: 740 }, dsf: 3, mobile: true,
    ua: "Mozilla/5.0 (Linux; Android 8.0.0; SM-G950U) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114.0.0.0 Mobile Safari/537.36" },
  { name: "iPad Mini", slug: "ipad-mini", viewport: { width: 768, height: 1024 }, dsf: 2, mobile: true,
    ua: "Mozilla/5.0 (iPad; CPU OS 16_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.0 Mobile/15E148 Safari/604.1" },
];

const SEVERITY = { critical: "critical", high: "high", medium: "medium", low: "low" };

// ── Args ──────────────────────────────────────────────────────────────────────
function parseArgs(argv) {
  const args = { out: ".iw2-responsive-report", maxPages: 20, crawl: false, routes: null, baseUrl: null };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--base-url") args.baseUrl = argv[++i];
    else if (a === "--routes") args.routes = argv[++i];
    else if (a === "--out") args.out = argv[++i];
    else if (a === "--max-pages") args.maxPages = parseInt(argv[++i], 10) || 20;
    else if (a === "--crawl") args.crawl = true;
  }
  return args;
}

// ── Playwright resolution ──────────────────────────────────────────────────────
async function loadPlaywright() {
  const names = ["playwright", "@playwright/test"];
  const paths = [process.cwd(), SKILL_DIR, __dirname];
  for (const name of names) {
    for (const base of paths) {
      try {
        const resolved = require.resolve(name, { paths: [base] });
        return await import(pathToFileURL(resolved).href);
      } catch { /* try next */ }
    }
  }
  for (const name of names) {
    try { return await import(name); } catch { /* try next */ }
  }
  return null;
}

// ── In-page checks (runs in the browser) ───────────────────────────────────────
// Returns a serializable object describing responsiveness problems.
function inPageChecks() {
  const problems = [];
  const vw = window.innerWidth;

  const cssPath = (el) => {
    if (!el || el.nodeType !== 1) return "";
    if (el.id) return `#${el.id}`;
    let sel = el.tagName.toLowerCase();
    const cls = (el.className && typeof el.className === "string")
      ? el.className.trim().split(/\s+/).filter(Boolean).slice(0, 2).join(".")
      : "";
    if (cls) sel += "." + cls;
    const parent = el.parentElement;
    if (parent) {
      const sameTag = [...parent.children].filter((c) => c.tagName === el.tagName);
      if (sameTag.length > 1) sel += `:nth-of-type(${sameTag.indexOf(el) + 1})`;
    }
    return sel;
  };

  const isVisible = (el) => {
    const s = getComputedStyle(el);
    if (s.display === "none" || s.visibility === "hidden" || parseFloat(s.opacity) === 0) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };

  // 1. Viewport meta
  const metaViewport = document.querySelector('meta[name="viewport"]');
  if (!metaViewport) {
    problems.push({ type: "missing-viewport-meta", severity: "critical",
      message: "No <meta name=\"viewport\"> tag; the page will not scale to mobile widths." });
  } else if (!/width\s*=\s*device-width/i.test(metaViewport.getAttribute("content") || "")) {
    problems.push({ type: "bad-viewport-meta", severity: "high",
      message: `viewport meta does not set width=device-width: "${metaViewport.getAttribute("content")}"` });
  }

  // 2. Horizontal overflow
  const docOverflow = document.documentElement.scrollWidth - vw;
  if (docOverflow > 1) {
    const offenders = [];
    const all = document.body ? document.body.querySelectorAll("*") : [];
    for (const el of all) {
      if (!isVisible(el)) continue;
      const r = el.getBoundingClientRect();
      const over = Math.round(r.right - vw);
      if (r.right - vw > 1 || r.left < -1) {
        offenders.push({ selector: cssPath(el), overflowPx: Math.max(over, Math.round(-r.left)) });
      }
    }
    offenders.sort((a, b) => b.overflowPx - a.overflowPx);
    problems.push({ type: "horizontal-overflow", severity: "high",
      message: `Page is ${Math.round(docOverflow)}px wider than the ${vw}px viewport, causing sideways scroll.`,
      details: { overflowPx: Math.round(docOverflow), offenders: offenders.slice(0, 5) } });
  }

  // 3. Broken images
  const broken = [...document.images]
    .filter((img) => img.complete && img.naturalWidth === 0)
    .map((img) => img.currentSrc || img.src)
    .slice(0, 10);
  if (broken.length) {
    problems.push({ type: "broken-images", severity: "medium",
      message: `${broken.length} image(s) failed to load.`, details: { sources: broken } });
  }

  // 4. Tap targets smaller than 44x44
  const interactive = [...document.querySelectorAll(
    'a[href], button, input[type="button"], input[type="submit"], [role="button"], select, summary'
  )];
  const tiny = [];
  for (const el of interactive) {
    if (!isVisible(el)) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 44 || r.height < 44) {
      tiny.push({ selector: cssPath(el), width: Math.round(r.width), height: Math.round(r.height) });
    }
  }
  if (tiny.length) {
    problems.push({ type: "small-tap-targets", severity: "low",
      message: `${tiny.length} interactive element(s) are smaller than the 44x44px recommended tap target.`,
      details: { samples: tiny.slice(0, 8) } });
  }

  // 5. Text requiring horizontal scroll inside a container (common card/table overflow)
  const scrollers = [];
  for (const el of (document.body ? document.body.querySelectorAll("*") : [])) {
    if (el.scrollWidth - el.clientWidth > 8 && isVisible(el)) {
      const s = getComputedStyle(el);
      if (s.overflowX === "visible") scrollers.push({ selector: cssPath(el), extraPx: Math.round(el.scrollWidth - el.clientWidth) });
    }
  }
  if (scrollers.length) {
    scrollers.sort((a, b) => b.extraPx - a.extraPx);
    problems.push({ type: "content-clipped", severity: "medium",
      message: `${scrollers.length} element(s) have content wider than their box with visible overflow.`,
      details: { samples: scrollers.slice(0, 5) } });
  }

  return { problems, hasBody: !!document.body };
}

// ── Interaction checks (drive the page from Node) ───────────────────────────────
async function interactionChecks(page) {
  const issues = [];

  // Mobile menu toggle: find a plausible hamburger/menu button.
  try {
    const toggle = await page.$(
      'button[aria-label*="menu" i], button[aria-label*="nav" i], [class*="hamburger" i], [class*="menu-toggle" i], button[aria-expanded], [data-testid*="menu" i]'
    );
    if (toggle && await toggle.isVisible()) {
      const navBefore = await page.evaluate(() =>
        [...document.querySelectorAll("nav, [role=navigation], [class*=menu i], [class*=drawer i]")]
          .filter((n) => n.getClientRects().length).length);
      await toggle.click({ timeout: 3000 });
      await page.waitForTimeout(400);
      const navAfter = await page.evaluate(() =>
        [...document.querySelectorAll("nav, [role=navigation], [class*=menu i], [class*=drawer i]")]
          .filter((n) => n.getClientRects().length).length);
      // After opening the menu, re-check horizontal overflow.
      const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      if (navAfter <= navBefore) {
        issues.push({ type: "menu-toggle-no-effect", severity: "medium",
          message: "A menu/hamburger toggle was found but clicking it did not reveal any navigation." });
      }
      if (over > 1) {
        issues.push({ type: "overflow-after-menu", severity: "high",
          message: `Opening the mobile menu introduced ${Math.round(over)}px of horizontal overflow.` });
      }
    }
  } catch (e) {
    issues.push({ type: "menu-interaction-error", severity: "low",
      message: `Menu toggle click failed: ${String(e.message || e).slice(0, 120)}` });
  }

  // Form inputs: ensure the first form's inputs are visible and reachable.
  try {
    const form = await page.$("form");
    if (form) {
      const fields = await form.$$('input:not([type="hidden"]), textarea, select');
      let unreachable = 0;
      for (const f of fields.slice(0, 10)) {
        const vis = await f.isVisible().catch(() => false);
        if (!vis) { unreachable++; continue; }
        const box = await f.boundingBox().catch(() => null);
        if (!box || box.width < 2 || box.height < 2) unreachable++;
      }
      if (fields.length && unreachable === fields.length) {
        issues.push({ type: "form-fields-unreachable", severity: "high",
          message: "A form was found but none of its fields are visible/interactable at this width." });
      } else if (unreachable > 0) {
        issues.push({ type: "form-fields-partially-hidden", severity: "medium",
          message: `${unreachable} form field(s) are hidden or zero-sized at this width.` });
      }
    }
  } catch { /* ignore form probing errors */ }

  return issues;
}

// ── Crawl same-origin links ─────────────────────────────────────────────────────
async function crawlRoutes(browser, baseUrl, maxPages) {
  const origin = new URL(baseUrl).origin;
  const seen = new Set(["/"]);
  const context = await browser.newContext();
  const page = await context.newPage();
  try {
    await page.goto(baseUrl, { waitUntil: "domcontentloaded", timeout: 30000 });
    const hrefs = await page.$$eval("a[href]", (as) => as.map((a) => a.href));
    for (const h of hrefs) {
      try {
        const u = new URL(h);
        if (u.origin === origin) {
          const p = u.pathname.replace(/\/+$/, "") || "/";
          if (!p.match(/\.(pdf|zip|png|jpe?g|svg|gif|webp|mp4|css|js|json|xml)$/i)) seen.add(p);
        }
      } catch { /* skip bad hrefs */ }
      if (seen.size >= maxPages) break;
    }
  } catch { /* fall back to just "/" */ }
  await context.close();
  return [...seen].slice(0, maxPages);
}

// ── Slug helper for file names ──────────────────────────────────────────────────
const routeSlug = (r) => (r === "/" ? "home" : r.replace(/^\//, "").replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "") || "home");

// ── Main ────────────────────────────────────────────────────────────────────────
async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!args.baseUrl) {
    console.error("ERROR: --base-url is required (e.g. --base-url http://localhost:3000)");
    process.exit(2);
  }
  const baseUrl = args.baseUrl.replace(/\/+$/, "");

  const pw = await loadPlaywright();
  if (!pw || !pw.chromium) {
    console.error(
      "ERROR: Playwright is not available.\n" +
      "Reuse the project's install, or install it into THIS SKILL only (not the app):\n" +
      `  cd "${SKILL_DIR}" && npm i --no-save playwright && npx playwright install chromium\n` +
      "Then re-run this command."
    );
    process.exit(3);
  }
  const { chromium } = pw;

  const outDir = resolve(process.cwd(), args.out);
  mkdirSync(outDir, { recursive: true });

  const browser = await chromium.launch();

  // Resolve the route list.
  let routes;
  if (args.crawl || !args.routes) {
    routes = await crawlRoutes(browser, baseUrl, args.maxPages);
    if (!args.crawl && args.routes) routes = args.routes.split(",").map((s) => s.trim()).filter(Boolean);
  } else {
    routes = args.routes.split(",").map((s) => s.trim()).filter(Boolean);
  }
  if (!routes.length) routes = ["/"];

  const report = {
    baseUrl, generatedAt: new Date().toISOString(),
    devices: DEVICES.map((d) => d.name),
    pages: [],
    summary: { pagesTested: 0, pagesWithIssues: 0, totalIssues: 0, bySeverity: { critical: 0, high: 0, medium: 0, low: 0 } },
  };

  for (const route of routes) {
    const url = route.startsWith("http") ? route : baseUrl + (route.startsWith("/") ? route : "/" + route);
    const pageEntry = { route, url, results: [] };

    for (const device of DEVICES) {
      const context = await browser.newContext({
        viewport: device.viewport,
        deviceScaleFactor: device.dsf,
        isMobile: device.mobile,
        hasTouch: device.mobile,
        userAgent: device.ua,
      });
      const page = await context.newPage();
      const consoleErrors = [];
      const failedRequests = [];
      page.on("console", (m) => { if (m.type() === "error") consoleErrors.push(m.text().slice(0, 200)); });
      page.on("requestfailed", (r) => failedRequests.push(`${r.method()} ${r.url()}`.slice(0, 200)));
      page.on("response", (r) => { if (r.status() >= 400) failedRequests.push(`${r.status()} ${r.url()}`.slice(0, 200)); });

      const issues = [];
      let loadOk = true;
      try {
        await page.goto(url, { waitUntil: "domcontentloaded", timeout: 30000 });
        await page.waitForLoadState("load", { timeout: 10000 }).catch(() => {});
        await page.waitForTimeout(600);
      } catch (e) {
        loadOk = false;
        issues.push({ type: "page-load-failed", severity: "critical",
          message: `Page failed to load: ${String(e.message || e).slice(0, 160)}` });
      }

      if (loadOk) {
        const checks = await page.evaluate(inPageChecks).catch(() => ({ problems: [] }));
        issues.push(...checks.problems);
        issues.push(...(await interactionChecks(page)));
        if (consoleErrors.length) {
          issues.push({ type: "console-errors", severity: "medium",
            message: `${consoleErrors.length} console error(s) on load.`, details: { samples: consoleErrors.slice(0, 5) } });
        }
        if (failedRequests.length) {
          issues.push({ type: "failed-requests", severity: "medium",
            message: `${failedRequests.length} request(s) failed or returned >=400.`, details: { samples: failedRequests.slice(0, 5) } });
        }
      }

      let screenshot = null;
      if (issues.length) {
        screenshot = `${routeSlug(route)}__${device.slug}.png`;
        await page.screenshot({ path: join(outDir, screenshot), fullPage: true }).catch(() => { screenshot = null; });
      }

      for (const is of issues) report.summary.bySeverity[is.severity] = (report.summary.bySeverity[is.severity] || 0) + 1;
      report.summary.totalIssues += issues.length;

      pageEntry.results.push({
        device: device.name,
        viewport: `${device.viewport.width}x${device.viewport.height}`,
        ok: issues.length === 0,
        issues,
        screenshot,
      });

      await context.close();
    }

    report.summary.pagesTested++;
    if (pageEntry.results.some((r) => !r.ok)) report.summary.pagesWithIssues++;
    report.pages.push(pageEntry);
    process.stderr.write(`tested ${route} (${pageEntry.results.filter((r) => !r.ok).length}/${DEVICES.length} devices with issues)\n`);
  }

  await browser.close();

  const resultsPath = join(outDir, "results.json");
  writeFileSync(resultsPath, JSON.stringify(report, null, 2));
  console.log(JSON.stringify({
    resultsPath,
    outDir,
    summary: report.summary,
  }, null, 2));
}

main().catch((e) => { console.error(e); process.exit(1); });
