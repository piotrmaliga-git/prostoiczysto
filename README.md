# Prosto i Czysto — project overview

This is the repository-level entry point and source map for the Prosto i Czysto landing-page project. Project orchestration documentation belongs in `docs/`, while the Angular application is generated directly at the repository root (alongside `.github/` and `.husky/`), not in a subdirectory.

## Start here

The site promotes vinyl record cleaning and flattening. Polish is the primary language and English is the second. Use marked placeholder copy for all marketing text; do not invent final customer-facing wording.

### Product and business documentation

- [Product requirements](docs/product/product-requirements.md) — Business facts, routes, page sections, shared UI kit, and visitor-facing features.
- [Design and assets](docs/product/design-and-assets.md) — Visual direction and source-image guidance.
### Technical documentation

- [Implementation plan](docs/implementation-plan.md) — Stages, validation gates, and implementation status.
- [Project architecture](docs/technical/architecture.md) — Repository structure, Angular layers, responsibilities, and dependency direction.
- [Technical requirements](docs/technical/technical-requirements.md) — Stack, SSR/hydration, CI/CD, SEO, and accessibility.
- [Testing](docs/technical/testing.md) — Key unit, component, browser, and hydration acceptance checks.
- [Sanity Studio trial](docs/sanity-studio/README.md) — Separate CMS editor setup; website integration is not yet implemented.

### Development agents

- [Orchestrator](.github/agents/orchestrator.agent.md) — Coordinates implementation requests and passes a self-contained task context to Executor.
- [Executor](.github/agents/executor.agent.md) — Implements the approved scope and returns changes and validation evidence.
- [Playwright E2E skill](.github/skills/playwright/e2e/SKILL.md) — Project-specific browser test and Page Object Model workflow.
- [Screenshot evidence skill](.github/skills/playwright/screenshot-evidence/SKILL.md) — Responsive visual review and stage-gate capture workflow.
- [Skill evaluations](tests/skills/README.md) — Isolated scenarios and evidence checks for the project skills.
- [Agent evaluations](tests/agents/README.md) — Isolated scenarios and evidence checks for Orchestrator and Executor.

## Operating rules

- On Windows PowerShell, if execution policy blocks `npm.ps1` or `npx.ps1`, use `npm.cmd` or `npx.cmd` respectively (for example, `npm.cmd run build`); do not change the execution policy. The documented `npm` commands remain the equivalent commands for other shells and CI.
- Use the technical architecture as the implementation authority for the Angular stack, SSR, hydration, SEO, accessibility, and tooling.
- Pull requests run build, Oxlint/Oxfmt lint and format checks, translation validation, accessibility (axe), unit, mutation (Stryker), E2E, and Lighthouse checks as sequential gates. Merges to `main` run build, unit, and E2E checks sequentially. Any failed gate stops the pipeline. The CI workflow is created in Stage 1 with build, lint, format and unit gates and gains each remaining gate in the stage that introduces it.
- Make implementation decisions in small, independently verifiable steps.
- Do not ask the user questions during exploration. Record missing information for planning, where essential scope or material decisions can be asked in a consolidated set. If implementation reveals a detail that needs verification, return it to Orchestrator to investigate project sources and patterns, and consult the user only if an essential decision remains; do not guess. Pause only affected work until it receives verified guidance.
- Run relevant build, lint, unit, and browser checks after changes.
- If something is ambiguous or an asset is missing or unreadable, do not guess silently: preserve the relevant placeholder and record it only in the designated product or technical document.
- Keep the implementation simple, follow Angular conventions, separate responsibilities appropriately, and prefer maintainable solutions over unnecessary complexity.
- Keep source code and developer-facing identifiers in English. English is the Angular i18n source locale: mark application-owned UI template copy with Angular's built-in i18n and TypeScript strings with `$localize`, then maintain the extracted Polish XLIFF translations in `src/locale/`. Editable content is localized separately in Sanity.
- Direct `/pl` and `/en` routes determine the displayed language. On `/`, match Polish or English device browser languages and fall back to Polish for unsupported locales.

## Precedence

- The textual project structure in [Project architecture](docs/technical/architecture.md) wins for folder structure and layering.
- The written product and technical requirements win for behavior.
- If a relevant detail is not confirmed, preserve it as a placeholder in the relevant product or technical document.
- Keep each requirement in its designated document and link to it instead of duplicating it elsewhere.

## Source assets

Source assets are in `docs/images/`:

- `docs/images/prosto_i_czysto_wizytówka.png` — source of truth for brand colors and logo/brand mark; website inspiration links in [Design and assets](docs/product/design-and-assets.md) inform layout and UX patterns, not colors.
- `docs/images/photo_ex.jpg` — shared placeholder image for the About, Machines, and Gallery page sections until final photos are available.

See [Design and assets](docs/product/design-and-assets.md) for how to use them in the app.
