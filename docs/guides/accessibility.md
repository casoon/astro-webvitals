---
title: Accessibility checks
description: Two browser-side checks – the overlay scan and the dashboard page checks – and what they don't cover.
order: 3
---

The package has two independent checks. Both run in the browser against the rendered page. Neither is a WCAG audit or a conformance claim.

## Overlay scan

With `debug`, `checkAccessibility` defaults to `true` and the overlay's Accessibility tab lists findings of the [barrierlab](https://github.com/casoon/barrierlab) rule engine (`@casoon/a11y-browser` with `@casoon/a11y-wasm`), the same rules LiveAudit and the build checks use. `highlightAccessibility` outlines the affected elements on the page; it turns the scan on as well and works without the overlay.

```astro
<WebVitals
  debug={import.meta.env.DEV}
  checkAccessibility={true}
  highlightAccessibility={true}
/>
```

Each finding shows the rule, its outcome, the severity, the WCAG criteria and the element:

| Outcome | Meaning |
| --- | --- |
| Fail | The rule found a definite problem, e.g. `images/alt-missing`, `forms/label-missing`, `buttons/name-missing`. |
| Review | The rule cannot decide alone; a person has to look, e.g. `headings/skip-level`. |
| Untested | Needs a manual check, e.g. keyboard traps or the meaning of alt texts. It is never counted as a pass. |

The tab badge counts Fail and Review. A **Not run** section lists every rule that did not run, with the reason, so a missing result is never read as a pass.

The scan is the basic structural one. The rendering pass (computed styles, geometry, stylesheets) and the probes that touch the page (focus, paste, text spacing, media) are off: the rendering pass costs a multiple of the structural scan, and the probes change the page for a moment. The rules that depend on them, such as contrast, focus visibility and target size, are listed under Not run. Same-origin iframes are scanned; frames that cannot be inspected are noted there.

The engine and its WebAssembly (about 500 kB, 208 kB gzip) load on first use of the Accessibility tab, or at page load when `highlightAccessibility` is on, and only with these development options. Production pages load neither. Under a Content Security Policy, WebAssembly needs `'wasm-unsafe-eval'` in `script-src`. If loading fails, the tab says so and the page is not checked.

Highlighting adds a class to the affected elements. The scan itself runs with the highlights removed and applies them afterwards, so the engine reads an unchanged page. The overlay, the console dock and the Astro dev toolbar are not scanned.

The [scan example](../../../showcase/accessibility-scan/) shows its findings on a sample page.

Keep `checkAccessibility` and `highlightAccessibility` tied to development. In a production build they would load the overlay and the engine for visitors.

## Dashboard page checks

With `dashboard`, every page records a snapshot for the [local dashboard](../dashboard/). A failed check is either an **issue** – something browsers or assistive technology run into – or a **recommendation**, whose absence can be deliberate. A check that cannot be evaluated on the page is shown as information.

| Check | Passes when | Otherwise |
| --- | --- | --- |
| Title | exactly one non-empty `<title>` | issue |
| Description | exactly one non-empty `meta name="description"` | issue |
| Canonical | exactly one `link rel="canonical"` with an `href` | recommendation |
| Language | `<html lang>` is set | issue |
| H1 | exactly one `h1` | recommendation |
| Open Graph | `og:title`, `og:description` and `og:image` are present | recommendation |
| Skip link | a same-page link before the `main` landmark (`#main`, `#content` or any id) targets, contains or sits inside the `main` landmark | recommendation; not checked without a `main` landmark |
| Image alt | every `img` has an `alt` attribute | issue |
| Link text | every `a[href]` has text, `aria-label`, `aria-labelledby` or an image with `alt` | issue |
| Form labels | every control has a `<label>` or `aria-label`; input buttons are named by `value` or `alt`, submit and reset by default | issue |
| Structured data | informational; reports JSON-LD blocks that don't parse | issue |

These are text and attribute checks, not a semantic audit: an `alt` attribute can exist and still be useless.

See the [page checks example](../../../showcase/page-checks/).

## Use a real audit as well

Validate important pages with manual testing – keyboard, screen reader, zoom – and a dedicated tool such as axe. The two checks here catch common slips early; they don't replace either.
