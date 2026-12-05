# Implementation plan

This roadmap divides implementation into validated stages. The [product requirements](product/product-requirements.md), [design direction](product/design-and-assets.md), [architecture](technical/architecture.md), [technical requirements](technical/technical-requirements.md), and [testing strategy](technical/testing.md) remain the sources of truth.

## Working agreement

- The Orchestrator defines a bounded task and its acceptance criteria, delegates implementation to Executor, and reviews the result and validation evidence.
- Complete each stage's gate before starting dependent work. Report the exact checks and results, unresolved placeholders, and blockers; do not mark a gate passed if a check was skipped or failed.
- Update the relevant status as work progresses. A stage may be split into smaller tasks, each with focused validation.
- Keep unconfirmed business details as marked placeholders. Do not copy reference-site branding or invent customer-facing facts.
- Commit small and often with `commit-changes`: after each logical implementation step that passes its checks (several commits per task are expected), so the history reads clearly step by step; do not batch steps into one commit. Pushes and pull requests require a separate user request.
- Spec first with OpenSpec: see [OpenSpec process](#openspec-process). Changes are created at stage start, not in advance.
- Follow the task breakdown, handoff template, and gate evidence rules below.

## Status

The application has not yet been scaffolded. All stages below are pending.

- **Sanity CMS:** a separate Studio trial and bilingual schema exist in `docs/sanity-studio/`. A real Sanity project, dataset, editor access, Angular integration, and publishing workflow are still pending.
- **Icons:** Lucide is the planned library, but it has not been installed or integrated into the Angular application.

### 1. Foundation — pending

Scaffold the Angular application directly at the repository root (preserving `.github/` and `docs/`), not in a subdirectory. Set up the documented runtime and npm versions, lockfile, SSR-capable build, Oxlint, Oxfmt, Vitest, Playwright, and local Husky hooks with Commitlint.

**Gate:** OpenSpec is initialized with project-scoped skills, their discovery is verified in the target agent runtime, and the Stage 1 change validates strictly; the application builds; lint and format checks pass; the test runners can execute a focused smoke test; the local pre-commit and commit-msg hooks enforce the documented checks. Record the commands and results.

### 2. Rendering and languages — pending

Implement localized `/pl` and `/en` outputs, root language selection, the localized 404, SSR, and hydration according to the product and technical requirements.

**Gate:** Both localized outputs build and prerender with the correct language; direct routes and root selection behave as specified; focused tests pass and browser checks show no hydration errors.

### 3. Design foundation — pending

Establish responsive layout, the brand-based light and dark themes, and the shared UI kit before page sections depend on it. Preserve accessible and hydration-safe behavior.

**Gate:** Relevant component tests pass; keyboard behavior, contrast, reduced motion, and responsive presentation are checked in both themes.

### 4. Landing-page sections — pending

Build the documented page sections in small groups, using the specified placeholder content and assets. Validate each group before adding dependent work.

**Gate:** The required sections and navigation appear in the correct order on both localized routes; focused tests and responsive browser checks pass for each group.

### 5. Interactive behavior — pending

Complete and verify navigation, preferences, contact submission, and other required interactions, coordinating with earlier stages where these behaviors are introduced.

**Gate:** Unit and E2E tests cover successful and error states, keyboard behavior, and persisted preferences. Run focused mutation testing for relevant critical logic and review surviving mutants as described in the testing strategy.

### 6. Release readiness — pending

Complete SEO, accessibility, translation validation, CI workflows, documentation, and remaining regression checks. Keep deployment and unconfirmed business details within the documented boundaries.

**Gate:** The documented build, lint, formatting, translation, accessibility (axe), unit, mutation (Stryker), E2E, and Lighthouse gates pass; SSR, hydration, accessibility, and SEO acceptance checks are reviewed; remaining launch prerequisites and placeholders are reported.

## Stage task breakdown

Quality gate (QG) = `npm run build`, `npm run lint`, `npm run format:check`, `npm test` from the repository root. Add `npm run i18n:check` after Stage 2 and `npm run e2e` once the first E2E test exists; add `npm run a11y` once the first axe test exists (Stage 3). Tasks run in order unless the independent lanes below have their prerequisites and ownership boundaries established. Validate each lane and integrate its changes before its dependents or stage gate.

### Stage 1 tasks

**Prerequisite — OpenSpec:** If `openspec/` is absent, first delegate the bounded OpenSpec bootstrap task described in the [OpenSpec process](#openspec-process) to Executor. Inspect the initialized files and verified skill discovery, then delegate creation and strict validation of the Stage 1 change before implementation.

1. **Scaffold:** non-interactive `ng new` flags (standalone, zoneless, SSR, `--prefix app`, `--style scss`); pinned Node/npm in `.nvmrc`, `engines`, and `packageManager`. Configure and verify zoneless client, server, and test environments as specified in [Technical requirements](technical/technical-requirements.md#zoneless-change-detection). Add a root `.gitignore` containing `node_modules/`, `dist/`, `.angular/`, `.stryker-tmp/`, `reports/`, `coverage/`, `playwright-report/`, `test-results/`, `.env`, `.env.*`, `!.env.example`, `__pycache__/`, `.pytest_cache/` and `.DS_Store`. Check: build; `npm ci` from a clean clone; application files live at the repository root, with `.github/` and `docs/` preserved (use `ng new` into a temporary directory and move files if needed).
   Before committing the scaffold, review the generated files and bring them into compliance: explicitly set `standalone: true` on components, directives and pipes; replace any component `host` property with the documented host bindings or listeners without changing behavior; and remove generated comments under the code-comment rule. Preserve required tool directives as described in the technical requirements and verify the resulting application builds. Once Oxlint is configured in the tooling task, sort generated imports and verify lint and format.
2. **Tooling:** Oxlint (with the `sort-imports` rule enabled as an error), Oxfmt, Tailwind, SCSS 7-1 structure, TypeScript path aliases (`@pages`, `@components`, `@shared`, `@routes`, `@service`, `@pipes`, `@utils`, `@environments`) and scripts. Check lint and format; verify the Angular build applies both a Tailwind utility and a custom SCSS rule; prove an alias resolves in build, Vitest, and SSR; prove that an unsorted import fails lint; record what Oxlint/Oxfmt cover in Angular templates (`@if`, `@for`, `i18n`). Do not add ESLint or Prettier.
3. **Test runners:** Vitest smoke test, Playwright config and smoke test. For the Stryker spike, temporarily configure `mutate` to target the spike's behavior-bearing example (not the not-yet-implemented application files); verify that the unmodified test passes and a deliberate behavior change fails and is reported as a killed mutant (see [Testing](technical/testing.md#mutation-testing)). Record commands, results, and limits. Do not enable the mutation CI gate for the temporary target. Replace it with the critical application files before enabling the Stage 5 mutation gate.
4. **Hooks:** Husky pre-commit and commit-msg configured at the Git root (`.husky/` and `prepare` script in the root `package.json`). Prove on a temporary branch that a lint error is rejected, a non-conventional message is rejected, and a valid commit passes.
5. **CI skeleton:** `.github/workflows/` pull-request workflow running from the repository root (`npm ci`, `cache-dependency-path: package-lock.json`) with build, lint, format check and unit tests as sequential gates. Add a push-to-`main` workflow with sequential build, unit and E2E checks against the same revision and lockfile, including browser setup and production serving; validate its triggers and failure propagation. Preserve the existing PR agent and skill evaluator self-tests and Studio checks; the evaluator self-tests do not execute agent scenarios. Each later stage adds its gate (`i18n:check` in Stage 2, `a11y` in Stage 3, E2E with the first E2E test, mutation in Stage 5); Stage 6 adds the required Lighthouse gate and finalizes the full documented pipeline. No deployment step.

### Stage 2 tasks

1. **Localized builds:** English source at `/en`, Polish at `/pl`, both prerendered. Check `<html lang>` and `ngh` markers in the built output.
2. **Root resolution:** pure resolver plus redirect and `<noscript>` link. The localized build does not emit `/`, so a generated root page or host rewrite is required. Unit-test saved preference, `pl`, `pl-PL`, `en`, `en-US`, an unsupported locale, and a missing locale; SSR must not touch browser APIs.
3. **Localized 404:** lazy `**` route; one 404 per locale and a Polish fallback.
4. **i18n tooling:** `i18n:extract` and `i18n:check` (see [Testing](technical/testing.md#translation-validation)).
5. **Hydration baseline:** a shared Playwright fixture failing on console errors, hydration warnings and NG0506; prove it fails on a forced error.
6. **Sanity CMS integration:** the standalone Studio and bilingual schema are already in `docs/sanity-studio/`; create the owner-managed project and dataset and verify editor sign-in and publishing. Connect the Angular application to a validated published-content snapshot for both prerendering and hydration, and test with deterministic fixtures. Production publishing requires approved hosting and deployment.

### Stage 3 tasks

1. **Tokens and themes:** CSS variables from the business-card palette, deliberately designed light and dark, inline no-flash script touching only `<html>`; bundle the selected Fontsource typefaces. Check reload with a persisted theme, AA contrast, and font loading for Polish and English.
2. **Theme service:** signals-based, SSR-safe, `aria-pressed`. Unit tests for system default, persisted preference, toggle.
3. **Icon library:** install the compatible stable `@lucide/angular` package for standard interface icons. Use custom SVG for the logo or distinctive vinyl artwork.
4. **UI kit:** Button, Card, SectionHeading and Icon may be built independently once their token and interface contracts are agreed and the Icon library is installed; schedule FormField, Accordion, Toast and Modal only after their actual shared-control dependencies are ready. Integrate Lucide through the shared Icon component; verify standalone, zoneless SSR and hydration, and localized accessible names on icon-only controls. One spec per control; Modal covers focus trap, Escape and focus return; Toast covers roles.
5. **Dependency rules:** a lint or script check that `shared/ui` imports nothing from pages or components; prove it fails on a violating import.

### Stage 4 tasks (each group has its own mini-gate)

- **4A Header and Hero:** navigation order, smooth scroll, mobile menu, language switcher, theme toggle, skip link, CSS-only record animation.
- **4B About and Machines:** machine names and URLs in one constants file, editable descriptions and images in Sanity; external link attributes; no link without a URL.
- **4C Gallery and Pricing:** responsive lazy images with translated alt text; 5 zł and 30 zł; two pricing cards only, no combo; lightbox per open question 2.
- **4D FAQ and Footer:** six placeholder pairs per language in native `<details>`; placeholder social links.

Per group: component specs, E2E reaching each section id, section content present in prerendered HTML, `i18n:check`, and axe on mobile and desktop in both themes and locales. Extend axe open-state coverage only for interactive features implemented by that group; do not require a deferred or out-of-scope feature. Attach Playwright screenshots (390 px and 1440 px, both themes and locales) to the gate report as review evidence; there is no pixel-diff gate until a baseline exists.

After shared UI, page composition and the content contracts are ready, groups 4B, 4C and 4D may proceed in parallel with separate file ownership. Coordinate their shared section registration and navigation with 4A through a single integration task; run any mini-gate checks requiring the assembled page after integration.

### Stage 5 tasks

1. **Contact form:** unit tests for required, invalid email, loading, success, error and honeypot; E2E with Formspree mocked at the network layer, never a real request. Include a `[PLACEHOLDER]` privacy-notice line near the form (visitor data goes to Formspree), translated in both locales.
2. **Back to top:** unit and E2E keyboard activation.
3. **Preferences:** E2E that theme and language survive reload.
4. **Mutation run:** on the language resolver, theme service and form validation; verify target and test selection, review survivors and no-coverage results, and record exclusions and evidence as described in [Testing](technical/testing.md#mutation-testing).

Contact and Back to top may proceed independently after their shared UI dependencies are ready. Run preference E2E only after the relevant controls exist, and mutation testing only after the targeted behavior and tests are integrated.

### Stage 6 tasks

SEO service and metadata, sitemap, robots, favicon; README (Formspree setup, Sanity editor and publishing setup, hosting prerequisites, any `ngSkipHydration` use); CI workflows running from the repository root with `cache-dependency-path: package-lock.json`; full regression, strict translation validation, axe and Lighthouse reports; list of remaining placeholders and launch prerequisites (including the privacy policy). At this stage, upgrade the pull-request translation gate to `npm run i18n:check -- --strict`. Configure and verify the Sanity publish-to-rebuild workflow only after production hosting and deployment are approved. Security headers in `vercel.json` (CSP allowing the inline theme script by hash, `X-Content-Type-Options`, `Referrer-Policy`); verify the no-flash theme script still works under the CSP.

## Decisions

Defaults chosen while the user was unavailable; change them here before the affected stage.

- **Gate review:** Orchestrator plus an independent read-only review of the stage diff before a gate is declared passed.
- **Placeholder marker:** non-final copy starts with `[PLACEHOLDER]` in each language; non-copy placeholders (URLs, email, social links) use constants named with a `PLACEHOLDER_` prefix (no comment; the prefix is the marker).
- **Accessibility and performance automation, mutation tool, Vercel previews:** see [Testing](technical/testing.md) and [Technical requirements](technical/technical-requirements.md#preview-deployments).
- **Production hosting:** undecided; no auto-deploy workflow without separate approval. Stage 2 stays host-agnostic: a generated root page plus `vercel.json` for previews, with the rewrite rules any other static host would need documented in the README.
- **Definition of done:** a task is done only when each item is evidenced in the gate report (a skipped check means not done): acceptance criteria marked met/unmet; the quality gate passed; new behavior has a meaningful test and bug fixes a regression test; SSR safety (guarded browser APIs, `ngh` markers); i18n markers with Polish translated or `[PLACEHOLDER]`; accessibility (roles, keyboard, focus, reduced motion) checked for touched UI; dependency direction respected; no invented business facts; Orchestrator re-ran the checks and inspected the diff.
- **Defaults applied while the user was unavailable:** lightbox is deferred from the first release (Modal is still built); logo is recreated as SVG from the business card; the independent stage reviewer is the read-only `code-review` agent.

## Open questions

Ask once, consolidated, in the planning phase of the stage that needs the answer.

1. **Stage 2:** production hosting for the root page and per-locale 404 (previews use Vercel).
2. **Stage 4:** is the lightbox in scope for the first release?
3. **Stage 6:** are the domain, DNS and contact email confirmed?
4. **Stage 3:** is a vector logo available, or should the mark be recreated from the business card?

## Agent reading map

Agents carry no project facts; they read these documents for the kind of work.

- Always: [README](../README.md) (map and precedence) and this plan (process, gates, templates, definition of done).
- Structure and placement of code: [architecture](technical/architecture.md).
- Stack, code rules (standalone, OnPush, zoneless, no comments, constants and translations in `utils/`, aliases, Oxlint/Oxfmt, no ESLint/Prettier), SSR, hydration, i18n, CI, SEO: [technical requirements](technical/technical-requirements.md).
- Visitor-facing behavior, business facts, sections, shared UI kit: [product requirements](product/product-requirements.md).
- Visual direction, assets and the shared placeholder image: [design and assets](product/design-and-assets.md).
- Tests, mutation, translation, accessibility and performance checks: [testing](technical/testing.md).
- The Angular application lives at the repository root; preserve `.github/` and `docs/`.

## OpenSpec process

1. **Bootstrap (only when `openspec/` is absent):** Orchestrator gives Executor a separate, bounded bootstrap handoff before any stage specification task. Executor runs `openspec init --tools github-copilot --scope project` (on Windows, use the installed CLI or `npx.cmd --yes @fission-ai/openspec@2.3.0 init --tools github-copilot --scope project`), reviews generated files without overwriting existing project customizations, adds the project context and rules to `openspec/config.yaml` (docs are the source of truth; specs describe behavior only; each change ends with its stage gate), and links OpenSpec from the README. The handoff scope is limited to generated OpenSpec setup files, project-scoped skills, `openspec/config.yaml`, and the README link. Executor reports the CLI version, changed files, initialization result, and target-runtime skill-discovery result; Orchestrator inspects these before starting a stage specification task. Commit the setup so the process does not depend on user-level skills. Verify that the target runtime discovers the generated skills (currently under `.agents/skills/`); restart or refresh it if required and report a blocker if discovery fails.
2. At the start of each stage, one Executor specification task creates a single change in `openspec/changes/<stage-name>/` by transferring only that stage's requirements from these docs: `proposal.md`, `specs/<capability>/spec.md` (behavior and scenarios only, each traceable to a source doc), `design.md` (technical decisions), `tasks.md` (specification, implementation and gate tasks).
3. Validate with `openspec validate <change> --strict`; the Orchestrator inspects it before implementation. Commit the specification separately.
4. Implement from the change with `openspec-apply-change`, ticking tasks as checks pass.
5. After the stage gate passes, archive with `openspec-archive-change`.
6. The docs remain authoritative; do not duplicate them beyond what the specs need, and never invent business facts.

## Orchestration rules

- Exploration: no user questions; record unknowns. Planning: consolidated essential questions only.
- Create a dependency-aware plan for substantial implementation work before delegating: include the prerequisites, independent lanes, integration, and validation/gate tasks. Use the session's native plan or progress tools when available and update statuses from observed results; if unavailable, report progress and blockers in the conversation. Do not claim that a particular app tab updated without verifying it.
- In the Copilot app, select **Plan** mode (or use `/plan`) before an implementation request to review the plan before execution. Ask the agent to track its progress with the native session tools available in that run. GitHub [documents Plan mode](https://docs.github.com/en/copilot/how-tos/github-copilot-app/agent-sessions#choosing-a-session-mode), but does not document a guaranteed way to synchronize task statuses with the Plan tab; visibility and updates depend on the session's capabilities.
- One Executor handoff per task; independent tasks may have concurrent Executors. Assign exclusive file ownership, including tests and generated outputs. Use isolated workspaces where available, with an explicit base revision and integration method; in a shared workspace serialize Git writes, dependency installs, shared build outputs and edits to shared files. Integrate routes, shared APIs, package manifests, lockfiles, translations and common test configuration in one coordinated task after the relevant lanes finish. Serialize work if these boundaries cannot be maintained.
- The Orchestrator inspects each diff and re-runs the task checks; at most two correction cycles per task, counted across Executor and Orchestrator. Recheck the integrated result before declaring a gate passed. Keep stage prerequisites and CI gates sequential as specified in [Technical requirements](technical/technical-requirements.md#github-actions-cicd).
- After a stage's tasks, run the full gate, collect evidence, and get the independent review. Fix findings within the cycle limit.
- Orchestrator may use `branch-naming` at the start of a stage and reports the action. When renaming through the Copilot app, pass only the kebab-case description accepted by the app tool; use `<type>/<description>` only for branches created or renamed directly with Git. Executor uses `commit-changes` after checks pass; Orchestrator does not commit. `push-changes` (requires a successful `npm run build`) and `pull-request-description` still need an explicit user request.
- The agent definitions pin specific models; if one is unavailable, report it instead of substituting silently.

### Executor handoff template

```text
Outcome and reason:
Acceptance criteria (observable):
In scope (paths) / Out of scope:
Prerequisites / Exclusive files and outputs / Shared resources / Integration owner and method:
Source docs and findings (exact paths):
Constraints: standalone (`standalone: true` explicit), OnPush, zoneless, SSR/hydration safe, a11y, i18n markers, Vitest, Oxlint/Oxfmt, no ESLint/Prettier
Checks to run (exact commands) and known baseline:
Confirmed decisions / Unresolved questions (do not guess):
Correction cycle: n of 2
Report format: status; changed files; criteria met/unmet; commands and results; blockers; follow-up
```

### Gate evidence report

```text
Stage / task:
Revision and Node/npm versions:
Commands run -> result, in order:
Skipped checks and why (a skip means the gate is not passed):
Manual checks (viewport, theme, locale, keyboard) and findings:
Independent review findings and resolution:
Placeholders still open:
Correction cycles used:
```

## Risks to watch

- The localized build emits only `/en` and `/pl`: `/` and the per-locale 404 need explicit handling.
- Scaffolding at the repository root may overwrite or conflict with existing files (`README.md`, `.gitignore`); merge them deliberately.
- Oxlint and Oxfmt may not fully cover Angular templates.
- The "fail on console errors" E2E rule conflicts with the placeholder Formspree URL unless the request is mocked.
- Hydration console checks need the dev or SSR build; production builds do not log them.
- Stryker's Vitest runner needs a plain Vitest config and may not run zoneless component tests; fallback is a separate plain-Vitest config for pure logic only, with the limitation recorded.
- Oxfmt/Oxlint may not cover Angular templates; record the actual coverage in Stage 1 and rely on strict template compilation and `i18n:check` for the rest.
- Merge-to-main skips lint, translations, axe, mutation and Lighthouse by design; the preceding pull request already gates them.
- `LocalBusiness` JSON-LD needs address, phone and email; keep them as `PLACEHOLDER_` constants and report them as launch prerequisites.

## Skills

Orchestrator may use `branch-naming` when starting a stage; Executor uses `commit-changes` after a task passes its checks. `push-changes` is only for an explicit request and after a successful `npm run build`; `pull-request-description` is only for an explicit request, at the end of a stage using the gate evidence report. Use the project skills [`e2e`](../.github/skills/playwright/e2e/SKILL.md) for E2E work and [`screenshot-evidence`](../.github/skills/playwright/screenshot-evidence/SKILL.md) for visual evidence. The `playwright-explore-website` and `playwright-generate-test` skills are optional interactive aids; automated Playwright runs remain the evidence and tests follow the repository's `e2e/` structure.
