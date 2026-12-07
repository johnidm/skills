---
name: iw2-test-responsive
description: >-
  Inspects a web project, discovers its pages/routes, and runs automated
  browser tests across mobile device profiles to find layout breakage, visual
  inconsistencies, horizontal overflow, broken components, and non-working
  navigation, menus, forms, or interactive elements. Reuses the project's
  existing browser-testing tool when present and otherwise falls back to
  Playwright via npx; captures screenshots of failing pages and generates a
  report with suggested fixes. It does not modify application code. Use when
  the user runs /iw2-test-responsive or /test-responsive, or asks to test,
  audit, or check mobile responsiveness, responsive layout, or how pages render
  on phones.
---

# Test Responsive

Audits how a web project renders on phones: it discovers the project's pages, loads each one at several mobile screen sizes, detects responsiveness and interaction problems, screenshots the failures, and reports them with concrete fixes. It reuses whatever browser-testing tool the project already has and never edits application code.

## Usage

```text
/iw2-test-responsive [url | path] [--crawl] [route ...]
# or
/test-responsive [url] [--crawl]
```

- `url | path` — optional.
  - a URL (e.g. `http://localhost:3000`) — test a server that is already running
  - a path — the project root to inspect (defaults to the current directory)
- `--crawl` — ignore file-based routes and instead crawl same-origin links from the base URL
- `route ...` — optional explicit routes to test (e.g. `/ /pricing /login`), overriding discovery

---

## Workflow

### Step 1 — Inspect the project

Run the discovery script from this skill directory:

```bash
bash scripts/discover-routes.sh [path]
```

It prints a structured block: the framework, candidate routes, any existing browser-testing tool, the dev/preview command, and a guessed base URL. Read it and report, in one or two lines, what was found (framework, number of routes, existing tool).

If discovery finds no routes and no framework, plan to use `--crawl` in Step 4.

---

### Step 2 — Resolve the base URL

Pick, in order:

1. A URL the user passed, or a dev server already reachable at the guessed base URL (check with a quick `curl -sI`).
2. Otherwise start the project's own dev/preview server using the command from Step 1 (e.g. `npm run dev`), in the background, and wait until it responds. Note the port it actually binds to.
3. If neither works, **ask** the user for a URL and stop until they answer.

Never build your own server or modify the project's config to make it serve.

---

### Step 3 — Choose the testing tool (reuse first)

- If the project already has **Playwright** configured (`playwright.config.*` or `@playwright/test` in `package.json`), run the audit through the project's install so versions match.
- If the project uses **Cypress or Puppeteer only**, do not add test files to the app — run this skill's Playwright runner against the live URL instead.
- If the project has **no** browser-testing tool, bootstrap Playwright on demand with `npx` (see the runner's header). Ask before installing anything heavier than an `npx` run.

---

### Step 4 — Run the mobile audit

Run the Playwright runner from this skill directory against the resolved base URL:

```bash
node scripts/run-mobile-tests.mjs --base-url <url> --out .iw2-responsive-report [--routes "/,/pricing,/login"] [--crawl]
```

- Pass the routes from Step 1 via `--routes` (comma-separated). Omit `--routes` and pass `--crawl` to crawl instead.
- The runner tests every route across the device matrix (see [references/checklist.md](references/checklist.md)), writes `results.json`, and saves a full-page screenshot for each (route, device) where an issue was found, under the `--out` directory.
- If the runner cannot resolve Playwright, follow the install hint it prints, then re-run. Do not install Playwright into the application's `package.json`.

---

### Step 5 — Triage the results

Read `results.json`. For each issue, use [references/checklist.md](references/checklist.md) to assign a severity and a suggested fix. Report only verified issues — each must have a screenshot, or a concrete selector and measurement from the results. Drop anything you cannot back with evidence.

---

### Step 6 — Report

Use this format. Rank findings most severe first, group by page when a page has several. Embed the captured screenshots with their relative paths so they render inline.

````markdown
## Mobile Responsiveness Report — <base url>
**Scope:** <n> pages × <m> devices
**Summary:** <pages passing / failing and the headline issues>
**Verdict:** ✅ PASS | ⚠️ PASS WITH ISSUES | ❌ FAIL

### Findings

#### 1. 🔴 Critical — Horizontal overflow on `/pricing` (iPhone SE, 375px)
**Problem:** `.cards-row` overflows the viewport by 48px, forcing sideways scroll.
![/pricing @ iPhone SE](.iw2-responsive-report/pricing__iphone-se.png)
**Fix:** allow the row to wrap and cap child width:
```css
.cards-row { flex-wrap: wrap; }
.cards-row > * { max-width: 100%; }
```

#### 2. 🟡 Medium — ...

### Pages tested
- `/` — ok
- `/pricing` — 1 issue
- `/login` — 2 issues

### Not tested
- <routes skipped and why — omit if none>
````

- Reference screenshots with the relative path under the output directory.
- If there are no issues, say so plainly and list what was tested. Do not invent findings.
- Suggest adding the output directory to `.gitignore`.

---

### Step 7 — Apply fixes (only when asked)

This skill reports by default. If the user asks you to fix the issues:

- Apply the narrowest CSS/markup change that resolves each finding, matching the project's conventions.
- Re-run Step 4 against the affected routes to confirm the issue is gone.
- Do **not** commit. Suggest the `iw2-commit` skill if the user wants to save the changes.

---

## Rules

- **Never modify application code or config.** Do not add test files, dependencies, or scripts to the app. Bootstrap tooling only in this skill's directory or via `npx`.
- **Reuse first.** Prefer the project's existing dev server and browser-testing tool over new tooling.
- **Read-only toward the repo by default.** No commits. Report output lives under the `--out` directory.
- **Verified findings only.** Every issue needs a screenshot or a concrete selector + measurement.
- **Ask before** installing anything beyond an `npx` run, or when the base URL cannot be resolved.
