# Web Performance & Bundle Audit Report (PERFORMANCE_AUDIT.md)

**Website:** Maa Kamakhya Auto Gas  
**Production URL:** `https://any172262-hue.github.io/maa-kamakhya-auto-gas/`  
**Audit Date:** November 29, 2026  
**Build Toolchain:** Vite 6.4.6 + React 18.3.1 + Pre-rendered Static Route HTML (`scripts/generate_static_pages.cjs`)

---

## 1. Executive Summary

The production build generates code-split ES module bundles with lazy-loaded secondary routes (`AboutPage`, `ContactPage`, `ServiceDetailPage`, `PrivacyPolicy`, `TermsConditions`) and static pre-rendered route shells for instant first paint and crawlability.

*Note on Core Web Vitals measurement:* Because direct in-page JS performance observers (`window.performance.getEntriesByType` / `PerformanceObserver`) were blocked by the isolated headless browser sandbox, asset payloads are reported directly from Vite's exact build output (`dist/`), while runtime HTTP asset loading (`50` requests, `0` non-200s, zero console errors) and responsive layout stability (`0` horizontal overflow across 7 viewports) were verified live in Chromium against `http://localhost:5173/`. Full external field/lab **Lighthouse / PageSpeed Insights** runs on the live GitHub Pages URL are recommended post-release.

---

## 2. Production Bundle Breakdown (`npm run build`)

Actual observed Vite 6.4.6 build output (`dist/assets/`):

| Asset / Chunk | Raw Size | Gzip Size | Purpose |
| :--- | :--- | :--- | :--- |
| `dist/index.html` | `8.39 kB` | `2.03 kB` | Entry HTML shell with preloaded hero logo & meta tags |
| `dist/assets/index-*.css` | `113.46 kB` | `19.37 kB` | Combined application & responsive stylesheet |
| `dist/assets/vendor-react-*.js` | `134.66 kB` | `43.22 kB` | React 18.3.1 & ReactDOM runtime chunk |
| `dist/assets/vendor-icons-*.js` | `22.10 kB` | `8.48 kB` | Tree-shaken `lucide-react` icon chunk |
| `dist/assets/index-*.js` | `239.30 kB` | `62.60 kB` | Core homepage sections, state, localization, calculator & validation |
| `dist/assets/ServiceDetailPage-*.js` | `97.24 kB` | `22.49 kB` | Lazy-loaded chunk for the 6 service detail pages |
| `dist/assets/PrivacyPolicy-*.js` | `7.87 kB` | `2.73 kB` | Lazy-loaded Privacy Policy chunk |
| `dist/assets/AboutPage-*.js` | `7.19 kB` | `2.16 kB` | Lazy-loaded About Us chunk |
| `dist/assets/TermsConditions-*.js` | `5.95 kB` | `2.23 kB` | Lazy-loaded Terms & Conditions chunk |
| `dist/assets/ContactPage-*.js` | `2.15 kB` | `0.92 kB` | Lazy-loaded Contact page chunk |

### Total Initial Homepage Transfer (Compressed)
- **Initial HTML + CSS + Core JS + React + Icons Gzip Total:** ~`135.70 kB` (`2.03 + 19.37 + 43.22 + 8.48 + 62.60 kB`).
- **Sourcemaps Disabled:** `build.sourcemap: false` keeps debug maps out of production downloads.

---

## 3. Implemented Frontend Optimizations

1. **Code Splitting & Manual Chunks (`vite.config.js`):** Separates React runtime (`vendor-react`), UI icons (`vendor-icons`), and secondary pages via `React.lazy`.
2. **Pre-Rendered Static Route HTML (`scripts/generate_static_pages.cjs`):** Generates crawlable static HTML shells with visible `<h1>` and critical metadata for all 11 routes plus `dist/404.html`.
3. **LCP Asset Prioritization (`index.html`):** Includes `<link rel="preload" as="image" href="/maa-kamakhya-auto-gas/images/maa-kamakhya-auto-gas-logo.png">` with `fetchpriority="high"`.
4. **Font Loading (`index.html`):** Uses `preconnect` hints to Google Fonts and non-blocking `media="print" onload="this.media='all'"` stylesheet loading cleanly paired with `<noscript>` fallback.
5. **Layout Stability:** Explicit `width` and `height` image attributes (`Logo` images measured cleanly in live Chromium at `48x40`, `121x110`, `53x48`, `71x65`), `font-display: swap` web fonts, and zero horizontal scroll shift across `320px` through `1440px`.
6. **Zero Heavy Third-Party Trackers:** No analytics tags, chat widgets, or ad scripts blocking the main thread.

---

## 4. Recommended Post-Publish Lab Check

- Run **PageSpeed Insights / Lighthouse** against `https://any172262-hue.github.io/maa-kamakhya-auto-gas/` over simulated Mobile 4G after deploying to record live field/lab LCP, INP, and CLS scores.
