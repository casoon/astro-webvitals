# Changelog

All notable changes to @casoon/astro-webvitals will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.8.0] - 2026-12-28

### Added

- **Reporting:** reports carry the Astro route pattern of the page as `route` (e.g. `/blog/[slug]`), so an endpoint can group metrics per template. Needs Astro 5 or later. Details: [Group by route](https://casoon.github.io/astro-webvitals/docs/guides/endpoint/#group-by-route).

## [0.7.0] - 2026-12-27

### Changed

- **Debug overlay:** the Accessibility tab runs the barrierlab rule engine (`@casoon/a11y-browser`) instead of five hand-written checks. Findings show rule, outcome, severity and element; rules that did not run are listed with the reason, never as passed. The engine and its WebAssembly load lazily in the overlay only.
- **Debug overlay:** the Structured Data section checks JSON-LD with the web-checks rules (`@casoon/structured-data-wasm`): per block types, missing required and recommended properties, vocabulary issues, repeated types and retired rich results. The WebAssembly loads lazily in the overlay only.
- **Pages:** the project site uses the current shared theme (0.30.4).
- **Pages:** the footer links the matching CASOON service page.
- **Pages:** the live demo notes that CLS only comes from Chrome and Edge and that a page loaded from the cache has no TTFB.
- **Contributors:** development uses Node 22 (`.nvmrc`, `volta.json`), `CONTRIBUTING.md` is short and points to the documentation, and unused files (`test.html`, `.prettierrc`, `.npmignore`, `.claude`) are gone.

### Fixed

- **Accessibility:** `highlightAccessibility` works on its own; it turns on the scan and outlines the findings without `debug`.
- **Consent:** after consent is withdrawn, `webvitals:metric` is no longer dispatched, and a report whose request fails later is not queued for retry.
- **Dashboard:** page checks appear for pages opened with a query string or fragment; they are stored under the same URL as the metrics.
- **Dashboard:** a link such as `#100%` no longer stops the page checks, submit and other named input buttons count as labelled, and links inside `main` are not taken for a skip link.
- **Dashboard:** the sitemap pass follows a sitemap index to its pages instead of opening the XML file.
- **Debug overlay:** logging circular objects, BigInt values or objects with throwing getters no longer throws in the page, and errors show their message and stack instead of `{}`.
- **Debug overlay:** the console dock counts its logs and copies the line you clicked, also beyond 150 entries.
- **Debug overlay:** INP is listed once, metrics the browser cannot measure say "Not supported" instead of showing a value, and `alt=""` is not reported as missing.
- **Debug overlay:** the SEO tab stops its periodic requests while the overlay is collapsed.
- **Documentation:** the WebAssembly checks in the overlay need `'wasm-unsafe-eval'` under a Content Security Policy.
- **Reporting:** the `LOAD` timing is reported; it was read before the browser had set it.

## [0.6.1] - 2026-12-09

### Changed

- **Dashboard:** an empty dashboard says in plain words how it fills up, and both the empty view and the header link back to the page you came from on the same site.
- **Pages:** the project site uses the current shared theme (0.23.2).
- **Pages:** the live demo guides through three steps, remembers consent for the browser session and adds a sample page with deliberate problems; the start-page dashboard screenshot shows exactly that flow.

### Fixed

- **Dashboard:** primary buttons meet 4.5:1 contrast in the dark theme.

## [0.6.0] - 2026-11-24

### Added

- **Dashboard:** `webVitalsDashboard({ sitemapPass: false })` hides **Run sitemap pass** on sites where not every page renders the component. Details: [Dashboard options](https://casoon.github.io/astro-webvitals/docs/reference/options/#webvitalsdashboard-options).

### Changed

- **Pages:** the dashboard screenshot on the start page shows two pages of this site instead of local test pages.
- **Pages:** the live demo records into a live dashboard and links it.

### Fixed

- **Dashboard:** the "needs improvement" colour meets 4.5:1 contrast in the light theme.

## [0.5.1] - 2026-11-23

### Changed

- **Pages:** the project site uses the current shared theme (0.17.0).
- **Pages:** the start page links the live demo from the hero, shows screenshots of 0.5.0 and states what is tested (Astro 7), how duplicates are dropped and what the dashboard records.

### Fixed

- **Dashboard:** an incomplete last row of metric tiles no longer leaves a grey block beside it.


## [0.5.0] - 2026-11-23

### Breaking

- **Reporting:** reports carry the page URL as origin and path only, without query string and fragment, and no user agent; opt back in with `fullUrl` and `includeUserAgent`. See [What is sent](https://casoon.github.io/astro-webvitals/docs/guides/privacy/#what-is-sent).
- **Reporting:** each request is one report for one page with a `reportId` that stays the same across retries, and every metric carries its `url`. The retry queue moved to a new storage key; entries of the old queue are discarded. See [Payload](https://casoon.github.io/astro-webvitals/docs/guides/endpoint/#payload).

### Added

- **Consent:** `setWebVitalsConsent()` from `@casoon/astro-webvitals/consent` grants or withdraws consent at runtime; with `consent={false}` collection starts once consent is given, and withdrawing it stops collection and deletes buffered and queued reports. See [Consent at runtime](https://casoon.github.io/astro-webvitals/docs/guides/privacy/#consent-at-runtime).
- **Consent:** `respectDnt` also honours Global Privacy Control.
- **Dashboard:** metric cards show the 75th percentile and the number of loads once a route has two or more.
- **Dashboard:** page checks distinguish issues from recommendations and from checks that could not be evaluated.
- **Project page:** a [live demo](https://casoon.github.io/astro-webvitals/demo/) runs the component in the page and shows every report it sends.

### Changed

- **Reporting:** reports are sent with `fetch` while the page is visible and with `sendBeacon` only when it is hidden, so failed responses can be detected. See [Delivery](https://casoon.github.io/astro-webvitals/docs/guides/endpoint/#delivery).
- **Reporting:** with `retryFailedMetrics`, only temporary failures (network error, HTTP 408, 429, 5xx) are retried, with backoff and at most three attempts; other rejected reports are dropped. See [Reliable delivery](https://casoon.github.io/astro-webvitals/docs/guides/diagnostics/#reliable-delivery).
- **ClientRouter:** after each navigation the component applies the props of the new page, re-checks consent and moves the debug overlay and console dock onto the new page.
- **Dependencies:** `web-vitals` 6.2.3.
- **Contributors:** `prepublishOnly` runs the tests as well; Biome, Vitest, jsdom and Astro updated.
- **Pages:** the project site uses the current shared theme (0.16.4).
- **Project page:** the start page shows real captures of the local dashboard and the debug overlay and a diagram of the way from a page load to your endpoint; the endpoint code and the component output moved to the [documentation](https://casoon.github.io/astro-webvitals/docs/getting-started/quickstart/) and the [showcase](https://casoon.github.io/astro-webvitals/showcase/).
- **Project page:** the footer follows the page's language instead of a hardcoded German, and the start page now carries a release teaser and an FAQ (theme 0.11.1).

### Deprecated

- **Component:** `smartDetection` has no effect and will be removed in 1.0.

### Fixed

- **Reporting:** HTTP error responses were treated as delivered; a retry rebuilt the report from the page open at that time, so old metrics could be attributed to the wrong page and session.
- **Reporting:** metrics measured before a ClientRouter navigation were reported with the URL of the page navigated to; they now belong to the page that was loaded.
- **ClientRouter:** props of later pages were ignored and the debug overlay disappeared after the first navigation.
- **Debug overlay:** the header showed a different performance score than the ring ([#9](https://github.com/casoon/astro-webvitals/issues/9)); both now use the Web Vitals ratings only.
- **Dashboard:** no horizontal overflow at a 400 px viewport ([#9](https://github.com/casoon/astro-webvitals/issues/9)).
- **Dashboard:** the skip-link check accepts any same-page link into the `main` landmark, such as `#content`, not only `#main`.
- **Dashboard:** the sitemap pass reads `sitemap.xml` under the site's `base`.

## [0.4.11] - 2026-10-27

### Changed

- **Release:** the package is published from a GitHub Actions workflow with npm Trusted Publishing and provenance after approval in the `npm` environment; the code is unchanged from 0.4.10.

## [0.4.10] - 2026-09-28

### Fixed
- Works with Astro `security.csp` and other hash-based Content Security Policies without `'unsafe-inline'`. The configuration is no longer an `is:inline define:vars` script, which Astro does not hash and the browser therefore blocked; it is rendered as inert `<script type="application/json">` and read by the bundled module script. `window.__WEBVITALS_CONFIG__` is still set.
- The debug overlay and console dock no longer use inline `onclick`/`onmouseover` attributes (clicks are dispatched from `data-webvitals-action`), and the overlay's animation styles use a constructed stylesheet instead of an injected `<style>` element.

## [0.4.9] - 2026-09-14

### Fixed
- The debug overlay, accessibility heuristic and SEO inspection are now actually loaded only when enabled, as 0.4.2 stated. A static import from the navigation metrics had pulled them into the entry script every tracked page loads; in the demo build that script drops from 16.1 kB to 4.7 kB gzip, and Vite no longer warns about ineffective dynamic imports.

## [0.4.8] - 2026-08-11

### Added
- The local dashboard shows browser-visible page checks per route: title, description, canonical, language, H1, Open Graph, skip link, image `alt`, link text, form labels and valid JSON-LD.

## [0.4.7] - 2026-08-11

### Added
- **Run sitemap pass** in the local dashboard opens every page listed in `/sitemap.xml` in the current tab and returns with local measurements. The explicitly started pass bypasses sampling; consent and Do Not Track still apply.

## [0.4.6] - 2026-08-11

### Changed
- Redesigned the local dashboard with native system fonts, responsive metric cards, concise local-data status, and accessible rating pills.

## [0.4.5] - 2026-08-11

### Fixed
- Exposed the dashboard integration as `@casoon/astro-webvitals/integration`, so Astro can load it from `astro.config` without importing the `.astro` component.

## [0.4.4] - 2026-08-11

### Added
- Optional browser-local dashboard storage (`dashboard`) with a bounded history of 200 metrics.
- `webVitalsDashboard()` Astro integration, which injects a static, noindex dashboard route at `/__web-vitals` by default.

## [0.4.3] - 2026-08-11

### Added
- Optional Web Vitals attribution (`attribution`) with compact diagnostic context.
- Optional `LongTask` reporting, browser metric events (`webvitals:metric`), configurable `maxBatchSize`, and experimental browser soft-navigation reporting.
- Explicit `consent` and `respectDnt` collection gates.
- Opt-in retry queue for failed `fetch` reports, bounded to 50 entries in `localStorage`.

### Changed
- Replaced outdated examples and feature claims with documentation matching the package API.
- Added reporting unit tests for IDs, deltas, transport selection, and retry persistence.

## [0.4.2] - 2026-08-11

### Changed
- Replaced custom vital calculations with Google's `web-vitals` package for LCP, CLS, INP, FCP, and TTFB.
- Reporting now includes stable metric IDs, deltas, ratings, and navigation types.
- Metrics flush on `visibilitychange`/`pagehide` and use `sendBeacon` where possible.
- Loaded overlay, console, SEO, and accessibility code only when those features are enabled.

### Fixed
- Prevented duplicate initialization when the component is rendered more than once.
- Removed the misleading programmatic FID/INP trigger and legacy FID collection.
- Escaped SEO and overlay data before rendering it into the debug UI.

## [0.4.1] - 2026-08-11

### Fixed
- The bundled client script's import path was `../client/index` instead of `./client/index`, pointing outside `src/` — broke the module import introduced in 0.4.0.

## [0.4.0] - 2026-08-11

### Changed
- **Client architecture** - The ~2500-line inline client script is now split into TypeScript modules under `src/client/` (metrics, UI, accessibility, SEO, reporting) and loaded as a bundled module script instead of a raw inline script. This makes the client logic covered by type-checking and linting for the first time, and lets browsers cache the script across page loads instead of re-downloading it inline on every page.
- Upgraded `typescript` to `^7.0.2` (from `^6.0.3`), `astro` to `^7.2.0`, `@biomejs/biome` to `^2.5.8`.
- Removed `src/lib/` - an unused, unreferenced set of metric/util modules that weren't exported or imported anywhere.

### Fixed
- `sampleRate` and the auto-generated `sessionId` were evaluated once at build time in the Astro frontmatter, so every visitor of a statically generated page shared the same sampling decision and session ID. Both are now evaluated client-side, per page load.
- Captured console messages were inserted into the console dock without escaping, allowing HTML/script injection via `console.log`/`console.error` calls that include untrusted content.
- A WCAG label lookup could throw on element `id`s containing CSS-selector-breaking characters, aborting the rest of the accessibility check.
- The FID measurement could register a duplicate `PerformanceObserver` on BFCache restore without disconnecting the previous one.
- `console.log/info/warn/error` were monkey-patched on every tracked page load regardless of whether `debug` or `consoleDock` was enabled; now only patched when needed.

## [0.1.6] - 2025-12-17

### Changed
- **Documentation Update** - Comprehensive README overhaul with current features and usage
- **Console Tab** - Renamed from "Console & Error Detection" to "Console Viewer" for clarity
- **CHANGELOG** - Updated to reflect all features accurately

## [0.1.5] - 2025-12-09

### Added
- **Auto-FID Measurement** - Automatic FID measurement after 3 seconds using non-intrusive hidden element
- **Improved LCP Detection** - Better LCP measurement using renderTime/loadTime with validation
- **Enhanced Debug Logging** - Detailed console logs for all metric measurements when debug mode is enabled
- **SEO Tab** - Comprehensive SEO analysis in debug overlay:
  - Title and meta description with length validation
  - Canonical URL and robots meta detection
  - X-Robots-Tag header check via fetch
  - Indexability status badge
  - Open Graph and Twitter Card validation
  - Structured Data (JSON-LD) parsing with schema-specific warnings
  - Heading outline with H1 count validation
  - Image alt text and dimension checks
  - Copyable SEO report for bug tickets

### Improved
- **LCP Measurement** - Now uses `renderTime || loadTime` instead of just `startTime` for more accurate results
- **LCP Finalization** - Reduced timeout from 3s to 2s for faster final values
- **FID Simulation** - Creates invisible, non-interactive button element:
  - Uses `pointer-events: none` to prevent accidental clicks
  - Positioned off-screen with `left: -9999px`
  - `aria-hidden="true"` and `tabindex="-1"` for accessibility
  - Automatically cleaned up after measurement
- **Console Buffer** - Increased from 50 to 200 message history
- **Radial Gauge** - Performance score displayed as circular gauge with gradient

### Fixed
- **LCP Not Updating** - Fixed renderTime/loadTime extraction for more reliable measurements
- **FID Blocking** - FID simulation now uses isolated element that can't interfere with real user interactions

## [0.1.4] - 2025-12-09

### Added
- **Radial Gauge Visualization** - Performance score displayed as circular gauge with gradient
- **Improved Metrics Layout** - Grouped sections for Core Web Vitals, Additional Metrics, and Navigation Timing
- **Expandable Accessibility Details** - Click to expand issue categories with individual element details
- **Learn More Links** - Direct links to web.dev documentation for each accessibility issue type
- **Quick Wins Section** - Actionable tips based on detected accessibility issues
- **Metric Descriptions** - Each metric now shows a helpful hint (e.g., "Loading performance", "Visual stability")

### Improved
- **Better Initial State for Metrics** - CLS shows 0.000 (good) by default instead of "waiting"
- **Interaction-based Metrics** - FID/INP now show clear call-to-action ("Click or tap to measure")
- **Enhanced Color Scheme** - Gradient progress bars, improved contrast, purple scrollbar accent
- **Scrollbar Styling** - Custom styled scrollbars matching the dark theme
- **Pulse Animation** - Loading indicators now have smooth pulse animation
- **Score Counter** - Shows how many metrics are measured (e.g., "4/6 metrics measured")

### Fixed
- **CLS Initial Display** - No longer shows "Monitoring layout shifts..." when there are no shifts

## [0.1.3] - 2025-11-18

### Added
- **Console Tab** - New Console tab displaying browser console output (log, info, warn, error)
- **Custom Logging API** - `webVitalsLog.info()`, `.warn()`, `.error()` for custom messages
- **Dockable Console** - Bottom-docked console with draggable height

### Improved
- **Responsive Mode** - Auto-updates position on viewport resize without refresh
- **Desktop Position Options** - All four corners (top/bottom, left/right)

## [0.1.2] - 2025-11-18

### Added
- **Mobile responsive design** - Full-width footer bar for viewports < 700px
- **Navigation Timing Metrics** - DNS, TCP, DOM, LOAD measurements
- **LCP timeout** - Finalizes after 3 seconds of no changes
- **Close button** - Dismissible overlay (reopens on reload)

### Fixed
- **TTFB calculation** - Now correctly measures from fetchStart to responseStart
- **Mobile layout** - Footer bar slides up instead of overlaying content
- **Metrics visibility** - All metrics show immediately or with pending state

### Improved
- Mobile UX with slide-up animation
- More comprehensive timing metrics available immediately
- Better visual hierarchy with grouped metrics

## [0.1.1] - 2025-11-18

### Added
- Note about extraction from `astro-v5-template` (github.com/casoon/astro-v5-template)

### Improved
- Redesigned accessibility tab to show summary counts instead of detailed lists
- Enhanced details tab with session info, memory visualization, and network status
- Cleaner UI for accessibility issues with grouped counts by type
- Added helpful tips in accessibility tab
- Better network status indicators with visual quality markers
- Memory usage now shows percentage with color-coded progress bar
- Configuration status visible in details tab

### Fixed
- Accessibility tab now shows clean issue counts instead of verbose element details
- Details tab now provides useful session and configuration information
- Improved readability with better spacing and organization

## [0.1.0] - 2025-11-18

### Added
- **Initial Release** with Core Features:
  - All Core Web Vitals tracking (LCP, FID, CLS, FCP, TTFB, INP)
  - Debug overlay with real-time metrics
  - Analytics endpoint support
  - Zero dependencies implementation
  - TypeScript support with full type definitions
  - Position configuration for debug overlay
  - Color-coded status indicators

- **Advanced Features**:
  - **Batch Reporting**: Collect and send metrics in batches
  - **Sampling Rate Control**: Configurable user sampling (0-1)
  - **Extended Metrics**: Long Tasks, Memory usage, Network info
  - **Smart Detection**: Rage click and dead click detection
  - **Performance Budgets**: Set and monitor metric thresholds

- **Accessibility Support**: WCAG 2.1 compliance
  - Semantic HTML with ARIA attributes
  - Full keyboard navigation
  - Screen reader announcements
  - High contrast colors
  - Focus indicators

---

## Support

For issues and feature requests, please visit:
https://github.com/casoon/astro-webvitals/issues
