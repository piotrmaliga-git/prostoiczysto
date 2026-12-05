# Testing

Use Vitest for unit and component tests and Playwright for browser-level E2E tests. Test key behavior and critical regressions; no numerical coverage percentage is required.

## Mutation testing

Use mutation testing to validate that unit and component tests detect meaningful changes in application behavior. Once the application and test tooling are scaffolded, run mutation tests on the relevant changed logic after the Vitest suite passes, prioritizing critical behavior such as language resolution, theme preferences, and form validation.

Review surviving mutants: add or improve tests for observable behavior that should have caught them, and document equivalent or otherwise non-actionable mutants. Report the results and unresolved survivors; do not treat a mutation score alone as proof of test quality or require a numerical threshold.

Tooling: evaluate Stryker with the Vitest runner in a time-boxed Stage 1 spike (`@stryker-mutator/core`, `@stryker-mutator/vitest-runner`, `stryker.config.json` with `testRunner: "vitest"`, `coverageAnalysis: "perTest"`, `mutate` limited to the language resolver, theme service and form validation; script `npm run mutation`). Use a plain Vitest config for mutation if the Angular unit-test builder is used for `npm test`. If it cannot run with zoneless component tests, restrict mutation to pure utilities and services and record the limitation. Ignore Stryker output folders in Git. Mutation runs as a pull-request CI gate after the unit tests (see [Technical requirements](./technical-requirements.md#pull-requests)) and at the Stage 5 gate. Keep it fast by limiting `mutate` to the critical files and using `--incremental` where supported.

Validate the integration rather than assuming a successful Stryker exit proves test quality:

- In the Stage 1 spike, use a small behavior-bearing example with a focused Vitest test. Verify the unmodified test passes, then introduce a deliberate behavior change in a disposable copy and verify that the test fails. Restore the original and confirm Stryker reports a corresponding mutant as killed by that test. Record the commands and results.
- As each critical feature is added, verify the mutation configuration selects its real source and tests, and inspect the report for generated mutants, killed mutants, survivors, and no-coverage results. Do not treat an empty target, zero executed tests, a failed initial test run, or a runner error as a successful validation. Review survivors and no-coverage results; improve meaningful behavioral tests or document why a mutant is equivalent or non-actionable.
- Prove that a deliberately failing initial test makes `npm run mutation` and its CI gate fail. When using incremental results, verify changes to tests and configuration invalidate affected results; otherwise run without incremental caching. Record any targets excluded by the zoneless fallback and do not claim those component tests were mutation-validated.

## Zoneless verification

- Confirm the client, server, and test configurations are zoneless and do not load `zone.js` or `zone.js/testing`; check the built browser output as well as configuration and dependencies.
- In zoneless component tests, verify asynchronous updates become visible through Angular's normal scheduling (for example, await `fixture.whenStable()` after an update rather than forcing `fixture.detectChanges()` afterward). Cover reactive form validation and submission states, as well as another asynchronous UI update.
- Verify SSR waits for any custom render-critical asynchronous work and that prerendered pages hydrate without mismatches or stability errors. Do not add artificial pending work to production solely for this test.

## Translation validation

Provide `npm run i18n:check` (a dependency-free Node script) that:

1. Extracts messages with `ng extract-i18n` to a temporary file and compares ids with `src/locale/messages.pl.xlf`.
2. Fails on missing, stale or duplicate ids and on empty targets.
3. Fails when a target equals its source, except for an allowlist of brand and machine names.
4. Reports `[PLACEHOLDER]` targets as warnings by default in Stages 2–5, including in the pull-request gate. With `--strict`, fail on any remaining `[PLACEHOLDER]` target. At Stage 6, change the required pull-request translation gate to `npm run i18n:check -- --strict` and use it as the release gate.

Also set `i18nMissingTranslation` to `error` in `angular.json`. Prove the check with a negative test (removing one Polish unit must fail it) and unit-test the parser against fixture XLIFF files.

## Sanity content verification

- Use deterministic fixtures to test content mapping, required Polish and English fields, numeric prices, image alt text, and rejection of missing or invalid content. Keep Angular XLIFF validation for application-owned UI messages.
- Build and prerender both locales from one fixture snapshot; verify edited content and prices appear in the correct locale and hydration has no mismatch. Test that a failed CMS fetch or invalid snapshot fails the content build instead of silently publishing fallback data.
- Once hosting and publishing are approved, verify an authenticated published-content webhook triggers a rebuild and that failed builds leave the previous deployment intact.

## Accessibility and performance automation

- Use `@axe-core/playwright` in a shared fixture with the `wcag2a`, `wcag2aa` and `wcag21aa` tags; any violation fails the test. Expose the suite as `npm run a11y`; it is a pull-request CI gate (see [Technical requirements](./technical-requirements.md#pull-requests)) and also runs locally at the Stage 3 and Stage 4 gates. Run the base page matrix for `/pl` and `/en`, light and dark themes, and mobile and desktop viewports. Add an open-state check when each interactive feature is implemented: mobile menu at Stage 4A, toast when the shared Toast is introduced in Stage 3 (and again when used by Contact in Stage 5), and lightbox only if it is implemented for release in Stage 4C. Do not block a stage on an unimplemented or explicitly deferred feature; record any unavailable state and cover it at the stage that introduces it. Exclusions need a reason recorded in the gate report, not in a code comment. Automated checks do not replace the manual keyboard, contrast and reduced-motion checks below.
- In Stage 6, make `@lhci/cli` a required pull-request gate against the production build served over HTTP for both `/pl` and `/en`. For each locale, assert accessibility and SEO at least 0.95, best practices at least 0.9, and CLS at most 0.1; report performance as a warning until a baseline exists. Collect three runs per locale and configure the aggregation explicitly; retain the reports for both locales even when an assertion fails.
- Verify the gate itself: a deliberately unreachable locale and a deliberately impossible assertion must each fail the check. Restore the real configuration and verify both locale reports identify the intended production pages. A server, collection, or missing-report error must fail the gate rather than produce a passing result.

## Traceability

| Requirement area | Unit/component | E2E | Other |
|---|---|---|---|
| Root language resolution | resolver util | `/` with seeded `localStorage` and browser locale | mutation |
| Direct route precedence | route test | `/pl` and `/en` with the opposite saved preference | |
| Language switch | switcher and hash | full navigation, hash, `lang`, storage | |
| Theme | service, toggle | reload persistence, no flash | axe both themes, mutation |
| Navigation and mobile menu | open, close, Escape, link, active-section state and `aria-current` | keyboard flow, scrolling to each section highlights its link (including Contact), click sets active link | axe |
| Machines, Pricing, Gallery, FAQ | content, links, alt text | section reachable and prerendered | Sanity content validation; `i18n:check` for UI labels |
| Contact | validation and states | Formspree mocked for success and error | mutation |
| SSR and hydration | — | console and hydration listener | `ngh` markers in HTML |
| SEO | SEO service | metadata per locale | sitemap, robots, Lighthouse |
| Temporary style alternatives | style selection | preview Style 1, Style 2, and Style 3 in both themes and viewport sizes | same content, behavior, and accessibility |
## Unit and component acceptance tests

Cover these behaviors:

- Polish and English route rendering with the correct page language.
- Root language resolution using saved preference, browser language, and Polish fallback.
- Root language resolution for `pl`, `pl-PL`, `en`, `en-US`, and unsupported browser locales.
- Direct `/pl` and `/en` rendering without redirecting to a saved or device-selected language.
- Language switching that performs a full-document navigation to the other localized output, preserves the current section hash, and updates `localStorage`; verify the destination document has the correct `<html lang>`.
- Theme defaults and persisted preferences, including `aria-pressed` and the theme attribute.
- Header navigation and mobile menu behavior, including link activation and Escape close.
- Pricing cards, machine cards, external machine links, and placeholder rendering.
- Gallery image alternatives and optional lightbox keyboard behavior.
- FAQ native accordion behavior.
- Contact form required fields, invalid values, loading state, success, and error notifications, including that notifications appear at the top center below the header and do not overlap the back-to-top button.
- Back-to-top visibility and keyboard activation.
- 404 route localization and return-home navigation.

## Querying template elements in component tests

- Add stable `data-testid` attributes to interactive elements that tests need to locate. Do not rely on styling classes or translated text as selectors.
- In each component test, group selectors in a local `util` object so test cases read as user actions and expectations.
- Use `fixture.debugElement.query(By.css(...))` when the test needs an Angular `DebugElement`; use `fixture.nativeElement.querySelector(...)` when it needs the actual DOM element or a nested rendered element.
- Include the test ID in the selector and return nullable elements where the DOM query can fail. Assert the element exists before interacting with it.

Example:

```ts
const util = {
  select(): DebugElement | null {
    return fixture.debugElement.query(By.css('[data-testid="model-select"]'));
  },
  selectTrigger(): HTMLElement | null {
    return fixture.nativeElement.querySelector(
      '[data-testid="model-select"] [data-pc-section="label"]'
    ) as HTMLElement | null;
  },
};
```

## Browser acceptance tests

The Playwright MCP server is available for interactive browser exploration when creating E2E tests. Its use is optional and does not replace automated Playwright test runs.

### Page Object Model

Organize E2E tests using the Page Object Model. Put route-level page objects in `e2e/pages/`, reusable interactive-region objects in `e2e/components/`, and shared Playwright fixtures in `e2e/fixtures/`. Keep scenario specs in `e2e/` and name them `*.spec.ts`.

- A page object represents a user-facing route or page, owns its page-level locators, and exposes meaningful user actions such as navigation or opening a menu.
- A component object is appropriate when an interactive region is reused or has enough behavior to justify encapsulation; do not create an object for every static element.
- Prefer accessible role, label, and other user-facing locators. Use stable `data-testid` attributes when semantic locators are unavailable or ambiguous; never couple selectors to styling classes or DOM structure.
- Keep assertions and scenario-specific expectations in the spec. Page and component objects may expose locators for those assertions, but must not hide test flows or contain application logic.
- Share objects and setup through Playwright fixtures when that improves consistency. Keep page objects isolated to the Playwright `Page` supplied for that test; do not share browser state between tests.
- Keep locale-specific expected copy in the spec. Page objects should use locale-independent selectors and accept route-specific inputs rather than duplicating objects for `/pl` and `/en`.

For example, a localized landing-page object can own its shared header object and route navigation, while the spec owns the expected content:

```ts
import type { Locator, Page } from '@playwright/test';

type Locale = 'pl' | 'en';

export class LandingPage {
  readonly heading: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByTestId('hero').getByRole('heading', { level: 1 });
  }

  async goto(locale: Locale): Promise<void> {
    await this.page.goto(`/${locale}`);
  }
}
```

```ts
import { expect, test } from '@playwright/test';
import { LandingPage } from './pages/landing-page';

test('renders the English landing page', async ({ page }) => {
  const landingPage = new LandingPage(page);

  await landingPage.goto('en');
  await expect(landingPage.heading).toBeVisible();
});
```

Verify:

- `/pl` and `/en` render the correct content and metadata.
- `/` redirects according to the saved preference or browser language.
- The English source locale and Polish XLIFF translation are both built and prerendered at `/en` and `/pl`, with the correct translated content and `<html lang>`.
- Switching language performs a full-document navigation to the other locale while preserving the current section hash and saved preference.
- Navigation smooth-scroll targets are reachable and section IDs exist.
- The mobile menu opens, closes, and remains keyboard operable.
- Theme and language preferences survive reload.
- The contact form displays validation and submission states without leaving an invalid submitted state behind.
- Key sections are present in prerendered HTML.
- The site has no hydration mismatch, console warning, or application stability error.
- Keyboard focus and visible focus states work for navigation, FAQ, modal/lightbox, and form controls.
- WCAG AA contrast and reduced-motion behavior are visually checked in dark and light themes.
- While the temporary alternatives exist, verify Style 1, Style 2, and Style 3 in both themes on mobile and desktop, and confirm the preview control is absent from production builds.

## Hydration checks

- In dev mode, verify hydration stats in the browser console on `/pl` and `/en`.
- Confirm prerendered HTML contains hydration markers (for example `ngh` attributes).
- Check for no hydration mismatch and no “Application remains unstable” (NG0506) errors.
- Use Angular DevTools hydration overlay to verify any deferred interactive island stays dehydrated until its trigger, then hydrates without visual jumps.
- Playwright must fail on console errors or hydration warnings.

See [SSR and hydration](./technical-requirements.md#ssr-and-hydration) for implementation constraints.
