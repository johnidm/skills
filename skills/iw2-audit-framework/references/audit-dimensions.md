# Framework Audit Reference Guide

Supporting rubric for `iw2-audit-framework`. Use this guide during **Step 2 (Check Framework Version)** and **Step 3 (Audit Best Practices)**.

---

## Official Version and Documentation Sources

Always prioritize the framework's **official documentation, official GitHub releases, and official package registries** over secondary blogs or summaries. Never treat pre-releases (`alpha`, `beta`, `rc`, `canary`, `next`, `nightly`) as the latest stable version.

| Framework | Official Docs | Official Releases / Registry |
|---|---|---|
| **Next.js** | `nextjs.org/docs` | `github.com/vercel/next.js/releases` · npm `next` (`latest`) |
| **React** | `react.dev` | `github.com/facebook/react/releases` · npm `react` (`latest`) |
| **Vue** | `vuejs.org/guide` | `github.com/vuejs/core/releases` · npm `vue` (`latest`) |
| **Nuxt** | `nuxt.com/docs` | `github.com/nuxt/nuxt/releases` · npm `nuxt` (`latest`) |
| **Angular** | `angular.dev` | `github.com/angular/angular/releases` · npm `@angular/core` (`latest`) |
| **Svelte / SvelteKit** | `svelte.dev/docs` | `github.com/sveltejs/kit/releases` · npm `@sveltejs/kit` (`latest`) |
| **Astro** | `docs.astro.build` | `github.com/withastro/astro/releases` · npm `astro` (`latest`) |
| **Expo** | `docs.expo.dev` | `expo.dev/changelog` · `github.com/expo/expo/releases` · npm `expo` (`latest`) |
| **React Native** | `reactnative.dev/docs` | `github.com/facebook/react-native/releases` · npm `react-native` (`latest`) |
| **NestJS** | `docs.nestjs.com` | `github.com/nestjs/nest/releases` · npm `@nestjs/core` (`latest`) |
| **Express** | `expressjs.com` | `github.com/expressjs/express/releases` · npm `express` (`latest`) |
| **Fastify** | `fastify.dev/docs/latest` | `github.com/fastify/fastify/releases` · npm `fastify` (`latest`) |
| **Hono** | `hono.dev/docs` | `github.com/honojs/hono/releases` · npm `hono` (`latest`) |
| **Django** | `docs.djangoproject.com` | `djangoproject.com/download/` · PyPI `Django` |
| **FastAPI** | `fastapi.tiangolo.com` | `github.com/fastapi/fastapi/releases` · PyPI `fastapi` |
| **Flask** | `flask.palletsprojects.com` | `github.com/pallets/flask/releases` · PyPI `Flask` |
| **Ruby on Rails** | `guides.rubyonrails.org` | `rubyonrails.org/releases` · RubyGems `rails` |
| **Laravel** | `laravel.com/docs` | `laravel.com/docs/releases` · Packagist `laravel/framework` |
| **Symfony** | `symfony.com/doc/current` | `symfony.com/releases` · Packagist `symfony/framework-bundle` |
| **Spring Boot** | `docs.spring.io/spring-boot` | `spring.io/projects/spring-boot#support` · Maven `org.springframework.boot` |
| **ASP.NET Core** | `learn.microsoft.com/aspnet/core` | `dotnet.microsoft.com/platform/support/policy/dotnet-core` |
| **Gin / Echo / Fiber** | Framework official site / `pkg.go.dev` | Official GitHub Releases · `pkg.go.dev` |
| **Axum / Actix Web** | `docs.rs` / official site | Official GitHub Releases · `crates.io` |
| **Phoenix** | `hexdocs.pm/phoenix` | `github.com/phoenixframework/phoenix/releases` · `hex.pm/packages/phoenix` |
| **Flutter** | `docs.flutter.dev` | `docs.flutter.dev/release/release-notes` · `github.com/flutter/flutter/releases` |

**Unlisted frameworks:** Locate the package's `homepage` / `repository` metadata in its manifest or official registry (npm, PyPI, crates.io, RubyGems, Packagist, pkg.go.dev, Maven Central, NuGet, pub.dev, Hex.pm), then consult its official docs and stable GitHub Releases.

---

## Audit Dimensions

Inspect every dimension that applies to the selected framework and project type. If a dimension does not apply (for example, SSR/hydration checks on a pure REST API), mark it `N/A` in the Best Practices Assessment and explain why.

### 1. Version, Lifecycle & Ecosystem Compatibility
- **Version currency**: Distance from the latest stable release (patch, minor, major) and whether the installed release is still actively supported or EOL.
- **Deprecated APIs & features**: Usage of APIs deprecated in the installed version or removed in newer stable releases.
- **Companion & peer alignment**: Mismatches across tightly coupled packages (e.g., `react` vs. `react-dom`, `expo` SDK matrix, `@angular/*` packages, `pydantic`/`starlette` for FastAPI, framework adapters/plugins).
- **Runtime compatibility**: Declared or CI runtime version (Node.js, Python, Ruby, PHP, Java, .NET, Go) vs. the framework's supported runtime matrix.

### 2. Project Structure & Configuration
- **Framework config files**: Idiomatic configuration (`next.config.*`, `nuxt.config.*`, `vite.config.*`, `settings.py`, `application.yml`, `app.config.*`, etc.), deprecated config flags, and missing recommended strictness options.
- **Environment & secrets configuration**: Proper use of the framework's environment conventions (e.g., `NEXT_PUBLIC_*` / `VITE_*` / `EXPO_PUBLIC_*` boundaries, typed config validation, avoiding committed secrets or dev-only flags in production configs).
- **Directory & module conventions**: Alignment with the framework's conventions *as applicable to the project's existing architecture* (avoiding ad-hoc overrides that fight framework routing, DI, auto-imports, or bundling).

### 3. Core Paradigm & Architecture
- **Idiomatic abstractions**: Proper use of the framework's primary model — routing, server/client boundaries, dependency injection, middleware/interceptors, lifecycle hooks, reactivity, or component composition.
- **Architecture respect check**: Before flagging any architectural pattern, confirm whether it is an intentional project decision (documented in `README.md`, `CLAUDE.md`, ADRs, or consistently used across the repo). Evaluate best practices *within* the chosen paradigm first; frame paradigm migrations (e.g., Pages Router → App Router, Options API → Composition API, class components → hooks) as **Optional Improvements** unless deprecated/EOL or causing concrete defects.
- **Separation of concerns**: Framework glue (controllers, routes, views, handlers) kept cohesive rather than leaking transport details into domain logic or bypassing framework lifecycles.

### 4. Data Flow, Validation & Error Handling
- **Data fetching & caching**: Using the framework's recommended data-loading, caching, revalidation, or ORM/query patterns; avoiding redundant client waterfalls, stale cache invalidation bugs, or blocking I/O in async event loops (e.g., sync DB calls inside `async def` FastAPI routes).
- **Input validation & serialization**: Using official or idiomatic schema validation, DTO pipes, form/action validation, and typed responses rather than raw unvalidated payloads.
- **Error handling & boundaries**: Proper use of framework error boundaries (`error.tsx`, `not-found.tsx`, global exception filters, middleware error handlers, `rescue_from`, etc.), avoiding swallowed exceptions or leaking stack traces to clients.
- **Resource lifecycle & cleanup**: Proper teardown of subscriptions, timers, listeners, DB sessions/pools, and abortable requests.

### 5. Security & Framework Defaults
- **Built-in protections preserved**: Checking whether framework defaults (CSRF protection, escaping/auto-encoding, mass-assignment guards, parameterized queries, `ALLOWED_HOSTS`, Helmet/security headers, strict CORS) were disabled, bypassed, or misconfigured.
- **Client/server boundary leaks**: Accidental exposure of server secrets, private env vars, or server-only modules into client bundles or serialized props.
- **Auth & authorization integration**: Following official guidance for middleware/guards, session/cookie flags (`HttpOnly`, `Secure`, `SameSite`), and route-level access checks (avoiding client-only auth gating).
- **Unsafe escape hatches**: Unjustified `dangerouslySetInnerHTML`, `v-html`, `bypassSecurityTrust*`, raw SQL interpolation, `|safe` template filters, or `eval`.

### 6. Performance & Resource Efficiency
- **Rendering & reactivity hygiene**: Framework-specific pitfalls such as unnecessary re-renders, unstable dependency arrays, missing keys, state mutation, hydration mismatches, or heavy work in hot render/request paths.
- **Bundle, assets & delivery**: Use of official image/font/script optimization, code splitting / lazy loading, tree-shaking-friendly imports, and avoiding pulling heavy server/client bundles unnecessarily.
- **Backend throughput & queries**: N+1 queries, missing connection pooling, unbounded queries, blocking operations on async workers, or missing caching/streaming where officially recommended.

### 7. Tooling, Testing & Consistency
- **Official static analysis**: Presence and configuration of official lint plugins and type checking (e.g., `@next/eslint-plugin-next`, `eslint-plugin-react-hooks`, `eslint-plugin-vue`, `angular-eslint`, `django-stubs` / `manage.py check`, RuboCop Rails, Laravel Pint/Larastan).
- **Testing idioms**: Alignment with the framework's official testing utilities and patterns without fragile internal mocking.
- **Cross-codebase consistency**: Mixed legacy and modern patterns in the same codebase (e.g., two competing routing/data-fetching styles without a migration boundary) that create maintenance traps.

---

## Priority Levels and Classifications

Every finding MUST carry **both** a **Priority Level** (urgency/impact) and a **Classification** (nature of the recommendation).

### Priority Levels

| Priority | Badge | When to assign |
|---|---|---|
| **Critical** | `Critical` | Active security vulnerability or bypassed framework security default, data loss/corruption risk, runtime crash on a common path, or an EOL framework version with unpatched security exposure. |
| **High** | `High` | Deprecated API slated for removal or breaking upgrades, major version/compatibility mismatch blocking updates, significant performance/scalability bug (e.g., blocking async event loop, severe N+1), or core anti-pattern causing recurring defects. |
| **Medium** | `Medium` | Clear deviation from official best practices with measurable maintainability, reliability, or performance impact; missing official lint/config safeguards; inconsistent patterns across modules; non-urgent minor/major version lag. |
| **Low** | `Low` | Polish, minor idiomatic improvements, small configuration cleanups, or optional modernization opportunities with limited immediate risk. |

### Classifications (Distinguishing Issue Types)

| Classification | Meaning | Typical Priority Range |
|---|---|---|
| **Critical Issue** | Concrete defect, security exposure, EOL risk, or broken framework contract that should be addressed promptly regardless of architectural preferences. | `Critical` – `High` |
| **Best-Practice Recommendation** | Deviation from official framework guidelines, deprecated approach, anti-pattern, or inconsistency that meaningfully improves reliability, security posture, performance, or upgradeability within the project's current architecture. | `High` – `Medium` – `Low` |
| **Optional Improvement** | Modernization, architectural evolution, or ergonomic enhancement that is beneficial in general but depends on team roadmap, constraints, or appetite for refactoring (never presented as mandatory). | `Medium` – `Low` |

### Calibration Examples
- **Critical Issue (`Critical`)**: `DEBUG = True` in production Django settings, `dangerouslySetInnerHTML` with unsanitized user input, or client bundle importing a server-only secret module.
- **Best-Practice Recommendation (`High` / `Medium`)**: Using deprecated `getInitialProps` or legacy lifecycle hooks in a modern codebase; running blocking `requests.get()` inside FastAPI `async def` handlers; missing `@next/eslint-plugin-next` or `eslint-plugin-react-hooks`.
- **Optional Improvement (`Low` / `Medium`)**: Migrating a healthy, well-structured Next.js Pages Router app to App Router; adopting a newer optional API introduced in the latest release when the current supported pattern works cleanly.

---

## Evidence and Code Example Standards

1. **Concrete citations**: Every finding must cite exact `path:line` locations (or manifest/config file paths) that were directly read.
2. **Verify before reporting**: Check shared wrappers, middleware, global config, and framework defaults so you do not report false positives.
3. **Grounded Before / After examples**:
   - Include a **Before** and **After** code block whenever a code or configuration change clarifies the fix.
   - Keep snippets focused (typically 5–20 lines), derived from the project's actual code (anonymizing secrets if any appear), and formatted in the project's own style (TypeScript vs. JavaScript, indentation, quote style).
   - If the **After** snippet requires upgrading the framework first, explicitly label it (e.g., *"Requires Next.js 15+"* or *"After upgrading to FastAPI 0.115+"*).
4. **Verified official references**: Attach at least one live, verified official documentation URL to every finding and recommendation. Never invent URLs from memory.
