#!/usr/bin/env bash
# Fetches live public GitHub profile data for a given username (default: johnidm).
# Usage: fetch-github-profile.sh [username]

set -euo pipefail

case "${1:-}" in
  -h|--help) echo "Usage: $0 [username]  # GitHub handle, @handle, or profile URL (default: johnidm)"; exit 0 ;;
  -*) echo "ERROR: Unknown option '$1'. Run with --help for usage." >&2; exit 2 ;;
esac
(($# <= 1)) || { echo "ERROR: Unexpected extra argument '$2'." >&2; exit 2; }

USERNAME="$(printf '%s' "${1:-johnidm}" | sed -E 's/^[[:space:]]+|[[:space:]]+$//g; s#^https?://(www\.)?github\.com/##; s#/+$##; s/^@//')"

if ! [[ "$USERNAME" =~ ^[A-Za-z0-9]([A-Za-z0-9-]{0,37}[A-Za-z0-9])?$ ]] || [[ "$USERNAME" == *--* ]]; then
  echo "ERROR: Invalid GitHub username '${USERNAME}'." >&2
  exit 2
fi

fetch_json() {
  local url="$1" required="$2" res="" status="" body="" rc=0
  res="$(curl -sS --connect-timeout 10 --max-time 20 \
    -H "Accept: application/vnd.github+json" \
    -H "X-GitHub-Api-Version: 2022-11-28" \
    -H "User-Agent: iw2-about-me-skill" \
    -w '\n%{http_code}' "$url")" || rc=$?

  status="${res##*$'\n'}"
  body="${res%$'\n'*}"

  if ((rc == 0)) && [[ "$status" == "200" ]]; then
    printf '%s' "$body"
    return 0
  fi
  if [[ "$required" != "1" ]]; then
    printf '[]'
    return 0
  fi

  if ((rc != 0)); then
    echo "ERROR: Network error reaching GitHub API (curl exit ${rc})." >&2
  elif [[ "$status" == "404" ]]; then
    echo "ERROR: GitHub user '${USERNAME}' not found (HTTP 404)." >&2
  elif [[ "$status" == "429" || ( "$status" == "403" && "$body" == *"rate limit"* ) ]]; then
    echo "ERROR: GitHub API rate limit exceeded (HTTP ${status}). Try again later." >&2
  else
    echo "ERROR: GitHub API returned HTTP ${status} for ${url}." >&2
  fi
  exit 1
}

BASE="https://api.github.com/users/${USERNAME}"
profile="$(fetch_json "${BASE}" 1)"
repos="$(fetch_json "${BASE}/repos?sort=pushed&per_page=5" 1)"
orgs="$(fetch_json "${BASE}/orgs?per_page=30" 0)"

PY_SCRIPT="$(cat <<'PY'
import datetime, json, sys

p, repos, orgs = (json.loads(chunk) for chunk in sys.stdin.read().split("\0", 2))
clean = lambda s: " ".join(s.split())

print("# GitHub Profile\n")
print(f"**Username:** [{p['login']}]({p['html_url']})")
if p.get("type") not in (None, "User"):
    print(f"**Account Type:** {p['type']}")
for key, label in (("name", "Name"), ("bio", "Bio"), ("company", "Company"), ("location", "Location"), ("email", "Email")):
    if p.get(key):
        print(f"**{label}:** {clean(p[key])}")
blog = (p.get("blog") or "").strip()
if blog:
    url = blog if blog.startswith(("http://", "https://")) else f"https://{blog}"
    print(f"**Website:** [{blog}]({url})")
if p.get("twitter_username"):
    handle = p["twitter_username"].lstrip("@")
    print(f"**X / Twitter:** [@{handle}](https://x.com/{handle})")
if p.get("hireable") is not None:
    print(f"**Open to work:** {'Yes' if p['hireable'] else 'No'}")

print(f"\n**Member since:** {(p.get('created_at') or '')[:10]}")
print(f"**Public repos:** {p.get('public_repos', 0)}")
print(f"**Followers:** {p.get('followers', 0)} | **Following:** {p.get('following', 0)}")

if orgs:
    print("\n## Organizations\n")
    for o in orgs:
        url = o.get("html_url") or f"https://github.com/{o['login']}"
        print(f"- [{o['login']}]({url})")

print("\n## Recent Repositories\n")
for r in repos or []:
    tags = "".join(f" [{k}]" for k in ("fork", "archived") if r.get(k))
    desc = clean(r["description"]) if r.get("description") else "No description"
    pushed = (r.get("pushed_at") or "")[:10]
    print(f"- **[{r['name']}]({r['html_url']})**{tags} — {desc}")
    print(f"  Language: {r.get('language') or 'N/A'} | Stars: {r.get('stargazers_count', 0)} | Pushed: {pushed}")
if not repos:
    print("_No public repositories found._")

print(f"\n_Fetched live from GitHub API at {datetime.datetime.now(datetime.timezone.utc):%Y-%m-%dT%H:%M:%SZ}._")
PY
)"

printf '%s\0%s\0%s' "$profile" "$repos" "$orgs" | python3 -c "$PY_SCRIPT"
