---
name: iw2-audit-framework
description: >-
  Identifies the frameworks used in a project, lets the user select one,
  compares its installed version against the latest stable official release,
  audits the codebase against official framework documentation and best
  practices while respecting the project's existing architecture and
  constraints, and generates a standalone, responsive HTML audit report.
  Strictly read-only on application code, configs, tests, and dependencies.
  Use when the user runs /iw2-audit-framework or /audit-framework, or asks to
  audit a framework, check framework best practices, verify framework version
  compliance, or generate a framework audit report.
---

# Audit Framework

Evaluates how well a project uses a chosen framework against its latest stable release and official documentation — without modifying the codebase — and produces a standalone, responsive HTML audit report.

## Usage

```text
/iw2-audit-framework [path] [framework]
# or
/audit-framework [path] [framework]
```

- `path` — optional project root to inspect (defaults to the current directory).
- `framework` — optional framework name to audit directly. If omitted or ambiguous (for example, multiple workspaces use different versions), the skill detects all frameworks first and asks the user to choose one.

## When not to use

- **Full multi-area codebase audit** (security, accessibility, tests, code quality, all dependencies) → use `iw2-audit-app`.
- **Reviewing a diff, branch, or PR** → use `iw2-review-code`.
- **Upgrading dependencies and fixing breakage** → use `iw2-update-deps`.
- **Testing mobile layout and responsiveness** → use `iw2-test-responsive`.

---

## Workflow

### Step 1 — Identify Frameworks

Inspect the codebase (read-only) to discover the frameworks and technologies in use. Check manifests, monorepo workspace configs, lockfiles, and framework configuration files:

| Ecosystem | Files to inspect | Example frameworks |
|---|---|---|
| **JavaScript / TypeScript / Mobile** | `package.json`, workspace configs (`pnpm-workspace.yaml`, `turbo.json`, `nx.json`), `next.config.*`, `nuxt.config.*`, `vite.config.*`, `svelte.config.*`, `astro.config.*`, `angular.json`, `nest-cli.json`, `app.json` / `app.config.*` | Next.js, React, Vue, Nuxt, Angular, SvelteKit, Astro, Remix / React Router, Expo, React Native, NestJS, Express, Fastify, Hono, Electron |
| **Python** | `pyproject.toml`, `requirements*.txt`, `Pipfile`, `setup.py`, `setup.cfg`, `manage.py` | Django, FastAPI, Flask, Starlette, Litestar, Tornado, Streamlit, Celery |
| **Go** | `go.mod` | Gin, Echo, Fiber, Chi, Buffalo |
| **Rust** | `Cargo.toml` | Axum, Actix Web, Rocket, Leptos, Dioxus, Tauri |
| **Ruby** | `Gemfile`, `config/application.rb` | Ruby on Rails, Sinatra, Hanami |
| **PHP** | `composer.json`, `artisan`, `symfony.lock` | Laravel, Symfony, CakePHP, CodeIgniter |
| **Java / Kotlin** | `pom.xml`, `build.gradle`, `build.gradle.kts` | Spring Boot, Quarkus, Micronaut, Ktor, Jetpack Compose |
| **.NET / C#** | `*.csproj`, `Directory.Packages.props` | ASP.NET Core, Blazor, .NET MAUI |
| **Elixir** | `mix.exs` | Phoenix |
| **Dart / Flutter** | `pubspec.yaml` | Flutter |
| **Swift / Apple** | `Package.swift`, `*.xcodeproj` | SwiftUI, Vapor |

1. Separate **primary application frameworks** from supporting libraries (ORMs, UI kits, state/query libraries). Note supporting libraries briefly as ecosystem context — include a major framework-level library in the list if the project has no higher-level app framework.
2. In monorepos, list which workspace or manifest each framework belongs to.
3. Present the detected frameworks clearly in a numbered table:

```markdown
| # | Framework | Detected Version | Ecosystem / Runtime | Location |
|---|---|---|---|---|
| 1 | Next.js | 14.2.15 (locked) | Node.js / TypeScript | `apps/web/package.json` |
| 2 | NestJS | 10.3.8 (locked) | Node.js / TypeScript | `apps/api/package.json` |
```

4. **Ask the user to select which framework they want to audit** (use the host's interactive question tool when available; otherwise ask in plain text).
   - If the user passed `framework` as an argument and it unambiguously matches a detected framework, confirm the selection in one line and proceed to Step 2.
   - If the requested framework appears in multiple workspaces with different versions or configurations, ask which workspace to audit.
   - If no frameworks are detected, state what was inspected and ask the user to clarify or stop.

---

### Step 2 — Check Framework Version

Once the user selects a framework, establish its exact version posture before auditing code.

1. **Identify the currently installed version**:
   - Prefer the **resolved/locked version** from lockfiles (`package-lock.json`, `pnpm-lock.yaml`, `yarn.lock`, `bun.lock`, `uv.lock`, `poetry.lock`, `Gemfile.lock`, `composer.lock`, `Cargo.lock`, `go.mod`, `pubspec.lock`, `mix.lock`) or installed package metadata (e.g., `node_modules/<pkg>/package.json`).
   - If no lockfile or installed package metadata exists, read the version range from the manifest and label it clearly as **declared (unlocked)**.
   - Record **runtime versions** (`.nvmrc`, `.node-version`, `engines`, `.python-version`, `rust-toolchain.toml`, `go` directive, `.ruby-version`, CI config) and **closely coupled companion packages** (e.g., `react` + `react-dom` for Next.js, `expo-*` SDK packages for Expo, `@angular/*`, `pydantic` + `starlette` for FastAPI, `activerecord`/`activesupport` for Rails).
2. **Determine the latest stable release from official sources**:
   - Consult the official source lookup guide in [references/audit-dimensions.md](references/audit-dimensions.md#official-version-and-documentation-sources).
   - Check in priority order:
     1. Official framework documentation, releases page, or official GitHub Releases.
     2. Official package registry metadata (`latest` stable release — **never** treat `alpha`, `beta`, `rc`, `canary`, or `nightly` pre-releases as the latest stable version).
     3. Official support/LTS policy or release lifecycle page.
   - Record the **verification date** and the **exact official URLs** checked.
   - If network/web lookup is unavailable, state explicitly that the latest stable version could not be verified online — **never** guess or fabricate a version number.
3. **Compare installed vs. latest stable**:
   - Classify the version gap: **Up to date**, **Behind (patch)**, **Behind (minor)**, **Behind (major)**, or **EOL / Unsupported**.
   - Identify **deprecated features and APIs** (both those already deprecated in the installed version and those deprecated/removed between the installed version and the latest stable release).
   - Identify **compatibility issues**: peer dependency mismatches, runtime version incompatibilities, ecosystem lock-in constraints (such as Expo SDK alignment or framework plugin versions), and notable breaking changes along the upgrade path.
   - Outline a realistic **upgrade recommendation** (e.g., incremental major-by-major path, official upgrade guides, or official codemods/upgrade helpers).

---

### Step 3 — Audit Best Practices

Evaluate the project thoroughly and fairly against the framework's official documentation.

1. **Understand the project's existing architecture and constraints first**:
   - Read `README.md`, `CLAUDE.md`, `AGENTS.md`, `CONTRIBUTING.md`, architecture decision records (ADRs), linter/formatter/typecheck configs, and framework config files.
   - Identify the project's intentional architecture (e.g., Next.js Pages Router vs. App Router, React SPA vs. SSR, Django templates vs. DRF API, Expo CNG vs. committed native directories, monolith vs. modular services).
   - **Do not assume every project must follow the same architecture.** Judge best practices within the project's chosen paradigm and constraints. Only suggest large architectural shifts as clearly marked **Optional Improvements** with trade-offs — never as Critical defects unless they cause concrete security, stability, or EOL risks.
2. **Consult official framework documentation**:
   - Use available web search or documentation lookup tools (such as web search, Context7, or framework-specific docs tools) to read the framework's **official documentation**: architecture guides, style guides, security guides, performance guides, migration/upgrade notes, and official linter plugin rules.
   - Check guidance for **both** the installed version and the latest stable release. Whenever a recommendation relies on a feature or API only available in a newer release, explicitly note that it requires upgrading first.
   - Save the exact, live official URLs you read. **Never** invent, guess, or recall unverified documentation links.
3. **Inspect the codebase systematically**:
   - Follow the 7 audit dimensions in [references/audit-dimensions.md](references/audit-dimensions.md#audit-dimensions):
     1. **Version, Lifecycle & Ecosystem Compatibility**
     2. **Project Structure & Configuration**
     3. **Core Paradigm & Architecture**
     4. **Data Flow, Validation & Error Handling**
     5. **Security & Framework Defaults**
     6. **Performance & Resource Efficiency**
     7. **Tooling, Testing & Consistency**
   - Read actual source files, configuration, routing/entry points, middleware, state/data layers, and representative feature modules. Note what was inspected and why any area was skipped or marked N/A.
4. **Verify findings and classify rigorously**:
   - Before keeping a suspected finding, read surrounding code, shared wrappers, middleware, and framework config to verify it is real and not already handled elsewhere. Drop speculative or weak claims.
   - Back every finding with concrete `path:line` references (or manifest/config paths) and official documentation (or verified codebase evidence).
   - Assign **both** a **Priority Level** and a **Classification** using the rubric in [references/audit-dimensions.md](references/audit-dimensions.md#priority-levels-and-classifications):
     - **Priority Levels**: `Critical` | `High` | `Medium` | `Low`
     - **Classifications**: `Critical Issue` | `Best-Practice Recommendation` | `Optional Improvement`
   - Write concrete **Before / After code examples** for findings whenever applicable:
     - **Before** must reflect the project's real code (trimmed cleanly to the relevant lines).
     - **After** must demonstrate the official recommended approach matching the project's language, style, and conventions.

---

### Step 4 — Generate an HTML Audit Report

Produce a single, comprehensive, standalone HTML audit report.

1. **Read the report template**: Load [references/report-template.html](references/report-template.html) from this skill directory and use its structure, styles, and interactive JavaScript as the foundation.
2. **Ensure standalone, clean output**:
   - Keep all CSS and JavaScript inline inside the single HTML file — **zero external CDN links or runtime network dependencies**, so the report renders cleanly offline via `file://` and exports cleanly to PDF via print.
   - **HTML-escape all dynamic text and code snippets** (`&` → `&amp;`, `<` → `&lt;`, `>` → `&gt;`, `"` → `&quot;`) inside `<code>` blocks, titles, descriptions, and attributes so code examples never break the HTML layout.
   - Remove all `<!-- TEMPLATE: ... -->` comments and unused placeholder cards before writing the final file.
3. **Populate all required sections**:
   - **Executive Summary**: Overall assessment status (`Aligned`, `Needs Attention`, or `Action Required`), concise synthesis grounded in the project's architecture, KPI cards (total findings, counts per priority level, version status, areas inspected), and headline takeaways.
   - **Framework Information**: Audited framework, installed/locked version vs. latest stable version, version gap and support/EOL status, verification date, runtime & companion package compatibility table, detected architecture & constraints summary, deprecation/compatibility callouts, and structured **Upgrade Recommendations**.
   - **Best Practices Assessment**: Per-dimension evaluation covering all inspected areas (status badge, what the project does well, key gaps, inspected scope, and any N/A or skipped areas with reasons).
   - **Findings**: Prioritized list (`Critical` → `High` → `Medium` → `Low`) with interactive filters by Priority, Classification (`Critical Issue`, `Best-Practice Recommendation`, `Optional Improvement`), Area, and text search. Each finding includes:
     - Finding ID (`F-01`, `F-02`, ...), Priority badge, Classification badge, Area tag, and clear title
     - Concrete `path:line` file references
     - **What was found** and **Why it matters** (impact in this project's context)
     - **Recommendation** (actionable guidance, noting if a framework upgrade is a prerequisite)
     - **Before / After Code Examples** whenever applicable
     - **Official Reference link(s)** supporting the finding
   - **Recommendations Roadmap**: Consolidated, deduplicated action plan grouped into **Immediate (Critical / High)**, **Short-Term (Best-Practice Alignments)**, and **Optional & Long-Term Improvements**, cross-referencing Finding IDs (`#finding-F-01`).
   - **References**: Deduplicated list of all official documentation, release notes, migration guides, and style guide URLs cited in the report, organized by topic.
4. **Write the report file**:
   - Save the HTML report to `.iw2-framework-audit/<framework-slug>-audit.html` inside the project root (create `.iw2-framework-audit/` if it does not exist).
   - Slug format: lowercase alphanumeric characters and hyphens (e.g., `Next.js` → `next-js-audit.html`, `FastAPI` → `fastapi-audit.html`, `Ruby on Rails` → `ruby-on-rails-audit.html`, `ASP.NET Core` → `asp-net-core-audit.html`).
5. **Present a concise summary in chat**:
   - Link directly to `.iw2-framework-audit/<framework-slug>-audit.html`.
   - Summarize: audited framework, installed vs. latest stable version, finding counts (`Critical`, `High`, `Medium`, `Low`), top 3–5 prioritized recommendations, and what was not audited (if anything).
   - Confirm that the codebase was not modified, and suggest adding `.iw2-framework-audit/` to `.gitignore`.

---

## Rules

- **Do not modify the codebase.** This skill is strictly for inspection, analysis, and reporting. Never edit application code, tests, configuration, manifests, or lockfiles, and never install or update packages. The only file written is `.iw2-framework-audit/<framework-slug>-audit.html`.
- **Never run commands with side effects.** Avoid installs, builds that mutate repo artifacts, migrations, or test coverage runs that write files (`coverage/`, `.nyc_output/`, `htmlcov/`, `.coverage`). Stick to read-only inspection.
- **Always prioritize official framework documentation as the primary reference.** Prefer official docs, release notes, style guides, and official linter docs over third-party blogs or opinions.
- **Respect the project's existing architecture, requirements, and constraints.** Do not assume every project should use the same architectural pattern.
- **Clearly distinguish Critical Issues, Best-Practice Recommendations, and Optional Improvements** — both in classification badges and in the recommendations roadmap.
- **Evidence-backed recommendations only.** Every finding and recommendation must be grounded in code actually read (`path:line`) and/or verified official documentation. Never fabricate findings, version numbers, file lines, or URLs. If an area has no issues, report it as aligned rather than inventing findings.
