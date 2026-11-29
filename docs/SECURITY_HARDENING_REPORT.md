# Security Audit, Hardening & Implementation Report

**Project:** Maa Kamakhya Auto Gas  
**Audit Date:** November 29, 2026  
**Target Hosting:** GitHub Pages (`https://any172262-hue.github.io/maa-kamakhya-auto-gas/`)  
**Technology Stack:** React 18.3.1, Vite 6.4.6, JavaScript (ES Modules), CSS3, Static HTML

---

## 1. Executive Summary

A full source-first security audit and hardening implementation was completed on the Maa Kamakhya Auto Gas website across `src/`, `public/`, `scripts/`, `tests/`, root configuration files, `.gitignore`, `.env.example`, Git commit history, and the compiled `dist/` bundle.

Key security outcomes:
- **Zero Dependency Vulnerabilities:** Upgraded `vite` to `^6.4.6` alongside `lucide-react@^1.84.0` and `sharp@^0.35.6`. `npm audit` reports **0 vulnerabilities**.
- **Centralized Strict Schema Validation (`src/utils/validation.js`):** Enforces string bounds, allowlisted service values, strict `[6-9]\d{9}` Indian mobile normalization, mandatory boolean checks (`ageConfirmed === true`, `termsAccepted === true`), finite calculator numeric bounds, and `localStorage`/`sessionStorage` payload validation.
- **Unauthenticated Moderation Removed (`src/sections/CustomerReviews.jsx`, `src/services/reviewService.js`):** Eliminated the unauthenticated `Ctrl+Shift+M` moderation shortcut and client moderation modal; disabled `approveReview`, `rejectReview`, and `deleteApprovedReview` (`isAuthRequired: true`); clearly disclosed that browser reviews are local-only and directed public feedback to Google Maps.
- **Resilient Error Handling (`src/components/ErrorBoundary.jsx`, `src/utils/clipboard.js`):** Added React root error boundary, safe clipboard wrapper with user fallback prompts, and sanitized storage errors without exposing raw stack/exception internals.
- **CSP & Build Hygiene (`index.html`, `public/spa-redirect.js`, `public/_headers`, `vercel.json`, `vite.config.js`):** Replaced inline `404.html` script with external `spa-redirect.js` (`script-src 'self'`), narrowed `img-src`, aligned `frame-src` for Google Maps, restricted Vite dev server to `localhost`, and disabled production sourcemaps (`build.sourcemap: false`).
- **Zero Secrets Exposed:** Full inspection of source, `.env.example`, `.gitignore`, Git commit history, and `dist/` bundles confirmed zero API keys, credentials, private keys, or customer PII exports.

---

## 2. Actual Application Architecture

The current production application is strictly a **static client-side React SPA**:
- **Backend Server:** None.
- **Database:** None.
- **Authentication:** None.
- **File Uploads:** None present in the current codebase.
- **Customer Enquiries:** Validated client-side (`Contact.jsx`, `validation.js`), previewed in `ConfirmationModal.jsx` with explicit Age Confirmation (`18+` or parent/guardian notice), Terms & Conditions acceptance, and a Hold-to-Cancel safeguard, then opened in a user-confirmed new tab pointing to `https://wa.me/916913910337`.
- **Browser Storage Used:**
  - `localStorage`: Language choice (`mka_language`) and optional local-only review storage (`mka_approved_reviews`, `mka_pending_reviews`, `mka_last_review_submit`).
  - `sessionStorage`: Sanitized optional UTM attribution keys (`mk_auto_gas_utm`).

Protections requiring a backend server cannot execute in a static browser-only bundle and are tracked as **PENDING BACKEND** in Section 6.

---

## 3. Security Findings Register

| Finding ID | Severity | Category | Affected File(s) | Status |
| :--- | :--- | :--- | :--- | :--- |
| **SEC-F01** | **Medium** | Input & Schema Validation | `src/utils/validation.js`, `src/sections/Contact.jsx`, `src/utils/whatsapp.js` | **FIXED** |
| **SEC-F02** | **Medium** | Numeric Infinity / NaN Guards | `src/utils/calculator.js`, `src/hooks/useSavingsCalculator.js`, `src/utils/formatCurrency.js` | **FIXED** |
| **SEC-F03** | **Medium** | Duplicate Submit / Handoff Locks | `src/sections/Contact.jsx`, `src/sections/CustomerReviews.jsx` | **FIXED** |
| **SEC-F04** | **Medium** | ErrorBoundary, Clipboard & Storage Safety | `src/components/ErrorBoundary.jsx`, `src/utils/clipboard.js`, `src/services/reviewService.js`, `src/utils/utm.js` | **FIXED** |
| **SEC-F05** | **Medium** | CSP, Inline Script & Header Alignment | `index.html`, `public/spa-redirect.js`, `scripts/generate_static_pages.cjs`, `public/_headers`, `vercel.json` | **FIXED** |
| **SEC-F06** | **High** (Dev-only) | Build Tool Dependency Advisories | `package.json`, `package-lock.json` (`vite@6.4.6`) | **FIXED** |
| **SEC-F07** | **Low** | Dev Server Network Binding | `vite.config.js` (`host: 'localhost'`, `sourcemap: false`) | **FIXED** |
| **SEC-F08** | **Low** | Unauthenticated Client Moderation Shortcut (`Ctrl+Shift+M`) | `src/sections/CustomerReviews.jsx`, `src/services/reviewService.js` | **FIXED / REMOVED** |
| **SEC-F09** | **Low** | Imperative Popup Window Reliance | `src/pages/ServiceDetailPage.jsx` | **FIXED** |
| **SEC-F10** | **Informational** | File Upload Handling | Codebase-wide | **NOT APPLICABLE** (None in app) |
| **SEC-F11** | **Informational** | Deployment Pipeline & PAT Scope | GitHub Pages (`gh-pages` branch) | **DOCUMENTED** |
| **SEC-F12** | **Informational** | Secrets, `.gitignore`, Git History & `dist/` | Repository-wide | **VERIFIED CLEAN** |

---

## 4. SEC-F08 Remediation Details (Client Moderation Removal)

- **Previous Risk:** `CustomerReviews.jsx` exposed a hidden `Ctrl+Shift+M` shortcut and a local Moderation Console that let anyone manipulate browser `localStorage` review state while displaying copy implying workshop verification.
- **Remediation Applied:**
  - Deleted the keyboard shortcut listener, moderation state toggle, and Moderation Console dialog from `src/sections/CustomerReviews.jsx`.
  - Updated `approveReview`, `rejectReview`, and `deleteApprovedReview` in `src/services/reviewService.js` to refuse execution with `{ success: false, isAuthRequired: true, error: 'Review moderation is disabled in the static website and requires an authenticated backend.' }`.
  - Updated visible copy across `en.js`, `hi.js`, and `as.js` so users understand browser entries are stored strictly locally and real public feedback goes to Google Maps.
- **Verification:** Verified via `tests/unit/security.test.js` and live Playwright browser checks (`Ctrl+Shift+M` opens `0` dialogs, zero moderation controls exist in DOM).

---

## 5. CSP, Hosting & CI/CD Security Limitations

- **GitHub Pages Response Header Limitation:** GitHub Pages serves HTTPS static assets cleanly, **does not execute `public/_headers` or `vercel.json`**, and cannot emit custom HTTP `X-Frame-Options`, `X-Content-Type-Options`, `Permissions-Policy`, custom HSTS preload headers, or HTTP `CSP frame-ancestors`.
- **Meta CSP Active Everywhere:** All generated HTML pages enforce `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: blob:; frame-src 'self' https://maps.google.com https://www.google.com; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self' https://wa.me;` (`'unsafe-inline'` in `style-src` supports React inline dynamic styling in slider/progress indicators).
- **CI/CD Status:** The current GitHub Personal Access Token lacks `workflow` scope to push `.github/workflows/*.yml`, so production builds publish `dist/` via the `gh-pages` branch.

---

## 6. Pending Backend Security Requirements (Do Not Claim Until Implemented)

Whenever server/API endpoints are introduced later, enforce server-side:
1. Strict Zod/JSON Schema request validation rejecting unexpected fields (`.strict()`).
2. Server-side IP rate limiting on lead/review endpoints using trusted proxy headers and anti-bot challenge verification.
3. Strong authenticated admin sessions (hashed/signed server auth) for review moderation.
4. Magic-byte MIME/extension verification, size caps, re-encoding, and non-executable isolated object storage for any future uploads.
5. CDN/host HTTP security headers (`X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Strict-Transport-Security`, `frame-ancestors 'none'`).
