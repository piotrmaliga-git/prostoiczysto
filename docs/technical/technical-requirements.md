# Technical requirements

This document defines the application's technical constraints and cross-cutting requirements. Project structure and responsibility boundaries are documented separately in [Project architecture](./architecture.md). Key test behaviors are documented separately in [Testing](./testing.md). Visitor-facing behavior is specified in [Product requirements](../product/product-requirements.md).

Unless stated otherwise, application paths in this document are relative to the repository root.

## Stack and engineering constraints

- At scaffold time, use the latest stable Node.js LTS release and latest stable compatible npm release. Record the exact versions in the repository's runtime/package-manager configuration and use those same versions in CI.
- Use npm and npm scripts. Commit the lockfile and use `npm ci` in CI.
- For libraries and tooling without a specified version, select the latest stable release compatible with the rest of the stack at scaffold time. Pin resolved dependency versions in `package.json` and `package-lock.json`; CI must use the lockfile.
- Use the latest stable Angular at scaffold time, with fully standalone components.
- Set `standalone: true` explicitly in the decorator of every component, directive, and pipe, even where the Angular version defaults to it. Do not create `NgModule`s. Standalone components import their own dependencies.
- Do not use the `host` property in `@Component` decorators. When host bindings or event listeners are necessary, use `@HostBinding` or `@HostListener` instead.
- Build a genuinely zoneless app: do not rely on Zone.js-based change detection, and use the zoneless setup supported by the pinned Angular version. Use `ChangeDetectionStrategy.OnPush` on every component.
- Use Angular Signals as the default model for application and UI state: use `signal` for writable state and `computed` for derived state. Keep `effect` for necessary imperative side effects. This is signals-first, not signals-only: use RxJS where stream-based APIs or asynchronous flows fit better, and use Angular's supported interop APIs when signals and observables need to work together.
- Use Angular's new control flow (`@if`, `@for`, `@switch`).
- Use Angular SSR with prerendering of `/pl` and `/en`.
- Angular hydration is required. Use incremental hydration selectively, as described below.
- Use lazy-loaded routes.
- Author application styles in SCSS, not plain CSS files. Scaffold with `--style scss` and organize styles using the 7-1 pattern in [Project architecture](./architecture.md).
- Name custom classes using BEM: `block`, `block__element`, and `block--modifier` (or `block__element--modifier`). Use meaningful, lowercase hyphenated names and keep selectors shallow. Tailwind utility classes and framework-provided classes are not custom BEM classes.
- Use the latest stable Tailwind CSS at scaffold time alongside SCSS and CSS custom properties for runtime theming. Follow the Angular integration guidance for the installed versions; verify the combined build because Tailwind v4 does not generally recommend Sass preprocessing. Do not rely on Tailwind directives in component SCSS without verifying support.
- Use the third-party Fontsource npm packages `@fontsource/manrope` and `@fontsource/inter` for the typefaces selected in [Design and assets](../product/design-and-assets.md#visual-direction). Pin package versions and bundle the font assets locally; load only needed weights and character subsets (including Latin and Latin Extended for Polish), with suitable fallback fonts and `font-display: swap`. Library-provided CSS may be consumed by the build; do not author application styles as CSS files. Verify font loading and Polish and English characters in both localized builds.
- Do not write long styles inside a component. Move them to the `src/styles/` folder as defined in [Project architecture](./architecture.md); keep only short rules local to a component.
- Implement the three temporary visual alternatives as styles, not duplicated application markup or behavior. Keep the development-only style preview control out of production builds. Preserve the same server and initial client render for hydration; only apply a selected style after hydration.
- Use Angular's built-in compile-time i18n with `@angular/localize`. Do not add Transloco or another runtime translation library.
- Use Vitest for unit/component tests and Playwright for E2E tests; see [Testing](./testing.md).
- Follow Angular conventions and [Project architecture](./architecture.md). Run application commands from the repository root.
- Use TypeScript path aliases defined in `tsconfig.json` (`compilerOptions.paths`, with `baseUrl` set to `src`), one per top-level folder under `src/app/`, and import through them instead of deep relative paths:
  - `@pages/*` -> `app/pages/*`
  - `@components/*` -> `app/components/*`
  - `@shared/*` -> `app/shared/*`
  - `@routes/*` -> `app/routes/*`
  - `@service/*` -> `app/service/*`
  - `@pipes/*` -> `app/pipes/*`
  - `@utils/*` -> `app/utils/*` (for example `@utils/constants/...`, `@utils/enums/...`, `@utils/interfaces/...`, `@utils/translations/...`, `@utils/types/...`)
  - `@environments/*` -> `environments/*`
- Do not define an alias named `@types`, because it collides with the `@types/*` scope of installed type packages. Do not use `../` imports that leave the current feature folder; same-folder `./` imports are allowed. Keep the aliases consistent in `tsconfig.app.json`, `tsconfig.spec.json`, the Vitest configuration, and the Playwright configuration where those tools import application code; verify the build, tests, and SSR server resolve them.
- Use Oxlint for linting and Oxfmt for formatting. They are separate Oxc tools: `npm run lint` runs `oxlint`, and `npm run format:check` runs `oxfmt --check`. Do not install or configure ESLint or Prettier.
- Enable Oxlint's `sort-imports` rule as an error in the Oxlint configuration so imports are properly sorted. Configure it for sorting only: `ignoreCase: true`, `allowSeparatedGroups: false`, and no blank lines or comment-delimited groups between imports; sort import declarations and the named members within each import alphabetically. Verify at scaffold time that the installed Oxlint version supports the rule and options, and record the exact configuration in the Stage 1 gate report; the lint gate must fail on an unsorted import.
- Guard browser-only API calls (`localStorage`, `window`, `document`, `matchMedia`, `IntersectionObserver`) with `isPlatformBrowser` or `afterNextRender`, so SSR/prerender does not break.
- Do not use `ng new` interactive prompts; pass all flags explicitly for a reproducible scaffold, including `--prefix app`. Reserve `pic-shared-` selectors for shared components as defined in [Project architecture](./architecture.md).

## Architecture and responsibility boundaries

- Keep page sections, shared UI, route configuration, services, pipes, utilities, localization, and styles in the layers defined in [Project architecture](./architecture.md).
- Keep product facts and visitor-facing requirements in [Product requirements](../product/product-requirements.md); keep technical implementation constraints in this document.
- Keep uncertain business details as clearly marked placeholders. Do not invent prices, contact details, marketing copy, or other business facts.
- Prefer simple, maintainable Angular patterns and avoid introducing abstractions without a demonstrated need.
- Component and service files contain only the class and its logic. Do not declare constants, module-level variables, enums, interfaces, types, or translations (including `$localize` messages and translation cases) inside any component or service file, whether they are reusable or used by that one file only. Put every such declaration in its own descriptive file under the matching `src/app/utils/` category folder (`constants/`, `enums/`, `interfaces/`, `types/`, `translations/`) and import it. Only the state the class itself needs (injected dependencies, signals, inputs, outputs, and local variables inside methods) stays in the class.
- No comments in code: do not write comments in TypeScript, HTML templates, SCSS/CSS, scripts, or configuration files that allow them. Express intent through clear names and small functions instead. Remove comments generated by scaffolding or tools. Tool-required directives (for example a `// @ts-expect-error` or a linter directive) are avoided; if one is unavoidable, report it to Orchestrator. This does not apply to Markdown documentation.

## Sanity CMS trial

- Use Sanity Studio and the free plan as the initial CMS trial. Configure schemas for the editable content listed in [Product requirements](../product/product-requirements.md#content-management), including required Polish and English fields, image alt text, and numeric PLN prices. Keep application-owned UI translations in Angular XLIFF, not Sanity.
- Use the published content perspective and the uncached Sanity API for builds. Fetch and validate one content snapshot before building; use that same snapshot for prerendering and the initial client render to preserve hydration. Do not embed credentials in browser bundles, the repository, or published content; the free plan uses a public dataset, which must contain public website content only.
- Validate required content and both languages before publishing the build. Missing content, invalid prices, or API failures must fail the content build with a clear error rather than silently publishing stale or untranslated content. Use explicit local fixtures for development and CI tests; do not silently substitute them for production content.
- A published content change should trigger a rebuild of both locales and deployment only once production hosting and a separate deployment workflow are approved. Protect and verify any webhook endpoint using the chosen hosting provider's supported authentication; exclude draft edits. A failed build must leave the previous deployment intact.
- Document project setup, editor access, the publication workflow, configuration, free-plan limits, and recovery from failed builds in the README when implemented. Creating the Sanity project, dataset, editor accounts, and production webhook requires the owner's account and hosting setup.

## Zoneless change detection

Follow the [Angular zoneless guide](https://angular.dev/guide/zoneless) for the pinned Angular version. The application's standalone architecture uses `bootstrapApplication`, not the `AppModule`/`bootstrapModule` example.

- Register `provideZonelessChangeDetection()` from `@angular/core` in the shared application configuration used by standalone client and server bootstraps. Angular 21 and later default to zoneless, but this explicit provider makes the requirement clear. Do not register `provideZoneChangeDetection()`.
- Remove `zone.js` and `zone.js/testing` from application and test polyfills and imports, and remove the `zone.js` dependency when it is no longer needed. Verify the pinned Angular and tooling versions support this configuration.
- Notify Angular of view updates through supported mechanisms such as template-read signals, bound listeners, `AsyncPipe`, or `ChangeDetectorRef.markForCheck()`. In particular, reactive form model updates do not automatically schedule change detection: connect form observables to a notification or expose template state through signals.
- Do not rely on `NgZone.onMicrotaskEmpty`, `onUnstable`, `onStable`, or `isStable` to schedule work; use appropriate render hooks such as `afterNextRender` instead.
- For custom asynchronous work that must finish before SSR serialization, use `PendingTasks` or `pendingUntilEvent` as appropriate. Do not wrap work already tracked by Angular without a reason, and ensure tasks are released on error.
- Run component tests with zoneless change detection and test observable asynchronous UI updates without forcing change detection after the update. Verify prerendering and hydration as well as browser interactions.

## SSR and hydration

The prerendered HTML for `/pl` and `/en` must be reused by the browser without DOM recreation, flicker, or layout shift. Use incremental hydration only for components that provide substantial interactivity or downloadable JavaScript; do not defer static sections merely because they appear below the fold.

Read before implementation:

- <https://angular.dev/guide/hydration>
- <https://angular.dev/guide/incremental-hydration>

### Setup and stability

- Configure `provideClientHydration()` in the client application and verify SSR configuration against the selected Angular version.
- Use Angular's documented defaults for incremental hydration and event replay; do not add redundant providers or opt-outs.
- Keep `preserveWhitespaces` at its default (`false`) in browser and server TypeScript configuration.
- Hydration waits for application stability. Avoid startup timers, unresolved promises, and pending microtasks. Use CSS, not JavaScript timers, for continuous animation.
- Set up scroll reveal and other browser-only behavior inside `afterNextRender`. Keep content visible by default if JavaScript or the observer is unavailable.

### Incremental hydration

The landing page is mostly static. Keep sections eager unless a specific interactive component has a meaningful hydration cost that justifies deferral.

| Section/component | Strategy |
|---|---|
| Header and hero | Eager |
| About | Eager |
| Machines | Eager |
| Gallery | Eager |
| Optional lightbox overlay | May be deferred and hydrated on first interaction if its separate bundle cost justifies it |
| Pricing | Eager |
| FAQ | Eager; native `<details>`/`<summary>` needs no JavaScript |
| Contact form | Eager |
| Footer | Eager |

Rules:

- Do not defer whole sections in the initial implementation.
- If the optional lightbox is implemented, defer only its overlay, not the Gallery section or its images.
- Every `@defer` block needs a minimal `@placeholder`.
- Keep every `<section id="...">` wrapper outside a `@defer` block so navigation targets and section content remain server-rendered.
- Do not use nested `@defer`, `hydrate when`, or `hydrate never` unless a later requirement justifies them.
- Nothing outside an optional lightbox may depend on it. Navigation, back-to-top, theme, and language switching stay outside.

### Hydration-safe implementation

- No direct DOM mutation in components: avoid `innerHTML`/`outerHTML`, `appendChild`, `document.querySelector` mutations, or node movement. Use Angular templates, bindings, and `Renderer2`.
- Modal and lightbox content must render through Angular (for example `@if` or native `<dialog>`); do not append nodes to `document.body` manually.
- Server and client must produce the same initial output. Do not branch templates on browser-only state.
- Browser-derived state (theme, scroll position, hover) may change only after hydration and must not change the first render.
- Render both theme icons; CSS switches visibility using the `<html>` `data-theme` attribute set by the inline no-flash script.
- Language comes from the URL, so server and client render the same text.
- Use valid HTML: no `<div>` inside `<p>`, no nested links, and explicit `<tbody>` in tables.
- The inline theme script may modify attributes on `<html>` only, never content inside the Angular root.
- DOM-touching third-party scripts load only after hydration via `afterNextRender`. Prefer no third-party scripts.
- `ngSkipHydration` is a last resort; target zero uses. Document any use and how to remove it in the README.
- Set title, meta, canonical, hreflang, and JSON-LD through Angular `Title`/`Meta` services or an SEO service during SSR, not template `innerHTML`.

### Active navigation section

- Determine the active section with a single `IntersectionObserver` over the `<section id="...">` elements, created only in the browser (`afterNextRender`) and disconnected on destroy. Use a root margin that accounts for the sticky header height so a section becomes active when it occupies the area just below the header.
- Keep the active id in a signal. The server and first client render have no active link, so hydration output stays identical; the state changes only after hydration.
- Bind `aria-current="true"` and an active CSS class on the matching link. Style the active state in both themes with sufficient contrast and a non-color cue.
- Clicking a link sets the active link immediately; the observer must not make it flicker through intermediate sections during smooth scrolling. Under `prefers-reduced-motion`, the behavior is the same without animation.
- Contact, as the last section, must become active when it is reached even if it is shorter than the viewport.

### Circular utility buttons

The language switcher, the theme mode switcher, and the back-to-top (scroll to top) button are circular icon buttons:

- Use a perfect circle: equal `width` and `height` with `border-radius: 50%`. Do not use pills, rounded rectangles, or square buttons.
- Use one shared size token and one shared style (border, background, hover, focus-visible, and pressed states) for all three so they look consistent in both themes and at all breakpoints.
- The touch target is at least 44x44 CSS px, with a visible `:focus-visible` indicator that follows the circle.
- Each has an accessible name through `aria-label` (localized) because the button shows only an icon or short code. The language switcher indicates the target language (for example `PL`/`EN`) and the current language through accessible text, not color alone.
- Implement them as shared UI components (`pic-shared-` selector prefix, for example `pic-shared-language-switcher`, `pic-shared-theme-toggle`, `pic-shared-back-to-top`) or shared styles, not three separate copies.

### Internationalization and hydration

- Use English as the Angular source locale. Mark static template messages with Angular's built-in `i18n` attributes/blocks. When TypeScript must produce localized text, keep `$localize` messages and any translation-selection logic in pure helpers under `src/app/utils/translations/`, not in component logic; components should consume those helpers.
- Extract English source messages to `src/locale/messages.xlf` and maintain Polish translations in `src/locale/messages.pl.xlf`.
- Configure Angular localized builds so the English source locale is emitted at `/en` and the Polish translation at `/pl`. Prerender both outputs and verify the paths and SSR behavior against the selected Angular CLI version.
- Language switching performs a full-document navigation to the other localized output; do not try to change the compiled locale in-place. Preserve the current hash and the saved language preference as specified in Product requirements.
- Set the correct `<html lang>` value in each localized output. The URL determines the locale, so server rendering and hydration use the same translated messages.
- Fail the build or translation-validation gate when a Polish message is missing or duplicated; keep the XLIFF catalog synchronized with extracted source messages.
- A direct `/pl` or `/en` route is authoritative. The root `/` route may read the saved preference and `navigator.language` only after confirming browser APIs are available.
- Match Polish device locale values by primary language code (`pl`) and English values by primary language code (`en`). Unknown, unsupported, or missing browser locale values fall back to Polish.
- Enable Angular's `withI18nSupport()` alongside hydration for built-in i18n template blocks. Do not add a parallel runtime translation system.

## GitHub Actions CI/CD

GitHub Actions workflows must use the exact Node.js and npm versions recorded in the repository runtime/package-manager configuration. Use `npm ci`, cache the npm dependency cache, and fail on warnings, errors, or failed assertions relevant to the pipeline.

Run gates sequentially: a gate starts only after the previous gate passes, and any failure stops the pipeline.

### Workflow readability

- Give every workflow a clear `name` and a short comment-free description of its purpose through descriptive naming: the workflow `name` states what it checks (for example `PR Frontend check`), and `run-name` may add the pull request or branch context.
- Give every job a human-readable `name` (for example `Build`, `Lint & format`, `Check translations`, `Unit tests`, `E2E tests`, `Mutation tests`) and chain jobs with `needs` in the gate order above.
- Give every step a descriptive `name` that states what it does (for example `Checkout repository`, `Setup Node.js`, `Install dependencies`, `Install Playwright browser`); never leave a step unnamed, including steps with `run` or `uses`.
- Name multi-line script steps by their intent (for example `Check duplicate translation keys (XLF)`). Move scripts longer than a few lines into a file under `scripts/` and call it from the step, so the workflow stays readable.
- Set `defaults.run.working-directory` once per job instead of repeating paths, and keep the Node.js version, cache settings, and setup steps identical across jobs; extract repeated setup into a composite action under `.github/actions/` when it is used by more than two jobs.
- Allow manual runs with `workflow_dispatch` alongside the `pull_request` trigger.
- Workflow files are YAML configuration: the no-comments rule applies, so readability comes from names, not comments.

### Local Git hooks

When the application and package manifest are scaffolded, configure Husky (`.husky/` at the repository root) to install Git hooks from the root package. The `pre-commit` hook must run `npm run lint` and `npm run format:check`, blocking the commit if either fails. Formatting is checked, not automatically changed.

The `commit-msg` hook must run Commitlint against the proposed commit message as described below. These hooks are local commit-time checks and do not replace the pull-request CI gates.

### Commit message linting

Use Commitlint with `@commitlint/config-conventional` and this configuration:

```js
module.exports = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'type-enum': [
      2,
      'always',
      [
        'feat',
        'fix',
        'docs',
        'style',
        'refactor',
        'perf',
        'test',
        'build',
        'ci',
        'chore',
        'revert',
      ],
    ],
    'header-max-length': [2, 'always', 200],
  },
};
```

When the application and package manifest are scaffolded, add Commitlint and `@commitlint/config-conventional` as development dependencies. Configure Commitlint as a local Git `commit-msg` hook so it validates each commit message before the commit is created. This is a local commit-time check, not a separate pull-request CI gate.

### Pull requests

Run these checks sequentially for pull requests targeting the main branch:

1. **Build** — install dependencies and produce a complete Angular SSR/prerender build. Stop on dependency installation, compilation, prerendering, or build failure.
2. **Lint and format** — run `npm run lint` and `npm run format:check` (Oxlint and Oxfmt). Do not install or configure ESLint or Prettier.
3. **Check translations** — validate the Polish XLIFF catalog against the extracted English source messages. Stop on missing, stale, duplicate, empty, or source-identical translations (except the documented allowlist). In Stages 2–5, report `[PLACEHOLDER]` targets as warnings in the pull-request gate so planned placeholder copy can pass. At Stage 6, update the required pull-request gate to `npm run i18n:check -- --strict` and fail if any remain.
4. **Check accessibility** — run the axe Playwright suite (`npm run a11y`) against the production build for `/pl` and `/en`, both themes, and mobile and desktop viewports. Stop on any WCAG 2 A/AA violation.
5. **Unit tests** — run the focused Vitest suite for application behavior.
6. **Mutation tests** — run `npm run mutation` (Stryker) on the critical logic listed in [Testing](./testing.md#mutation-testing). Stop if the run fails or the initial test run fails; survivors are reported, not failed on, because no score threshold is required.
7. **E2E tests** — run Playwright for `/pl` and `/en`; fail on a failed user-flow test, console error, or hydration warning.
8. **Lighthouse** — run the Lighthouse CI checks for both localized production pages and enforce the assertions in [Testing](./testing.md#accessibility-and-performance-automation). Collection errors, missing locale reports, and failed required assertions fail the gate; performance remains a warning.

Run every gate against the same source revision and dependency lockfile. Upload build, test, axe, mutation, Playwright, and Lighthouse reports when a gate fails; always upload the Stryker HTML report and Lighthouse reports for both locales when available.

### Merge to main

Run these checks sequentially on merges to the main branch:

1. **Build** — reproduce the production SSR/prerender build.
2. **Unit tests** — run the focused Vitest suite.
3. **E2E tests** — run Playwright against the production build and fail on a failed user-flow test, console error, or hydration warning.

Upload build and test artifacts when a gate fails. Do not deploy automatically unless a separate deployment workflow and hosting configuration are added and approved.

## Preview deployments

Vercel is used for first-look preview deployments only; production hosting, domain and DNS remain undecided, and no auto-deploy workflow is added without separate approval.

- Keep the Vercel Root Directory at the repository root, install with `npm ci`, build with `npm run build`, and serve the static prerendered output containing `en/` and `pl/` (confirm the exact path at scaffold time). Do not add a Node SSR function.
- Add `vercel.json` with `cleanUrls`, a rule serving the generated root page for `/`, and a catch-all serving the Polish `404.html`, with `/en/*` serving the English one.
- Send `X-Robots-Tag: noindex` on non-production hosts. Keep canonical, hreflang and sitemap on the planned production origin.
- Run read-only Playwright smoke tests against a preview with `PLAYWRIGHT_BASE_URL` (routes, section ids, language switch, theme, no console errors). Previews do not replace the CI gates.

## SEO

- Planned production canonical origin: `https://www.prostoiczysto.pl`. Domain registration, DNS configuration, and hosting setup remain prerequisites to launch.
- Use `https://prostoiczysto.pl` as the non-canonical host and redirect it to `https://www.prostoiczysto.pl`. Redirect HTTP requests to HTTPS for both hostnames.
- Configure a valid TLS certificate covering both `www.prostoiczysto.pl` and `prostoiczysto.pl`; do not launch without working HTTPS on both names, including the apex-to-www redirect.
- Use the planned canonical origin consistently in canonical URLs, `hreflang`, sitemap, Open Graph metadata, and JSON-LD. Keep the hosting provider and its DNS records unspecified until deployment hosting is selected.
- Use semantic `header`, `nav`, `main`, `section`, and `footer`; one `h1`; and a logical heading order.
- Provide per-language title and meta description, Open Graph, and Twitter tags.
- Provide canonical URLs per language plus `hreflang` (`pl`, `en`, `x-default`) on both pages, using the planned production origin above.
- Add `LocalBusiness` JSON-LD with placeholder address/contact details. `FAQPage` from FAQ data is optional; markup must be valid, and FAQ rich results are not guaranteed.
- Provide `sitemap.xml` for `/pl` and `/en` with alternates, `robots.txt`, and favicon.
- All section content, including content in any deferred interactive island, must be present in prerendered HTML.

## Accessibility

- Provide a skip-to-content link and visible focus states.
- Set menu ARIA (`aria-expanded`, `aria-controls`); use toast roles (`role="status"` / `role="alert"`); announce form errors and associate them with fields.
- Form fields need labels and `aria-describedby` for errors.
- Support full keyboard navigation and `prefers-reduced-motion`.
- Scroll-triggered animations must respect reduced motion and not interfere with navigation, hydration, or access to section content.
- Translate alt text for all images, including Machines.
- FAQ uses real `<summary>` controls, operable with Enter/Space and with visible focus.

See [Testing](./testing.md) for acceptance checks covering SEO, accessibility, and hydration behavior.
