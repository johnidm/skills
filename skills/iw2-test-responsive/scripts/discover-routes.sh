#!/usr/bin/env bash
# discover-routes.sh
# Inspects a web project and prints what the responsive audit needs:
# framework, candidate routes, existing browser-testing tool, the dev/preview
# command, and a guessed base URL. Read-only — never modifies the project.
#
# Usage:
#   discover-routes.sh [path]   # defaults to the current directory

set -euo pipefail

ROOT="${1:-.}"
cd "$ROOT"

PKG="package.json"
have_pkg=false
[[ -f "$PKG" ]] && have_pkg=true

# ── Helpers ───────────────────────────────────────────────────────────────────
# Locate an app/pages/routes dir at the repo root or under src/.
find_dir() {
  for d in "$1" "src/$1"; do
    [[ -d "$d" ]] && { echo "$d"; return 0; }
  done
  return 1
}

# Keep only concrete (non-dynamic) route segments; print to the right bucket.
# Reads route strings on stdin.
split_routes() {
  local static_out="$1" dynamic_out="$2" r
  while IFS= read -r r; do
    [[ -z "$r" ]] && continue
    if [[ "$r" == *"["* || "$r" == *":"* || "$r" == *"*"* ]]; then
      echo "$r" >>"$dynamic_out"
    else
      echo "$r" >>"$static_out"
    fi
  done
}

STATIC="$(mktemp)"
DYNAMIC="$(mktemp)"
trap 'rm -f "$STATIC" "$DYNAMIC"' EXIT

FRAMEWORK="unknown"
PORT=""

# ── Framework + route detection ───────────────────────────────────────────────
dep_has() { $have_pkg && grep -q "\"$1\"" "$PKG" 2>/dev/null; }

# Next.js (app router)
if app_dir="$(find_dir app)" && { dep_has "next" || [[ -f next.config.js || -f next.config.mjs || -f next.config.ts ]]; } \
   && find "$app_dir" -name 'page.*' -type f 2>/dev/null | grep -q .; then
  FRAMEWORK="nextjs-app"; PORT=3000
  find "$app_dir" -type f -name 'page.*' \
    \( -name '*.js' -o -name '*.jsx' -o -name '*.ts' -o -name '*.tsx' \) 2>/dev/null \
  | while IFS= read -r f; do
      rel="${f#"$app_dir"/}"; rel="${rel%/page.*}"
      [[ "$rel" == page.* ]] && rel=""
      out="/"
      IFS='/' read -ra parts <<<"$rel"
      for p in ${parts[@]+"${parts[@]}"}; do
        [[ -z "$p" ]] && continue
        [[ "$p" == '('*')' ]] && continue   # route group
        [[ "$p" == '@'* ]] && continue       # parallel route slot
        out="${out%/}/$p"
      done
      echo "$out"
    done | sort -u | split_routes "$STATIC" "$DYNAMIC"

# Next.js (pages router)
elif pages_dir="$(find_dir pages)" && { dep_has "next" || [[ -f next.config.js || -f next.config.mjs ]]; }; then
  FRAMEWORK="nextjs-pages"; PORT=3000
  find "$pages_dir" -type f \( -name '*.js' -o -name '*.jsx' -o -name '*.ts' -o -name '*.tsx' \) 2>/dev/null \
  | grep -vE '/(_app|_document|_error)\.' | grep -vE "(^|/)${pages_dir}/api/" \
  | while IFS= read -r f; do
      rel="${f#"$pages_dir"/}"; rel="${rel%.*}"; rel="${rel%/index}"
      [[ "$rel" == "index" ]] && rel=""
      echo "/${rel}"
    done | sed 's|//|/|g' | sort -u | split_routes "$STATIC" "$DYNAMIC"

# SvelteKit
elif [[ -d src/routes ]] && dep_has "@sveltejs/kit"; then
  FRAMEWORK="sveltekit"; PORT=5173
  find src/routes -type f -name '+page.svelte' 2>/dev/null \
  | while IFS= read -r f; do
      rel="${f#src/routes/}"; rel="${rel%/+page.svelte}"
      out="/"
      IFS='/' read -ra parts <<<"$rel"
      for p in ${parts[@]+"${parts[@]}"}; do
        [[ -z "$p" || "$p" == '('*')' ]] && continue   # layout group
        out="${out%/}/$p"
      done
      echo "$out"
    done | sort -u | split_routes "$STATIC" "$DYNAMIC"

# Nuxt / Vue (file-based pages)
elif pages_dir="$(find_dir pages)" && { dep_has "nuxt" || dep_has "vue-router" || dep_has "vue"; }; then
  FRAMEWORK="$(dep_has nuxt && echo nuxt || echo vue)"; PORT=3000
  dep_has nuxt || PORT=5173
  find "$pages_dir" -type f -name '*.vue' 2>/dev/null \
  | while IFS= read -r f; do
      rel="${f#"$pages_dir"/}"; rel="${rel%.vue}"; rel="${rel%/index}"
      [[ "$rel" == "index" ]] && rel=""
      echo "/${rel}"
    done | sed 's|//|/|g' | sort -u | split_routes "$STATIC" "$DYNAMIC"

# Astro
elif astro_pages="$(find_dir pages)" && dep_has "astro"; then
  FRAMEWORK="astro"; PORT=4321
  find "$astro_pages" -type f \( -name '*.astro' -o -name '*.md' -o -name '*.mdx' \) 2>/dev/null \
  | while IFS= read -r f; do
      rel="${f#"$astro_pages"/}"; rel="${rel%.*}"; rel="${rel%/index}"
      [[ "$rel" == "index" ]] && rel=""
      echo "/${rel}"
    done | sed 's|//|/|g' | sort -u | split_routes "$STATIC" "$DYNAMIC"

# React Router / generic SPA — grep <Route path="...">
elif $have_pkg && { dep_has "react-router" || dep_has "react-router-dom"; }; then
  FRAMEWORK="react-router"; PORT=5173
  dep_has "react-scripts" && PORT=3000
  grep -rhoE 'path=(["'"'"'])[^"'"'"']+\1' \
    --include='*.jsx' --include='*.tsx' --include='*.js' --include='*.ts' \
    src app 2>/dev/null \
  | sed -E 's/path=(["'"'"'])//; s/["'"'"']$//' \
  | grep -E '^/' | sort -u | split_routes "$STATIC" "$DYNAMIC"
fi

# Port fallback by common tooling when still unknown.
if [[ -z "$PORT" ]]; then
  if dep_has "vite"; then PORT=5173
  elif dep_has "react-scripts"; then PORT=3000
  else PORT=3000; fi
fi

# ── Existing browser-testing tool ─────────────────────────────────────────────
TEST_TOOL="none"
if ls playwright.config.* >/dev/null 2>&1 || dep_has "@playwright/test" || dep_has "playwright"; then
  TEST_TOOL="playwright"
elif ls cypress.config.* >/dev/null 2>&1 || dep_has "cypress"; then
  TEST_TOOL="cypress"
elif dep_has "puppeteer"; then
  TEST_TOOL="puppeteer"
fi

# ── Dev / preview command ─────────────────────────────────────────────────────
DEV_CMD=""
if $have_pkg && command -v node >/dev/null 2>&1; then
  DEV_CMD="$(node -e '
    try {
      const s = (require("./package.json").scripts) || {};
      const pick = ["dev","start","serve","preview"].find(k => s[k]);
      if (pick) process.stdout.write("npm run " + pick);
    } catch (e) {}
  ' 2>/dev/null || true)"
fi
[[ -z "$DEV_CMD" ]] && DEV_CMD="(none found — ask the user how to start the dev server)"

# ── Output ────────────────────────────────────────────────────────────────────
echo "=== framework ==="
echo "$FRAMEWORK"
echo ""
echo "=== base-url ==="
echo "http://localhost:${PORT}"
echo ""
echo "=== dev-command ==="
echo "$DEV_CMD"
echo ""
echo "=== test-tool ==="
echo "$TEST_TOOL"
echo ""
echo "=== routes ==="
if [[ -s "$STATIC" ]]; then
  sort -u "$STATIC"
else
  echo "(none discovered — use --crawl against the base URL)"
fi
echo ""
echo "=== dynamic-routes (need real values before testing) ==="
if [[ -s "$DYNAMIC" ]]; then
  sort -u "$DYNAMIC"
else
  echo "(none)"
fi
