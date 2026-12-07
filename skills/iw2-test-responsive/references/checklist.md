# Mobile Responsiveness Checklist

Reference for interpreting `results.json` from `scripts/run-mobile-tests.mjs`. Each `issue.type` maps to a severity and a suggested fix below. Use this to triage findings and write the report in `SKILL.md`.

## Device matrix

The runner tests every route at these viewports (Chromium with touch + mobile emulation):

| Device | Width x Height | Notes |
|---|---|---|
| iPhone SE | 375 x 667 | Smallest common phone — most overflow shows here first |
| iPhone 14 Pro | 393 x 852 | Tall notch-era phone |
| Pixel 7 | 412 x 915 | Common Android width |
| Galaxy S8 | 360 x 740 | Narrowest common phone |
| iPad Mini | 768 x 1024 | Small-tablet / breakpoint edge |

If an issue appears only on the 360-375px devices, the layout's smallest breakpoint is the culprit.

## Severity rubric

| Severity | Meaning |
|---|---|
| Critical | Page unusable on mobile: fails to load, no viewport meta, or a form/menu that blocks the core task. |
| High | Clear breakage users hit: horizontal overflow (sideways scroll), overflow introduced by an interaction, unreachable form. |
| Medium | Degraded but usable: broken images, clipped content, console errors, failed requests, some fields hidden. |
| Low | Polish: tap targets below 44x44, a non-functional secondary toggle. |

## Issue catalog and fixes

### `missing-viewport-meta` (critical)
No `<meta name="viewport">`, so mobile browsers render at desktop width and zoom out.
```html
<meta name="viewport" content="width=device-width, initial-scale=1" />
```

### `bad-viewport-meta` (high)
Viewport meta present but missing `width=device-width` (or locks zoom). Set it as above; avoid `maximum-scale=1`/`user-scalable=no` for accessibility.

### `horizontal-overflow` (high)
`details.offenders` lists selectors and how many px each exceeds the viewport. Common causes and fixes:
```css
/* Element with a fixed width wider than small screens */
.offender { max-width: 100%; width: auto; }

/* Media that ignores its container */
img, video, canvas, svg { max-width: 100%; height: auto; }

/* A row of items that will not wrap */
.row { flex-wrap: wrap; }

/* Long unbreakable strings (URLs, tokens) */
.text { overflow-wrap: anywhere; word-break: break-word; }

/* Negative margins / 100vw inside padded containers */
.full-bleed { width: 100%; } /* avoid 100vw which ignores the scrollbar */
```
As a last-resort diagnostic (not a fix), `html { overflow-x: hidden }` hides the symptom but leaves content cut off — prefer fixing the offender.

### `content-clipped` (medium)
An element's content is wider than its box with `overflow-x: visible`. Either let it wrap, or make it an intentional scroller:
```css
.table-wrap { overflow-x: auto; -webkit-overflow-scrolling: touch; }
```

### `broken-images` (medium)
`details.sources` lists images with `naturalWidth === 0`. Fix the `src`/`srcset` paths, ensure assets are deployed, and add `width`/`height` or `aspect-ratio` to reserve space.

### `console-errors` / `failed-requests` (medium)
JS errors or responses >= 400 captured on load. Often a missing asset or an API call failing on the test origin. Check `details.samples`; some may be expected on a dev server (note them rather than reporting as app bugs).

### `small-tap-targets` (low)
Interactive elements under 44x44px (`details.samples`). Enlarge the hit area:
```css
.btn { min-height: 44px; min-width: 44px; padding: 12px 16px; }
```

### `menu-toggle-no-effect` (medium)
A hamburger/menu toggle was found but clicking it revealed no navigation. Verify the toggle's handler, the target panel's visibility class, and that it is not hidden behind a desktop-only media query.

### `overflow-after-menu` (high)
Opening the mobile menu pushed content past the viewport. The menu/drawer likely has a fixed or overly wide width:
```css
.drawer { width: min(100%, 320px); max-width: 100%; box-sizing: border-box; }
```

### `form-fields-unreachable` (high) / `form-fields-partially-hidden` (medium)
Form fields are hidden or zero-sized at mobile width — usually a desktop-only layout, an off-canvas container, or `display:none` under a breakpoint. Ensure the form reflows to a single column:
```css
.form { display: flex; flex-direction: column; gap: 12px; }
.form input, .form select, .form textarea { width: 100%; box-sizing: border-box; }
```

### `page-load-failed` (critical)
Navigation threw or timed out. Confirm the route exists, the dev server is up, and the route is not dynamic (needs a real param value — see the discovery script's `dynamic-routes` section).

## General mobile fixes worth suggesting

- Use `min-height: 100dvh` instead of `100vh` to avoid content hidden behind mobile browser chrome.
- Reserve a `box-sizing: border-box` base so padding does not add to width overflow.
- Prefer fluid units (`%`, `rem`, `clamp()`, `minmax()`) over fixed `px` widths on containers.
- Verify the smallest breakpoint (<= 375px) explicitly; many designs only test at 390px+.
