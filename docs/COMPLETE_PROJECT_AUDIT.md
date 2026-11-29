# Complete Project Audit Report — Maa Kamakhya Auto Gas

**Audit Date:** November 29, 2026  
**Project:** Maa Kamakhya Auto Gas (`https://any172262-hue.github.io/maa-kamakhya-auto-gas/`)  
**Stack:** React 18.3.1, Vite 6.4.6, JavaScript (ES Modules), CSS3, Static Hosting (GitHub Pages `gh-pages` branch)

---

## 1. Executive Summary

A full source-code audit was conducted across the repository (`src/`, `public/`, `scripts/`, `tests/`, `docs/`, root configuration files, `.env.example`, `.gitignore`, `package.json`, `package-lock.json`, and production `dist/`). Rather than relying on earlier summary documents, every runtime component, validation helper, translation dictionary, CSS breakpoint rule, and build script was inspected and re-verified against live browser behavior.

### Key Outcomes of Audit & Remediation
1. **Orphan / Dead Code Removed:** Deleted 4 unreferenced legacy JSX files (`src/components/WhatsAppButton.jsx`, `src/sections/CTA.jsx`, `src/sections/Compatibility.jsx`, `src/sections/StatutoryDetails.jsx`) that were no longer imported anywhere in `src/` or `tests/`.
2. **Hero Card Layout Defect Fixed (`src/sections/Hero.jsx`):** Fixed adjacent `<span>` elements relying on an undefined `.block` utility class that caused `"NH 37, Pachim BoragaonGarchuk, Guwahati - 781035"` and `"Phone & WhatsApp+91 69139 10337"` to visually concatenate; replaced inner containers with proper `<div>` blocks.
3. **Hero Prop & Services Anchor Bugs Fixed (`src/sections/Hero.jsx`, `src/sections/Services.jsx`):** Added missing `{ onNavigate }` prop parameter in `Hero`, removed unused handler code, added `e.preventDefault()` on `"Go to Enquiry Form"`, and replaced invalid `role="list"` on `.service-pills-grid` with `role="group"`.
4. **Unauthenticated Review Moderation Removed (`src/sections/CustomerReviews.jsx`, `src/services/reviewService.js`):** Removed the client-side `Ctrl+Shift+M` moderation shortcut and unauthenticated moderation UI; disabled client moderation helpers cleanly (`isAuthRequired: true`); elevated Google Maps as primary feedback destination and disclosed browser-only `localStorage` persistence clearly.
5. **Multilingual Consistency & Truthful Copy (`src/locales/en.js`, `src/locales/hi.js`, `src/locales/as.js`, `src/data/servicePagesData.js`, `src/sections/Contact.jsx`, `src/components/ConfirmationModal.jsx`):**
   - Localized Contact Age Policy notice, 18+ age checkbox, Terms & Conditions link copy, validation alerts, WhatsApp handoff status banner, `ConfirmationModal` edit/cancel actions, and honest `CustomerReviews` local-storage notices across English, Hindi, and Assamese (`318` keys at 100% parity, zero em dashes).
   - Removed unverified claims across `hi.js`, `as.js`, and `servicePagesData.js` (e.g., `"PESO"`, `"EMI"`, `"मुफ्त"`/`"বিনামূলীয়া"`/`"মানार्थ"` free promises, and unsupported exact rupee/percentage estimates like `₹3.30–₹3.80` / `45%–55%`).
6. **WCAG 2.2 AA & Mobile Responsive Fixes:** Created `src/hooks/useFocusTrap.js` for keyboard trapping & focus restoration across all dialogs and mobile drawer; resolved heading hierarchy skips (`<h2>` Hero title, `<h2>` Footer column titles, `<h3>` review/location subheadings — zero `<h4>` gaps); fixed mobile Navbar brand clipping at `320px` and `375px`; fixed Firefox `.form-select` arrow appearance and modal fade-in rule.
7. **Deployment Truthfulness (`public/sitemap.xml`, `docs/`):** Updated sitemap `<lastmod>` dates to `2026-11-29` and documented why deployment uses `gh-pages` branch rather than `.github/workflows/deploy.yml` (local PAT lacks `workflow` permission scope).

---

## 2. Source & Architecture Inventory

- **Entry & Routing (`src/App.jsx`, `src/main.jsx`):** Wrapped in `ErrorBoundary.jsx`. Client-side path/hash router handling `/`, `/about/`, `/contact/`, `/privacy-policy/`, `/terms-conditions/`, and 6 service detail routes under `/services/*`.
- **Static Pre-Rendering (`scripts/generate_static_pages.cjs`):** Generates 10 route-specific `index.html` files with tailored metadata, Open Graph tags, JSON-LD, and semantic `<h1>` content inside `dist/`, plus `dist/404.html` referencing external `public/spa-redirect.js`.
- **Security Controls (`src/utils/validation.js`, `src/utils/calculator.js`, `src/utils/whatsapp.js`, `src/utils/clipboard.js`):** Strict type/range validation, normalized `[6-9]\d{9}` Indian mobile parsing, allowlisted service types, confirmed business WhatsApp target (`6913910337`), and non-silent clipboard fallback notices.
- **No Backend / No Database / No Auth / No File Upload:** Confirmed zero API servers, zero databases, zero file upload inputs (`<input type="file">`), and zero exposed secrets on the `main` release.

---

## 3. Known Remaining Items Flagged Outside Static Website Scope

- **Non-Localized Catalog Titles:** Static data catalogs (`src/data/services.js` option titles inside `<select>`, `CustomerReviews` `<select>` options, and left Contact address sentence) remain primarily English/Assamese-neutral brand terminology or are flagged for owner review if full dynamic translation of service titles inside enquiry `<select>` values is desired without breaking WhatsApp message parsing.
- **Business Owner Verification:** Verified phone vs. dedicated WhatsApp line, exact workshop operating hours, and statutory business registrations remain tracked in [docs/BUSINESS_OWNER_CONFIRMATION.md](file:///C:/Users/rd364/.gemini/antigravity/scratch/maa-kamakhya-auto-gas/docs/BUSINESS_OWNER_CONFIRMATION.md).
- **Legal Sign-Off:** Final DPDP Act, minor enquiry procedure, and warranty terms require owner/legal review via [docs/LEGAL_REVIEW_CHECKLIST.md](file:///C:/Users/rd364/.gemini/antigravity/scratch/maa-kamakhya-auto-gas/docs/LEGAL_REVIEW_CHECKLIST.md).
