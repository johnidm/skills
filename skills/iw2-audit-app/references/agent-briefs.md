# Agent Briefs

One brief per agent. Copy the matching brief, plus the [finding format](#finding-format), into each agent's prompt.

Every agent works under the same mandate: **read-only**. Do not modify, create, or delete any file. Do not install, update, or remove dependencies. Do not run commands with side effects. Stay in your own area — other agents cover the rest.

---

## 1. Security

**Goal:** Identify security vulnerabilities in forms, API endpoints, routes, authentication, authorization, input validation, and data handling.

Check:

- **Input validation** — unvalidated or unsanitized input reaching queries, shell commands, file paths, templates, redirects, or HTML (SQL/NoSQL/command injection, path traversal, XSS, open redirect, SSRF).
- **Authentication** — password storage, session and token handling (expiry, storage location, signing), login rate limiting, password reset flows.
- **Authorization** — endpoints and routes missing access checks, IDOR (object IDs not scoped to the current user), client-only permission checks, privilege escalation.
- **Forms** — missing CSRF protection, unsafe file uploads (type, size, storage location), mass assignment.
- **Data handling** — secrets or keys committed in code or config, sensitive data in logs or error responses, missing encryption for sensitive data, overly broad CORS, missing security headers.
- **Unsafe APIs** — `eval`, `dangerouslySetInnerHTML`/`v-html`, unsafe deserialization, weak crypto or random number generation.

For each finding, describe a concrete attack: specific input or request → specific exposure. Drop anything you cannot back with a scenario.

---

## 2. Accessibility and UI

**Goal:** Audit the screens for accessibility issues, including WCAG compliance, color contrast, keyboard navigation, semantic HTML, and screen reader compatibility.

If the project has no UI, return "No UI — skipped" and nothing else.

Check, starting with the most-used screens (home, auth, main flows, forms):

- **Semantic HTML** — clickable `div`/`span` instead of `button`/`a`, missing landmarks (`main`, `nav`), heading order, lists and tables built from `div`s.
- **Screen readers** — images without `alt`, icon-only buttons without accessible names, inputs without associated labels, misused or missing ARIA, status changes not announced (`aria-live`).
- **Keyboard navigation** — elements unreachable or unusable by keyboard, positive `tabindex`, focus outlines removed without replacement, modals without focus trap or Escape handling, missing skip link.
- **Color contrast** — text and UI colors below WCAG AA (4.5:1 normal text, 3:1 large text and UI components); information conveyed by color alone. Compute ratios from the actual color values in styles or theme tokens.
- **Forms** — errors not tied to fields (`aria-describedby`), required fields not indicated, no visible error text.
- **Other** — missing `lang` on `<html>`, zoom disabled in the viewport meta tag, motion without `prefers-reduced-motion` handling.

Cite the WCAG success criterion for each finding (e.g. 1.4.3, 2.1.1, 4.1.2).

---

## 3. Automated Tests

**Goal:** Identify missing test coverage. Focus on critical business logic, edge cases, and important user flows.

**Report only — do not write, add, or update any test.**

Check:

- **Current state** — test runner and config, where tests live, which modules have tests and which have none. If the suite can run without writing into the repository, you may run it to confirm it passes — but never with coverage enabled, since coverage tools write `coverage/`, `.nyc_output/`, `htmlcov/` or `.coverage` into the project. Infer coverage by reading.
- **Critical business logic without tests** — payments, pricing, permissions, data transformations, state machines, anything whose bug would cost money or data.
- **Missing edge cases in existing tests** — empty, null, boundary, and invalid inputs; error paths; concurrency and retries.
- **Important user flows without integration or end-to-end tests** — sign-up, login, checkout, the app's core flow.
- **Weak tests** — tests without meaningful assertions, skipped or disabled tests, tests that mock the very thing they claim to test.

For each finding, name the file and function lacking coverage and list the specific test cases that should exist.

---

## 4. Code Quality

**Goal:** Identify basic code quality improvements, such as duplicated variables and functions, unnecessary code repetition, inconsistent naming conventions, and opportunities to improve file and folder organization.

Check:

- **Duplication** — functions, constants, types, or logic copied across files that should be shared; magic values repeated instead of defined once.
- **Unnecessary repetition** — boilerplate that an existing helper in the codebase already covers.
- **Naming** — inconsistent conventions (casing, pluralization, file naming) relative to the project's dominant style; misleading names.
- **Organization** — files in the wrong folder, very large files mixing unrelated concerns, circular imports, inconsistent module structure.
- **Dead code** — unused exports, files, variables, and commented-out blocks.

Judge against the project's own conventions, not personal preference. Skip anything a formatter or linter already enforces.

---

## 5. Dependencies

**Goal:** Review all project dependencies. Identify outdated packages, available updates, known bugs, security vulnerabilities, and potential compatibility issues. Recommend updates where necessary.

**Report only — do not install, update, or remove anything.**

Check:

- **Vulnerabilities** — run the ecosystem's read-only audit if available (`npm audit --json`, `pnpm audit`, `yarn npm audit`, `pip-audit`, `bundle audit`, `cargo audit`, `govulncheck`). Note whether each vulnerable package is reachable from application code.
- **Outdated packages** — run the read-only outdated check (`npm outdated`, `pnpm outdated`, `pip list --outdated`, `bundle outdated`, `go list -m -u all`). Separate patch, minor, and major gaps.
- **Known bugs and deprecations** — deprecated or unmaintained packages, end-of-life runtimes (Node, Python, etc.).
- **Compatibility** — peer-dependency conflicts, mismatched versions of related packages (e.g. `react` vs `react-dom`, framework vs its plugins), runtime version vs `engines`.
- **Hygiene** — dependencies declared but unused, used but undeclared, dev-only packages in production dependencies, missing or out-of-sync lockfile.

For each update you recommend, give the current and target versions and note breaking changes for major bumps.

---

## Finding format

Return findings as a list, one block per finding, ordered by severity. Use the severity scale given in the prompt.

```text
- area: <Security | Accessibility and UI | Automated Tests | Code Quality | Dependencies>
  severity: <Critical | High | Medium | Low>
  title: <short title>
  location: <path:line — or package@version for dependencies>
  explanation: <one or two sentences: what is wrong and why it matters>
  recommendation: <one sentence: the fix to apply later>
```

End with one line summarizing what was examined (e.g. "Reviewed 42 route handlers, 3 auth middlewares, 12 forms"). If there are no findings, say so — do not invent any.
