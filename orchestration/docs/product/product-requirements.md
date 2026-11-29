# Product requirements

This document defines what the Prosto i Czysto landing page must contain and how its visitor-facing features behave. Technical implementation constraints live in [Technical requirements](../technical/technical-requirements.md).

## Business and audience

- Business: vinyl record cleaning and flattening warped records.
- Brand: **Prosto i Czysto** (shown as the uppercase wordmark `PROSTO I CZYSTO` per [Design and assets](./design-and-assets.md); the source text stays in normal case).
- Primary audience and language: Polish; English is the second language.
- During implementation, developer-facing source text and technical identifiers must remain in English.
- Use English as the source locale for Angular's built-in i18n for application-owned UI labels and messages. Mark template text for extraction and use `$localize` for localized TypeScript strings; provide Polish translations in the XLIFF catalog. Editable content is localized in Sanity instead.
- Do not ship untranslated English customer-facing copy on `/pl`, or untranslated Polish customer-facing copy on `/en`.
- Use clearly marked Lorem ipsum-style placeholders in Polish and English for all customer-facing marketing copy, including hero and section text, descriptions, and FAQ questions and answers. Do not invent final marketing wording.
- Keep supplied facts accurate, including business and machine names, prices, and form requirements. Functional UI labels and accessibility text must be clear and translated.

## Routes and navigation

- `/pl` and `/en`: the full landing page, prerendered as static HTML for each language.
- `/`: client-side language selection in this order:
  1. Language saved in `localStorage`.
  2. Browser/device language (`navigator.language`) if it indicates Polish or English.
  3. Polish otherwise.
- Polish device languages such as `pl` or `pl-PL` open `/pl`.
- English device languages such as `en` or `en-US` open `/en`.
- All other browser/device languages open `/pl` by default.
- Direct `/pl` and `/en` URLs always take precedence over the saved preference and device language.
- The prerendered root page cannot detect browser language. Include a lightweight client redirect and a `<noscript>` link to `/pl`; do not use an unconditional meta refresh that could override language selection.
- `**`: lazy-loaded, styled 404 page with a link back home. Localize it when the URL starts with `/pl` or `/en`; otherwise use Polish.
- Language switching performs a full-document navigation between the separately localized `/pl` and `/en` outputs, preserves the current hash/section, and saves the choice. Do not switch translations in-place inside the running app.
- Header navigation order: About, Machines, Gallery, Pricing, FAQ, Contact.
- The About section is written in the first person, about the owner personally. Its Polish navigation label and heading are `O mnie` (not `O nas`); the English label and heading are `About me`. Keep the section id `about`.

## Page sections

Keep the section order below. It follows the intended landing-page flow: hook, introduction, equipment, proof, price, answers, call to action, footer.

1. **Sticky header and hero**
   - Navigation links smooth-scroll to sections.
   - Active-section highlighting: the navigation link of the section currently in view (for example Contact) is visually highlighted and exposes `aria-current="true"`; only one link is active at a time and none is active while the hero is in view. Applies to the desktop navigation and the mobile menu. Highlighting follows both scrolling and link clicks, and the highlight is not conveyed by color alone (also use weight or an underline).
   - Accessible mobile hamburger menu; close it on link click and Escape.
   - Language switcher and theme toggle.
   - Primary CTA scrolls to Contact; secondary CTA scrolls to Pricing.
2. **About**
   - Use `orchestration/docs/images/photo_ex.jpg` as the temporary photo placeholder.
   - Include clearly marked Polish and English placeholder copy, written in the first person ("O mnie" / "About me"), not as a company ("O nas").
3. **Machines**
   - One card per machine, using `orchestration/docs/images/photo_ex.jpg` as the temporary photo placeholder, with name, translated placeholder description, and product link where available.
   - Cleaning:
     - HumminGuru NOVA Advanced Ultrasonic Vinyl Record Cleaner: <https://humminguru.com/products/humminguru-nova>
     - HumminGuru Water Dispenser (simplifies refilling water from the tank to the basin); no product URL supplied, so use a clearly marked placeholder constant.
   - Flattening:
     - ORB DF-01iA+ high-end vinyl record flattener; no product URL supplied, so use a clearly marked placeholder constant.
   - Keep machine names and URLs in one constants file; manage editable descriptions and images in Sanity.
   - External links use `target="_blank"` and `rel="noopener noreferrer"`. Render no link when a card has no URL.
   - Add Machines to navigation, translations, and JSON-LD/sitemap where relevant.
4. **Gallery**
   - Use responsive images sourced from `orchestration/docs/images/photo_ex.jpg` as temporary photo placeholders; do not create substitute photo illustrations.
   - Use responsive images, lazy loading, and meaningful translated alt text.
   - An optional lightbox may use the shared Modal and must support Escape, arrow-key navigation, focus trapping, and focus return to the trigger.
   - Gallery intentionally precedes Pricing: show results first, then price.
5. **Pricing**
   - Two cards: cleaning and flattening. There is no combo plan. Initial prices per record, in PLN, are:
     - Cleaning: **5 zł**
     - Flattening: **30 zł**
   - Each card has a CTA that scrolls to Contact.
6. **FAQ**
   - Accessible accordion with six clearly marked placeholder question/answer pairs in both languages. Cover service time, eligible records, suitable warps, handover or shipping, larger-batch discounts, and risks or guarantees.
   - Use the shared Accordion built on native `<details>`/`<summary>`. Only one open item at a time is optional.
   - Manage each FAQ question and answer in Sanity in both languages; do not duplicate this content in Angular i18n catalogs or TypeScript constants.
   - Add FAQ to navigation and translations; an `FAQPage` JSON-LD block is optional.
7. **Contact**
   - Form fields: name, email, message.
   - Validate the form and show success/error notifications.
8. **Footer**
   - Social media links are placeholders.

## Shared UI kit

There is no existing design-system library. Build a small internal kit in `src/app/shared/ui` before sections use it. Components must be standalone (`standalone: true` set explicitly), OnPush, accessible by default, and support `data-testid`. Every component in the kit uses the `pic-shared-` selector prefix (for example `pic-shared-button`), as defined in [Project architecture](../technical/architecture.md).

- Button: primary, secondary, and ghost variants; sizes; loading/disabled states; optional `<a>` rendering.
- Modal: focus trap, Escape to close, focus returns to trigger; reused by the gallery lightbox.
- Toast/Notification: service-driven, `role="status"` / `role="alert"`, auto-dismiss. Show it at the top center of the viewport, just below the sticky header, never in the bottom-right corner, which is reserved for the back-to-top button. It must not cover the header, the language or theme buttons, or the mobile menu, and it stays fully visible on mobile viewports (respect safe-area insets). Errors do not auto-dismiss until the user closes them or the problem is resolved.
- Card.
- SectionHeading.
- FormField: label, control, error, and `aria-describedby`.
- Icon.
- Accordion: native `<details>` / `<summary>`, used by FAQ.

All kit components must follow the hydration-safe rules in [Technical requirements](../technical/technical-requirements.md).

## Visitor-facing features

### Content management

- Use Sanity Studio as a trial CMS so the owner can edit and publish hero and section copy, machine descriptions and photos, gallery images and alt text, prices, and FAQ entries without editing code.
- Enter content separately in Polish and English; publishing does not translate it automatically. Start with the specified placeholders and prices, and allow the owner to update them.
- Published edits appear on the website after a successful rebuild and deployment, not instantly. Preview and production publishing depend on the eventual hosting setup.

### Internationalization

- Use Angular's built-in compile-time i18n for application-owned UI, with English as the source locale and Polish as a translated locale. Sanity supplies the localized editable content. Do not add a runtime translation library.
- Build and prerender separate localized outputs at `/en` and `/pl`; the language switcher navigates to the other output with a full document load.
- Language is determined by the URL (`/pl`, `/en`); `/` chooses automatically as specified above.
- Save the selected language in `localStorage`.
- Ensure each localized output has the correct `<html lang>` value and translated placeholder copy.

### Theme

- Dark and light themes; default to system preference.
- Manual toggle, with preference saved in `localStorage`.
- Prevent a flash of the wrong theme with a small inline script in `index.html` that sets the theme attribute on `<html>` before first paint. Keep it SSR- and hydration-safe.
- Meet WCAG AA contrast in both themes.

### Style comparison

- During implementation, provide three complete visual alternatives labeled **Style 1**, **Style 2**, and **Style 3** so the owner can compare them and choose one after implementation.
- Include a temporary development-only control to switch between the styles. Do not expose it in production.
- All three styles use the same content, section order, functionality, responsive behavior, and accessibility requirements. They differ only in visual treatment.
- Keep all three alternatives until the owner selects one. After selection, remove the unchosen styles and the temporary control.

### Contact form

- Submit to Formspree.
- Endpoint URL comes from environment config and initially uses `https://formspree.io/f/YOUR_FORM_ID`.
- Include a hidden honeypot field, a disabled/loading state while submitting, and clear error messages.
- README must explain that the owner needs to create the Formspree form and connect it to `prostoczystowinyle@gmail.com` in the dashboard. This email is currently unconfirmed and must remain an explicitly marked placeholder until it is verified.
- Show a clearly marked `[PLACEHOLDER]` privacy-notice line near the form, translated in both languages, stating that submitted data is processed by a third-party form service. The final privacy policy is a launch prerequisite.

### Back to top and responsive behavior

- The language switcher, theme toggle, and back-to-top button are circular buttons (see Circular utility buttons in the technical requirements).
- Fixed bottom-right back-to-top button appears after scrolling past the end of About; it smooth-scrolls and is keyboard accessible.
- Design mobile-first and work across screen sizes.
