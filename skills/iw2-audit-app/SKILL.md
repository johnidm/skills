---
name: iw2-audit-app
description: >-
  Audits an entire codebase with five parallel analyses — security,
  accessibility and UI, automated test coverage, code quality, and
  dependencies — then consolidates their findings into a single deduplicated,
  severity-ranked report with file references and a short, actionable list of
  recommended fixes. Fully read-only: it never modifies application code,
  tests, dependencies, or config. Use when the user runs /iw2-audit-app or
  /audit-app, or asks for a full codebase audit, application review, health
  check, assessment, or prioritized action plan.
---

# Audit App

Gives a comprehensive assessment of a codebase and a prioritized action plan without changing the application. Five agents analyze the project in parallel, each in one area; their findings are then merged, deduplicated, and ranked into one report.

## Usage

```text
/iw2-audit-app [path] [area ...]
# or
/audit-app [path] [area ...]
```

- `path` — optional project root to audit (defaults to the current directory).
- `area ...` — optional subset of areas to run: `security`, `a11y`, `tests`, `quality`, `deps`. Defaults to all five.

---

## Workflow

### Step 1 — Scope the project

Before launching agents, build a short map of the project so each agent starts from concrete locations:

- Stack and frameworks: read `package.json`, `pyproject.toml`, `requirements.txt`, `setup.py`, `setup.cfg`, `Pipfile`, `go.mod`, `Gemfile`, `composer.json`, or equivalent; note the package manager and lockfile.
- App type: web frontend, API, full-stack, mobile, CLI, library.
- Key locations: routes/pages/screens, API endpoints, auth and middleware, forms, data access, existing test directories and test runner config.
- Project guidance if present: `CLAUDE.md`, `AGENTS.md`, `CONTRIBUTING.md`.

Report what was found in one or two lines. If an area does not apply (e.g. no UI, so no accessibility audit), skip that agent and say why in the report.

---

### Step 2 — Launch five agents in parallel

Spawn one subagent per area **in a single message** so they run concurrently (e.g. five `Task` calls with a general-purpose subagent type). If the environment cannot run subagents, run the five analyses sequentially yourself, keeping each one in its lane.

| Agent | Area |
|---|---|
| 1 | **Security** |
| 2 | **Accessibility and UI** |
| 3 | **Automated Tests** |
| 4 | **Code Quality** |
| 5 | **Dependencies** |

Each agent's prompt must include:

1. The project path and the Step 1 project map.
2. Its full brief from [references/agent-briefs.md](references/agent-briefs.md) — copy the brief text into the prompt; subagents cannot read this skill's files reliably.
3. The severity scale from Step 4.
4. The read-only mandate: *"Do not modify, create, or delete any file. Do not install, update, or remove dependencies. Do not run commands with side effects. Report only."*
5. The required finding format from [references/agent-briefs.md](references/agent-briefs.md#finding-format).

If the user passed an area subset, launch only those agents.

---

### Step 3 — Consolidate

Once all agents have completed:

- Merge every finding into one list.
- **Remove duplicates** — the same root cause reported by more than one agent (e.g. a vulnerable package found by both Security and Dependencies) becomes one finding that lists every area it affects.
- Drop findings without a file reference or a concrete explanation, and drop low-value noise. Keep the analysis focused.
- Spot-check every Critical and High finding by reading the cited code yourself. Downgrade or drop any that do not hold up.

---

### Step 4 — Prioritize

Rank by severity, then by impact (how many users, routes, or modules are affected, and how reachable the problem is).

| Severity | Meaning |
|---|---|
| 🔴 **Critical** | Exploitable security hole, data loss or exposure, known-vulnerable dependency on a reachable path, or a core flow unusable with a keyboard or screen reader. |
| 🟠 **High** | Likely security weakness, major WCAG failure, critical business logic with no tests, or a dependency that is unsupported or blocks upgrades. |
| 🟡 **Medium** | Edge-case risk, moderate accessibility issue, missing tests for important flows, outdated dependency with notable fixes, duplication that causes bugs. |
| 🔵 **Low** | Naming, organization, minor duplication, or minor version updates with a concrete benefit. |

---

### Step 5 — Final report

Use this format. Number findings in priority order, highest first. Keep each finding to a file reference and a brief explanation.

````markdown
## Application Audit — <project name>

**Scope:** <stack, app type, areas audited>
**Summary:** <two or three sentences: overall health and the headline risks>
**Findings:** 🔴 <n> · 🟠 <n> · 🟡 <n> · 🔵 <n>

### Recommended fixes (priority order)
1. <short action> — finding #1
2. <short action> — findings #2, #5
3. ...

### Findings

#### 1. 🔴 Critical · Security — SQL injection in order search
`src/orders/search.ts:42`
`term` is interpolated directly into the SQL string; searching for `' OR 1=1 --` returns every order. Use a parameterized query.

#### 2. 🟠 High · Accessibility and UI — Login form inputs have no labels
`src/pages/login.tsx:18`
Email and password inputs rely on placeholders only, so screen readers announce them as "edit text". Add `<label>` elements tied to each input (WCAG 1.3.1, 4.1.2).

#### 3. 🟠 High · Automated Tests — Checkout total calculation is untested
`src/checkout/total.ts:10`
Discount, tax, and rounding logic has no tests. Cover: zero items, stacked discounts, rounding at .005, negative quantities.

### Coverage by area
| Area | Findings | Notes |
|---|---|---|
| Security | <n> | <what was examined> |
| Accessibility and UI | <n> | <screens examined, or "skipped — no UI"> |
| Automated Tests | <n> | <test runner, rough coverage picture> |
| Code Quality | <n> | |
| Dependencies | <n> | <package manager, audit tool used> |

### Not audited
- <areas, directories, or checks skipped and why — omit if none>
````

- Reference code as `path:line` so it is clickable.
- The recommended-fixes list stays short (aim for at most 10 items); group related findings into one action.
- If an area has no findings, say so plainly in the coverage table. Do not invent findings.

---

## Rules

- **Do not modify the application's existing code or behavior.** This skill is fully read-only: no edits to code, tests, config, or lockfiles, and no new files in the repository.
- **Do not** add or update tests, update dependencies, or apply security, accessibility, or refactoring fixes — report them only.
- **Never** run commands with side effects (installs, migrations, builds that write to the repo, network calls that change state). Read-only checks such as `npm audit`, `npm outdated`, or `pip list --outdated` are allowed only if they do not write into the repository. Do not run coverage tools: they write `coverage/`, `.nyc_output/`, `htmlcov/` or `.coverage` into the project by default — infer coverage by reading instead.
- **Keep the analysis focused and avoid unnecessary recommendations.** Prefer fewer, verified findings over many speculative ones.
- Every finding needs a file reference and a brief explanation.
- If the project path or scope is ambiguous in a way that changes the audit, **ask** before starting.
