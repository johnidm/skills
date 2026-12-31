# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Developers who install these agent skills and run them on their own codebases. For the framework audit report, the primary reader is the developer who ran the audit and is now working through its findings and fixing code (confirmed). Tech leads and stakeholders are not the primary reader.

## Product Purpose

`johnidm/skills` is a personal collection of independently installable agent skills, prefixed `iw2-` ("I want to"). `iw2-audit-framework` compares a project's installed framework version with the latest stable release, audits the code against official documentation, and writes one HTML report. The report succeeds when the developer can move from finding to fix without leaving it for anything but the official docs.

## Positioning

Every finding is tied to code that was actually read (`path:line`) and to official documentation, and is judged within the project's existing architecture.

## Operating Context

An agent fills `skills/iw2-audit-framework/references/report-template.html` and saves the result to `.iw2-framework-audit/<framework-slug>-audit.html` in the audited project. The developer opens it locally via `file://`, usually beside an editor, and may print it or save it as PDF.

## Capabilities and Constraints

- One standalone HTML file: inline CSS and JavaScript, no CDN links or runtime network dependencies.
- `{{PLACEHOLDER}}` tokens and `<!-- TEMPLATE: ... -->` comments are the contract with the agent that fills the report.
- Required content: executive summary, framework information, best practices assessment, findings, recommendations, references. It may be rearranged and combined, but none of it dropped (confirmed).
- Findings carry an ID (`F-01`), a priority (Critical, High, Medium, Low), a classification (Critical Issue, Best-Practice Recommendation, Optional Improvement), an area, `path:line` evidence, optional before/after code and official references.
- Findings can be filtered by priority, classification, area and text; `#finding-F-01` anchors must resolve.
- One light theme, with no theme toggle, on screen and in print (confirmed).

## Brand Commitments

- Audit report palette, exact values set by the user: `--bg #ffffff`, `--card #fafafa`, `--card-soft #f6f6f6`, `--border #e5e5e5`, `--text #111111`, `--muted #555555`, `--dim #666666`, `--accent #d13226`, `--accent-soft #fbe3e1`, `--on-accent #ffffff`. This replaces the earlier charcoal and amber brief.

## Evidence on Hand

No sample audit report exists in the repository. Any populated example is synthetic and must be labelled so.

## Product Principles

- Evidence before opinion: the file location and the official source stay next to the claim.
- The next fix is always obvious.
- Mandatory and optional work are never confused.
- The report is read-only and self-contained.
