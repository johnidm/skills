---
name: iw2-about-me
description: >-
  Fetches live public GitHub profile data (bio, stats, organizations, and
  recent repositories) for a given username, defaulting to johnidm (the creator
  of this skills repository). Also serves as a lightweight test skill to verify
  skill installation, argument passing, and bundled script execution. Use when
  the user runs /about-me, /iw2-about-me, wants to test that skills and scripts
  work end-to-end, or asks for a GitHub profile summary.
---

# About Me

Fetches live public GitHub profile data for any GitHub username, defaulting to **Johni Douglas Marangon** (`johnidm`), the creator of this skills repository.

This skill is also designed as a fast, read-only **test skill**: running it verifies that skill discovery, slash-command invocation, parameter passing, and bundled script execution work end-to-end.

## Usage

```text
/iw2-about-me [username]
# or
/about-me [username]
```

- `username` — optional GitHub handle (leading `@` or profile URL accepted). Defaults to `johnidm`.

---

## Workflow

### Step 1 — Resolve the target username

- If the user provides a username (e.g. `octocat`, `@torvalds`, or `https://github.com/johnidm`), pass it to the script.
- If no username is provided, omit it so the script defaults to `johnidm`.

---

### Step 2 — Run the fetch script

Run `scripts/fetch-github-profile.sh` located in this skill's directory (resolve the path relative to this `SKILL.md` file rather than assuming the current working directory):

```bash
bash <skill-dir>/scripts/fetch-github-profile.sh [username]
```

Examples:

```bash
# Default (johnidm — creator of johnidm/skills)
bash <skill-dir>/scripts/fetch-github-profile.sh

# Specific user
bash <skill-dir>/scripts/fetch-github-profile.sh octocat
```

---

### Step 3 — Handle errors explicitly

- If the script exits with a non-zero status (e.g. invalid username, HTTP 404 user not found, HTTP 403/429 rate limit, or network error), report the error clearly to the user.
- **Never** invent profile details or silently fall back to `johnidm` when a different username was requested.

---

### Step 4 — Present the profile

- Summarize the profile strictly from the live script output:
  - Lead with name (if set), linked GitHub handle, account type (if an Organization), and bio.
  - Include relevant metadata present in the output (location, company, website, X/Twitter, follower/repo stats, organizations).
  - List recent repositories with links, descriptions, language, stars, and `[fork]`/`[archived]` markers when relevant.
  - Include the live fetch timestamp (or note the queried username) so test runs clearly show the script executed.

---

## Rules

- **Always run the script.** Do not answer from memory or static assumptions — executing the script is core to this skill's purpose as a test.
- **Read-only.** Never modify files, git state, or GitHub resources.
- **No fabricated fields.** Only report details present in the script's output; omit empty fields cleanly.
