<div align="center">

# skills

**This is my personal [Agent Skills](https://agentskills.io) for AI tools.**

Built and maintained by [Johni Douglas Marangon](https://github.com/johnidm) · Brazil

<br />

[![GitHub stars](https://img.shields.io/github/stars/johnidm/skills?style=for-the-badge&logo=github&logoColor=white)](https://github.com/johnidm/skills/stargazers)
[![Agent Skills](https://img.shields.io/badge/Agent%20Skills-compatible-6366f1?style=for-the-badge)](https://agentskills.io)
[![skills.sh](https://img.shields.io/badge/skills.sh-installable-0ea5e9?style=for-the-badge)](https://skills.sh)

<br />

[Community Favorites](#community-favorites) · [Quick Start](#quick-start) · [Skills](#available-skills) · [Create a Skill](#creating-a-skill)

</div>

---

## Community Favorites

> Curated external agent skills and collections from the community that I genuinely enjoy using in my workflow.

| Skill / Collection | Category | Author | Why I Love It |
|---|---|---|---|
| **[Marketing Skills](https://marketing-skills.com/)** | ![Marketing](https://img.shields.io/badge/Marketing-ec4899?style=flat-square) | [Corey Haines](https://github.com/coreyhaines31/marketingskills) | A comprehensive playbook of `SKILL.md` modules covering positioning, SEO, CRO, copywriting, and growth engineering. |
| **[Improve Codebase Architecture](https://www.aihero.dev/skills-improve-codebase-architecture)** | ![Architecture](https://img.shields.io/badge/Architecture-6366f1?style=flat-square) | [Matt Pocock](https://www.aihero.dev) | Spots shallow modules, guides interactive architectural refactors, and outputs visual HTML + Mermaid reports to keep codebases AI-navigable. |
| **[Impeccable](https://impeccable.style/)** | ![Design](https://img.shields.io/badge/Design-0ea5e9?style=flat-square) | Paul Bakaus | Eliminates "AI slop" in frontend UIs with deterministic design rules, `PRODUCT.md`/`DESIGN.md` context, and targeted refinement commands like `polish` and `critique`. |
| **[Hallmark](https://www.usehallmark.com/)** | ![Design](https://img.shields.io/badge/Design-0ea5e9?style=flat-square) | [Hassan El Mghari](https://github.com/Nutlope/hallmark) | Deals from 50 distinct material themes, builds with real photography, and lints its own output in a real browser to eliminate AI-generated UI slop. |
| **[Brainstorming](https://agenticskills.io/skills/brainstorming)** | ![Planning](https://img.shields.io/badge/Planning-f59e0b?style=flat-square) | [Jesse Vincent](https://github.com/obra/superpowers) | Turns rough ideas into validated plans through Socratic, one-at-a-time questioning and trade-off exploration before any code gets written. |
| **[Ponytail](https://github.com/dietrichgebert/ponytail)** | ![Engineering](https://img.shields.io/badge/Engineering-10b981?style=flat-square) | [Dietrich Gebert](https://github.com/dietrichgebert) | Makes your agent think like a pragmatic, YAGNI-driven senior dev — cutting unnecessary abstractions and shipping the minimal code that actually works. |
| **[Security Audit](https://github.com/cloudflare/security-audit-skill)** | ![Security](https://img.shields.io/badge/Security-ef4444?style=flat-square) | [Cloudflare](https://github.com/cloudflare) | Multi-phase codebase security auditing with isolated agents, CI diff reviews, and sandbox-verified, machine-readable findings. |
| **[Archify](https://github.com/tt-a1i/archify)** | ![Architecture](https://img.shields.io/badge/Architecture-6366f1?style=flat-square) | [tt-a1i](https://github.com/tt-a1i) | Turns ideas, plans, or repositories into interactive, directly editable HTML diagrams (10+ types), architecture diagnoses, and PR walkthroughs. |
| **[i-have-adhd](https://github.com/ayghri/i-have-adhd/)** | ![Productivity](https://img.shields.io/badge/Productivity-8b5cf6?style=flat-square) | [Ayoub Ghriss](https://github.com/ayghri) | Stops coding agents from burying the answer — enforces concise, scannable, action-first responses with numbered steps and zero fluff. |

## Overview

A collection of agent skills I use in my daily work as a developer.

### Naming Convention (`iw2-`)

All skills in this repository use the `iw2` prefix, which stands for **"I want to"**:

* `iw2-create-pr` (*"I want to create a PR"*)
* `iw2-review-code` (*"I want to review code"*)
* `iw2-run-tests` (*"I want to run tests"*)

This prefix is applied consistently across all skills to clearly express the user's intent when invoking or installing agent workflows.

## Quick Start

**Install all skills**

```bash
npx skills add johnidm/skills
```

**Install one skill**

```bash
npx skills add johnidm/skills --skill iw2-about-me
```

**List available skills without installing**

```bash
npx skills add johnidm/skills --list
```

**Update after upstream changes**

Update only the skills from this repository, leaving skills from other sources untouched. `--discover` also installs skills added to the repository since your last install:

```bash
npx skills update -g --source johnidm/skills --discover
```

Drop `-g` if you installed the skills at project level instead of globally. To update every installed skill from all sources, run `npx skills update`.

Restart your agent afterward so it picks up new or changed skills.

## Available Skills

### `iw2-about-me`

Fetches live public GitHub profile data (bio, stats, organizations, and recent repositories) for a given `username`, defaulting to `johnidm` (the creator of this repository).

Included as a lightweight sample and test skill to verify how skills in this repo are installed, invoked with parameters, and run with bundled scripts.

**Use when:** the user runs `/about-me`, `/iw2-about-me`, wants to test that skills and scripts work end-to-end, or asks for a GitHub profile summary.

```bash
npx skills add johnidm/skills --skill iw2-about-me
```

### `iw2-audit-app`

Audits an entire codebase with five agents working in parallel — security, accessibility and UI, automated test coverage, code quality, and dependencies — then consolidates their findings into a single deduplicated report, prioritized by severity and impact, with file references and a short, actionable list of recommended fixes. Fully read-only: does not modify code, tests, or dependencies.

**Use when:** the user runs `/audit-app`, `/iw2-audit-app`, or asks for a full codebase audit, application review, health check, or prioritized action plan.

```bash
npx skills add johnidm/skills --skill iw2-audit-app
```

### `iw2-audit-framework`

Identifies the frameworks used in a project, lets you select one to audit, checks its installed version against the latest stable official release, evaluates the codebase against official framework documentation and best practices while respecting the project's existing architecture and constraints, and generates a standalone, responsive HTML audit report with prioritized findings, before-and-after code examples, and official documentation links. Strictly read-only on the codebase.

This skill can be used to stay tunned about framework latest updates.

**Use when:** the user runs `/audit-framework`, `/iw2-audit-framework`, or asks to audit a framework, check framework best practices, verify framework version compliance, or generate a framework audit report.

```bash
npx skills add johnidm/skills --skill iw2-audit-framework
```

### `iw2-commit`

Commits the current working-tree changes as logically grouped Conventional Commits. Inspects the diff, groups changes by concern, stages explicit paths, and writes clear commit messages — without pushing or opening a PR.

**Use when:** the user runs `/commit`, `/iw2-commit`, or asks to commit, save, or check in changes.

```bash
npx skills add johnidm/skills --skill iw2-commit
```

### `iw2-create-pr`

Creates a GitHub pull request following safe Git practices. Handles branch creation with semantic naming, working-tree inspection, diff validation, pushing, and PR body generation.

**Use when:** the user runs `/create-pr`, `/iw2-create-pr`, or asks to open, submit, or publish a pull request.

```bash
npx skills add johnidm/skills --skill iw2-create-pr
```

### `iw2-grill-me`

Interviews you with sharp, one-at-a-time questions about a plan, idea, design, or request, using the context you provide (text, files, a doc, or the codebase). Surfaces gaps, hidden assumptions, risks, and undecided choices, recommends an answer for each question, and ends with a summary of decisions and open questions. Read-only.

**Use when:** the user runs `/grill-me`, `/iw2-grill-me`, or asks to be grilled, challenged, interviewed, or stress-tested on a plan or idea.

```bash
npx skills add johnidm/skills --skill iw2-grill-me
```

### `iw2-review-code`

Reviews code changes for correctness bugs, security issues, and maintainability problems. Reads the surrounding code, verifies each suspected issue with a concrete failure scenario, and reports findings ranked by severity with a merge verdict. Works on uncommitted changes, staged changes, a branch, a GitHub PR, or specific files. Read-only by default; pass `--fix` to apply approved fixes.

**Use when:** the user runs `/review-code`, `/iw2-review-code`, `/code-review`, or asks to review, audit, or check a diff, branch, PR, or file.

```bash
npx skills add johnidm/skills --skill iw2-review-code
```

### `iw2-test-responsive`

Inspects a web project, discovers its pages/routes, and runs automated browser tests across mobile device profiles (iPhone SE, iPhone 14 Pro, Pixel 7, Galaxy S8, iPad Mini) to find horizontal overflow, broken layout and components, and non-working navigation, menus, forms, and interactive elements. Reuses the project's existing browser-testing tool when present and otherwise falls back to Playwright via `npx`, captures screenshots of failing pages, and generates a report with suggested fixes. Does not modify application code.

**Use when:** the user runs `/test-responsive`, `/iw2-test-responsive`, or asks to test, audit, or check mobile responsiveness, responsive layout, or how pages render on phones.

```bash
npx skills add johnidm/skills --skill iw2-test-responsive
```

### `iw2-tour-code`

Explains how a repository or feature works by tracing a real request, command, or event through the code, stop by stop, with file and line references. Produces a flow map, the data and side effects at each stop, where to change things, and non-obvious gotchas. Read-only.

**Use when:** the user runs `/tour-code`, `/iw2-tour-code`, `/code-tour`, or wants a codebase walkthrough, onboarding, or to know where or how behavior is implemented. Not for code reviews or README rewrites.

```bash
npx skills add johnidm/skills --skill iw2-tour-code
```

### `iw2-update-deps`

Updates project dependencies safely, then proves the project still works with its own tooling. Detects the package manager, inspects available updates by risk, upgrades while weighing compatibility and breaking changes, runs tests/lint/type check/format check and any other configured validators, fixes what the upgrade broke, and ends with a summary of versions, notable changes, new capabilities, breaking changes, check results, and follow-ups. Does not commit or push.

**Use when:** the user runs `/update-deps`, `/iw2-update-deps`, or asks to update, upgrade, or bump dependencies, packages, or libraries.

```bash
npx skills add johnidm/skills --skill iw2-update-deps
```

## Repository Structure

```
skills/
  iw2-<skill-name>/
    SKILL.md          # required — entry point the agent reads
    references/       # optional — longer supporting docs
    scripts/          # optional — scripts the skill can call
```

## Creating a Skill

All skills follow the `iw2-` prefix convention (**"I want to"**):

1. Create `skills/iw2-<name>/SKILL.md`.
2. Fill in the YAML front-matter (`name: iw2-<name>`, `description`) — the `description` must make it clear **when** the agent should use the skill.
3. Write instructions as concrete steps, not vague advice.
4. Test locally:

```bash
npx skills add . --list
npx skills add . --skill iw2-<name>
```

## Links

| Resource | URL |
|---|---|
| Agent Skills spec | [agentskills.io](https://agentskills.io) |
| Skills CLI | [skills.sh](https://skills.sh) |
| Author — GitHub | [github.com/johnidm](https://github.com/johnidm) |
| Author — Medium | [medium.com/@johnidouglasmarangon](https://medium.com/@johnidouglasmarangon) |

---

<div align="center">

Made with care by [johnidm](https://github.com/johnidm)

</div>
