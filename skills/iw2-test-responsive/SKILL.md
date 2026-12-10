---
name: iw2-test-responsive
description: >-
  Inspects a web project, discovers its pages/routes, and checks each one in a
  browser at mobile screen sizes to find layout breakage, horizontal overflow,
  broken images, small tap targets, and non-working menus or forms. Uses the
  available browser tool or the project's existing Playwright install,
  screenshots failing pages, and reports findings with suggested fixes. It
  does not modify application code. Use when the user runs
  /iw2-test-responsive or /test-responsive, or asks to test, audit, or check
  mobile responsiveness, responsive layout, or how pages render on phones.
---

# Test Responsive

Audits how a web project renders on phones: find its pages, load each one at several mobile widths, detect responsiveness and interaction problems, screenshot the failures, and report them with concrete fixes. Never edits application code.

## Usage

```text
/iw2-test-responsive [url | path] [route ...]
# or
/test-responsive [url] [route ...]
```

- `url | path` — optional. A URL tests a server that is already running; a path is the project root (defaults to the current directory).
- `route ...` — optional explicit routes (e.g. `/ /pricing /login`), overriding discovery.

---

## Workflow

### Step 1 — Find the pages

Read `package.json` to identify the framework, then list routes from its file conventions:

| Framework | Where routes live |
|---|---|
| Next.js (app) | `app/**/page.*` — drop `(group)` and `@slot` folders |
| Next.js (pages) | `pages/**/*` — skip `_app`, `_document`, `_error`, `api/` |
| SvelteKit | `src/routes/**/+page.svelte` — drop `(group)` folders |
| Nuxt / Vue | `pages/**/*.vue` |
| Astro | `src/pages/**/*.{astro,md,mdx}` |
| React Router | `<Route path="...">` / route objects in `src/` |

`index` files map to the folder's route. Routes with params (`[slug]`, `:id`, `*`) need a real value — pick one from the app's links or data, or list them under "Not tested". If no framework or routes are found, collect same-origin links from the home page instead (cap at ~20 pages).

Report in one line what was found (framework, number of routes).

### Step 2 — Get a running URL

1. Use a URL the user passed, or a dev server already responding on the framework's default port (`curl -sI`): Next/Nuxt/CRA `3000`, Vite/SvelteKit `5173`, Astro `4321`.
2. Otherwise start the project's own `dev`/`start`/`preview` script in the background and wait until it responds. Note the port it actually binds to.
3. If neither works, **ask** the user for a URL and stop.

Never modify the project's config to make it serve.

### Step 3 — Check each page on each device

Use the browser tool if available; otherwise a throwaway Playwright run (the project's install, or `npx playwright`), kept outside the repo. Test every route at:

| Device | Viewport |
|---|---|
| Galaxy S8 | 360 x 740 |
| iPhone SE | 375 x 667 |
| iPhone 14 Pro | 393 x 852 |
| Pixel 7 | 412 x 915 |
| iPad Mini | 768 x 1024 |

Emulate mobile with touch enabled. After each page loads, check:

- **Viewport meta** — `<meta name="viewport">` exists and sets `width=device-width`.
- **Horizontal overflow** — any visible element whose right edge passes the device width. Compare against the known device width, not `window.innerWidth`: mobile emulation can widen the layout viewport to fit overflowing content and hide the problem. Skip hidden elements (`display:none`, `visibility:hidden`, `opacity:0`) and elements whose overflow is contained by an ancestor with `overflow-x` set to `auto`, `scroll`, `hidden` or `clip` — those don't make the page scroll sideways.
  ```js
  const W = 375; // device width under test
  const visible = (el) => { const s = getComputedStyle(el); return s.display !== "none" && s.visibility !== "hidden" && s.opacity !== "0"; };
  const contained = (el) => { for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) { if (["auto", "scroll", "hidden", "clip"].includes(getComputedStyle(p).overflowX)) return true; } return false; };
  [...document.body.querySelectorAll("*")]
    .map((el) => [el, el.getBoundingClientRect()])
    .filter(([el, r]) => r.width && (r.right > W + 1 || r.left < -1) && visible(el) && !contained(el))
    .map(([el, r]) => ({ el: el.tagName + (el.id ? "#" + el.id : "") + (typeof el.className === "string" && el.className ? "." + el.className.trim().split(/\s+/).slice(0, 2).join(".") : ""), overPx: Math.round(Math.max(r.right - W, -r.left)) }))
    .sort((a, b) => b.overPx - a.overPx).slice(0, 5);
  ```
- **Clipped content** — elements with `scrollWidth > clientWidth` and `overflow-x: visible`.
- **Broken images** — `img.complete && img.naturalWidth === 0`.
- **Tap targets** — links/buttons/inputs smaller than 44 x 44 px.
- **Mobile menu** — click the hamburger/menu toggle if present; it must reveal navigation without adding overflow.
- **Forms** — fields must be visible and non-zero-sized.
- **Errors** — console errors and failed (>= 400) requests on load. Some are expected on a dev server; note them rather than calling them app bugs.

Take a full-page screenshot of every (page, device) with an issue, saved under `.iw2-responsive-report/` as `<route-slug>__<device-slug>.png` (flat, no subfolders). Route slug: `/` becomes `home`; otherwise drop the leading `/` and replace every run of non-alphanumeric characters with `-` (`/blog/post-1` → `blog-post-1`). Device slug: lowercase, spaces to `-` (`iPhone SE` → `iphone-se`). Use the same name in the report's image links.

### Step 4 — Triage

Assign severity and keep only findings backed by a screenshot or a concrete selector + measurement.

| Severity | Meaning |
|---|---|
| 🔴 Critical | Page fails to load, no viewport meta, or the core task is blocked on mobile. |
| 🟠 High | Horizontal overflow, overflow after opening the menu, unreachable form. |
| 🟡 Medium | Broken images, clipped content, console errors / failed requests, menu toggle does nothing, some form fields hidden. |
| 🔵 Low | Tap targets under 44 x 44 px. |

Typical fixes: `max-width: 100%` on fixed-width offenders and media; `flex-wrap: wrap` on rows; `overflow-wrap: anywhere` for long strings; `width: 100%` instead of `100vw`; `overflow-x: auto` wrappers for tables; `min-height: 44px` on controls; `<meta name="viewport" content="width=device-width, initial-scale=1">`. Don't suggest `html { overflow-x: hidden }` as a fix — it hides content instead of fixing the offender.

### Step 5 — Report

Rank findings most severe first; group by page when a page has several. Embed screenshots by relative path.

````markdown
## Mobile Responsiveness Report — <base url>
**Scope:** <n> pages × <m> devices
**Summary:** <pages passing / failing and the headline issues>
**Verdict:** ✅ PASS | ⚠️ PASS WITH ISSUES | ❌ FAIL

### Findings

#### 1. 🟠 High — Horizontal overflow on `/pricing` (iPhone SE, 375px)
**Problem:** `.cards-row` overflows the viewport by 48px, forcing sideways scroll.
![/pricing @ iPhone SE](.iw2-responsive-report/pricing__iphone-se.png)
**Fix:**
```css
.cards-row { flex-wrap: wrap; }
.cards-row > * { max-width: 100%; }
```

### Pages tested
- `/` — ok
- `/pricing` — 1 issue

### Not tested
- <routes skipped and why — omit if none>
````

If there are no issues, say so plainly and list what was tested. Suggest adding `.iw2-responsive-report/` to `.gitignore`.

### Step 6 — Apply fixes (only when asked)

Apply the narrowest CSS/markup change per finding, matching the project's conventions, then re-check the affected routes. Do **not** commit; suggest `iw2-commit` if the user wants to save.

---

## Rules

- **Never modify application code or config** unless the user asks for fixes (Step 6). No test files, dependencies, or scripts added to the app.
- **Reuse first.** Prefer the project's dev server and existing Playwright over new tooling; ask before installing anything beyond an `npx` run.
- **Verified findings only.** Every issue needs a screenshot or a concrete selector + measurement. Do not invent findings.
