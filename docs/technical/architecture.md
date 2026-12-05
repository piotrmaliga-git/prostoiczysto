# Project architecture

This document is the authoritative description of the repository structure, Angular application layers, responsibility boundaries, and dependencies.

Technical implementation constraints and runtime behavior are specified in [Technical requirements](./technical-requirements.md). Product behavior is specified in [Product requirements](../product/product-requirements.md).

## Textual project structure

The repository root contains project documentation, GitHub configuration, Git hooks, and the Angular application. The Angular application is scaffolded directly at the repository root, next to `.github/`, `.husky/`, and `docs/`, so that Husky, GitHub workflows, and tooling share one root. Do not create an application subdirectory. Preserve `docs/` throughout implementation. Application paths below are relative to the repository root.

```text
repository-root/
├── .github/
│   ├── agents/
│   │   ├── orchestrator.agent.md
│   │   └── executor.agent.md
│   ├── workflows/
│   └── PULL_REQUEST_TEMPLATE.md
├── docs/
│   ├── implementation-plan.md
│   ├── product/
│   │   ├── product-requirements.md
│   │   └── design-and-assets.md
│   ├── technical/
│   │   ├── architecture.md
│   │   ├── technical-requirements.md
│   │   └── testing.md
│   ├── images/
│   └── sanity-studio/
│       ├── schemaTypes/
│       ├── sanity.config.ts
│       └── package.json
├── .husky/
│   ├── pre-commit
│   └── commit-msg
├── e2e/
│   ├── components/
│   │   └── [Reusable UI component objects]
│   ├── fixtures/
│   │   └── [Playwright fixtures]
│   ├── pages/
│   │   └── [Page objects]
│   └── [Playwright spec files]
├── public/
│   ├── favicon.ico or favicon.svg
│   ├── robots.txt
│   └── sitemap.xml
├── src/
│   ├── app/
│   │   ├── pages/
│   │   ├── components/
│   │   ├── shared/
│   │   │   └── ui/
│   │   ├── routes/
│   │   ├── service/
│   │   ├── pipes/
│   │   └── utils/
│   │       ├── constants/
│   │       ├── enums/
│   │       ├── interfaces/
│   │       ├── translations/
│   │       └── types/
│   ├── assets/
│   │   ├── images/
│   │   └── fonts/
│   ├── locale/
│   │   ├── messages.xlf
│   │   └── messages.pl.xlf
│   ├── environments/
│   │   ├── environment.ts
│   │   └── environment.development.ts
│   ├── styles/
│   ├── index.html
│   ├── main.ts
│   ├── main.server.ts
│   └── server.ts
├── .gitignore
├── .nvmrc
├── README.md
├── angular.json
├── package.json
├── package-lock.json
├── commitlint.config.js
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.spec.json
├── vitest.config.ts
├── playwright.config.ts
└── vercel.json
```

The exact scaffold may place SSR and server configuration files in additional Angular-generated locations. Do not move or rename the application layers above unless a task explicitly updates this architecture. GitHub workflows run application commands from the repository root.

The separate `docs/sanity-studio/` package is the CMS editor, not the Angular application. Its setup and checks are documented in its README; its lockfile and dependencies are independent of the future root application.

## Folder responsibilities

### `src/app/pages/`

- Contains language-level route views and route composition.
- `/pl` and `/en` are landing-page views.
- `/` is the browser-language redirect route.
- `**` is the lazy-loaded, localized 404 route.
- A page composes sections and route-level services.
- A page must not own the reusable implementation of a section or shared control.

### `src/app/components/`

- Contains landing-page sections and feature-specific components.
- Intended sections are Header, Hero, About, Machines, Gallery, Pricing, FAQ, Contact, and Footer.
- Components may depend on shared UI, services, pipes, and utilities.
- Components must not depend on another page.

### `src/app/shared/ui/`

- Contains reusable, standalone (`standalone: true` set explicitly), OnPush presentation controls with no product-specific copy.
- Required controls are Button, Modal, Toast/Notification, Card, SectionHeading, FormField, Icon, and Accordion.
- Components must support `data-testid`, accessible defaults, and hydration-safe rendering.
- Every shared component uses the `pic-shared-` selector prefix (for example `pic-shared-button`, `pic-shared-modal`, `pic-shared-toast`, `pic-shared-icon`); its class name retains the shared designation (for example `SharedButtonComponent`). Enforce the selector convention so non-shared components cannot use the `pic-` prefix and shared components cannot omit `pic-shared-`.
- All other components, including the root, pages, and feature components, use Angular's `app-` selector prefix (for example `app-root`, `app-header`, `app-hero`, `app-contact`). Set the project prefix in `angular.json` to `app` and pass `--prefix app` to `ng new`; specify `pic-shared` explicitly when generating shared components.

### `src/app/routes/`

- Contains route definitions, route guards or resolvers, and lazy-loading configuration.
- Contains route-level metadata and redirects for `/`, `/pl`, `/en`, and `**`.

### `src/app/service/`

- Contains injectable application services.
- Intended responsibilities include notifications, theme, SEO/metadata, and contact submission. Locale is selected by the localized build and URL; do not add a service that swaps translation catalogs at runtime.
- Services must not contain standalone page markup or product copy.

### `src/app/pipes/`

- Contains pure presentation transforms only.

### `src/app/utils/`

- Contains all constants, enums, interfaces, types, and code-based translations used by components and services, not only reusable ones. Organize them into focused category folders:
  - `constants/` for constant values.
  - `enums/` for runtime enum declarations.
  - `interfaces/` for object contracts.
  - `translations/` for code-based localization helpers and messages.
  - `types/` for type aliases, unions, and other type declarations.
- Use TypeScript path aliases (`@pages`, `@components`, `@shared`, `@routes`, `@service`, `@pipes`, `@utils`, `@environments`) as defined in [Technical requirements](./technical-requirements.md) instead of deep relative imports.
- Keep each concern in a descriptive, dedicated file. Component and service files must not declare constants, module-level variables, enums, interfaces, types, or translations; they import them from here.
- Organize files inside each category folder by feature or topic, and keep utilities free of DOM and injectable-service dependencies.

### `src/app/utils/translations/`

- Contains pure translation helpers, localized constants, and locale-specific mappings needed by TypeScript code.
- Keep `$localize` messages and translation-selection logic out of component logic; components should consume helpers from this folder when they need code-generated localized text.
- Keep helpers free of component state, DOM access, and injectable services.
- Application-owned static template copy stays in templates marked with Angular `i18n`; editable localized content comes from Sanity rather than utilities or XLIFF.

### `src/assets/`

- Contains bundled application assets such as responsive copies of placeholder images. Fontsource supplies the selected fonts through npm packages; bundle their assets locally as described in [Technical requirements](./technical-requirements.md).
- Source assets remain in `docs/images/` and must not be edited in place as an implementation step.

### `src/locale/`

- Contains the catalogs for Angular's built-in i18n.
- English is the source locale. Extract marked template messages and `$localize` strings into `messages.xlf`; maintain Polish translations in `messages.pl.xlf`.
- Keep source code, component names, service names, technical identifiers, and test descriptions in English. Code contains no comments (see [Technical requirements](./technical-requirements.md#architecture-and-responsibility-boundaries)).
- Configure Angular's localized builds to emit the English source locale at `/en` and the Polish translation at `/pl`.
- Validate the Polish XLIFF catalog against the extracted English messages; do not maintain a parallel JSON dictionary or duplicate translated copy in TypeScript constants.
- Compile locale-specific messages into each output so server rendering and hydration use the same locale without a runtime translation loader.

### `src/environments/`

- Contains build environment configuration.
- `environment.ts` is the production environment configuration.
- `environment.development.ts` is the development environment override.
- The Formspree endpoint belongs in environment configuration and must not be hard-coded in a component or service.

### `src/styles/`

- Organize authored SCSS using the 7-1 pattern: `abstracts/` for variables, mixins, and functions; `base/` for resets and global defaults; `components/` for component styles; `layout/` for structural layout; `pages/` for page-specific global styles; `themes/` for theme and variant styles; and `vendors/` for vendor overrides. A `main.scss` entry point composes global partials using Sass `@use`/`@forward`; register it with the Angular build. Integrate the Fontsource package styles through the build without copying them into authored SCSS.
- Place the three temporary visual alternatives in separate, clearly named SCSS files under `src/styles/themes/variants/`; select them through a root style-variant attribute rather than duplicating application markup or components.
- Long component styles live here, not in the component: put them in a dedicated file such as `src/styles/components/<component-name>.scss` (mirroring the component name) and reference it from the component with `styleUrl`. Components keep only short inline or local styles (roughly 15 lines or fewer); never use a long inline `styles` array. Do not also include component-scoped files in `main.scss`; they are compiled by Angular through `styleUrl`. Intentionally global rules stay in the global entry styles.
- Use BEM names for custom classes, as defined in [Technical requirements](./technical-requirements.md); Tailwind and vendor classes retain their own naming.

### `public/`

- Contains files that must be served unchanged at the site root, including `robots.txt`, sitemap, and favicon.

### `e2e/`

- Contains Playwright browser tests organized around the Page Object Model (POM):
  - `pages/` holds objects for route-level pages.
  - `components/` holds objects for reusable interactive regions when shared behavior warrants one.
  - `fixtures/` composes and provides page objects or other shared test setup.
  - Spec files describe end-to-end scenarios and remain responsible for assertions.
- Page objects encapsulate locators and user-level actions, not application implementation details. Keep them focused; do not turn them into a second application layer or a home for test scenarios.

## Cross-layer dependency direction

- Pages depend on components and shared UI.
- Components and pages may use services, pipes, and utilities.
- Shared UI must not import from pages or feature components.
- Services must not import shared UI or page components unless a service is explicitly browser-behavior-specific and otherwise remains decoupled.
- Pipes and utilities must remain independent of page and component state.
- Keep noneditable product facts and machine names and URLs in one constants/data source. Sanity is the source of editable content; application-owned UI copy uses Angular i18n in templates or `$localize` in TypeScript. Do not duplicate content across components.
- XLIFF translation catalogs contain public translated messages only; never put environment secrets or deployment configuration in them.

## Application state and configuration

- Language is route-derived from `/pl` or `/en`; it must not be inferred globally outside the root redirect.
- Theme is initialized by the inline script and then managed by a theme service.
- Root `/` language resolution may read `localStorage` and `navigator.language`, but SSR and prerender must not assume those browser APIs exist.
- The language switch and theme toggle are the only visitor preferences that require persistence; both must have safe fallbacks.
- The Formspree endpoint belongs in environment configuration and is never hard-coded in a component.
- Machine names and URLs must be maintained in one data/constants source rather than duplicated in component markup. Editable descriptions, images, prices, and FAQ content come from the Sanity build snapshot; application-owned UI messages belong in Angular i18n.
