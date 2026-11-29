# Security Audit, Hardening & Implementation Report

**Project:** Maa Kamakhya Auto Gas  
**Audit Date:** November 29, 2026  
**Target Hosting:** GitHub Pages (`https://any172262-hue.github.io/maa-kamakhya-auto-gas/`)  
**Technology Stack:** React 18.3.1, Vite 6.4.6, JavaScript (ES Modules), CSS, Static HTML  

---

## 1. Executive Summary

A full-scope source-first security audit and hardening implementation was completed on the Maa Kamakhya Auto Gas web application. Every file across `src/`, `public/`, `scripts/`, `tests/`, root configuration files, `.gitignore`, `.env.example`, Git commit history, and the compiled `dist/` bundle was inspected directly.

Key outcomes:
- **Resolved High/Moderate Dev-Dependency Advisories:** Upgraded `vite` from `5.4.21` to `6.4.6` (with compatible updates to `lucide-react@^1.84.0` and `sharp@^0.35.6`). `npm audit` now reports **0 vulnerabilities** across all 73 installed packages.
- **Centralized Strict Input Validation:** Created `src/utils/validation.js` enforcing strict type, trim, min/max length, allowlisted service values, strict boolean Terms consent, finite numeric calculator bounds, and storage schema validation.
- **Hardened Error Handling & Availability:** Added `src/components/ErrorBoundary.jsx` at the application root, extracted `src/utils/clipboard.js` with clear user-facing fallback notices, hardened `localStorage`/`sessionStorage` parsing, and removed raw error object logging.
- **CSP & Hosting Security Fixes:** Eliminated the inline `<script>` in generated `dist/404.html` by moving it to external `public/spa-redirect.js`, removed ignored `<meta http-equiv="X-Content-Type-Options">`, tightened `img-src`, and aligned `vercel.json` / `public/_headers` with the Google Maps `frame-src`.
- **Zero Secrets Exposed:** Source scan, production `dist/` scan, and full Git commit history scan found zero exposed secrets, API keys, passwords, or private keys.

---

## 2. Actual Application Architecture

The production website deployed from `main` is strictly a **static client-side React SPA**:
- **Backend Server:** None (no Node.js, Express, Fastify, or serverless API runtime).
- **Database:** None (no PostgreSQL, MySQL, MongoDB, SQLite, or cloud datastore).
- **Authentication:** None (no login, user accounts, passwords, or session cookies).
- **Lead / Enquiry Workflow:** Customer enquiries are validated in browser state, previewed inside `ConfirmationModal.jsx` with mandatory Terms & Conditions / Privacy Policy acceptance and a 2-second Hold-to-Cancel safeguard, and then opened in a new browser tab targeting `https://wa.me/916913910337`.
- **Browser Storage Usage:**
  - `localStorage`: Language preference (`mka_language`) and local-only customer review demo state (`mka_approved_reviews`, `mka_pending_reviews`, `mka_last_review_submit`).
  - `sessionStorage`: Sanitized UTM campaign attribution tags (`mk_auto_gas_utm`).
- **File Uploads:** None present on `main` release.

Because no backend server exists yet, server-dependent protections (IP-based API rate limiting, server-side Zod schema validation, magic-byte file upload filtering, HSTS/X-Frame-Options HTTP response headers) cannot run on GitHub Pages alone and are documented under Future Backend Requirements.

---

## 3. Initial Security Findings & 4. Severity Classification

| Finding ID | Severity | Category | Affected File(s) | Summary | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **SEC-F01** | **Medium** | Input & Schema Validation | `src/sections/Contact.jsx`, `src/utils/whatsapp.js` | Service field lacked allowlist check; optional field limits relied mainly on HTML attributes; no central gatekeeper. | **FIXED** |
| **SEC-F02** | **Medium** | Numeric Bounds | `src/utils/calculator.js`, `src/hooks/useSavingsCalculator.js`, `src/utils/formatCurrency.js` | `Infinity` / `-Infinity` bypassed `Number(val) \|\| 0` checks (`Infinity - Infinity` yielded `NaN`). | **FIXED** |
| **SEC-F03** | **Medium** | Handoff & Race Protection | `src/sections/Contact.jsx`, `src/sections/CustomerReviews.jsx` | Missing double-confirmation ref cooldown lock on modal confirmation and submit lock on review submission. | **FIXED** |
| **SEC-F04** | **Medium** | Error Handling & Storage | `src/App.jsx`, `src/services/reviewService.js`, `src/utils/utm.js`, `src/context/LanguageContext.jsx` | Missing React `ErrorBoundary`; raw `err.message` returned by storage actions; unvalidated parsed JSON from `localStorage`/`sessionStorage`; silent clipboard failure. | **FIXED** |
| **SEC-F05** | **Medium** | CSP & Hosting Headers | `index.html`, `scripts/generate_static_pages.cjs`, `public/_headers`, `vercel.json` | Inline `<script>` in `dist/404.html` conflicted with `script-src 'self'`; ignored `X-Content-Type-Options` meta tag; missing `frame-src` in `vercel.json`/`_headers`; broad `https:` in `img-src`. | **FIXED** |
| **SEC-F06** | **High** (Dev-only) | Dependencies | `package.json`, `package-lock.json` | `vite <=6.4.3` had 8 advisories (including Windows path/command issues in dev server & `launch-editor`). | **FIXED** |
| **SEC-F07** | **Low** | Dev Server Exposure | `vite.config.js` | `server.host: true` exposed local dev server on all network interfaces (`0.0.0.0`). | **FIXED** |
| **SEC-F08** | **Low** | Local Moderation UI | `src/sections/CustomerReviews.jsx` | `Ctrl+Shift+M` / local moderation button alters visitor's own `localStorage` without auth. | **DOCUMENTED** (Self-impact only; needs backend auth in Phase 2) |
| **SEC-F09** | **Low** | Popup / Window Launch | `src/pages/ServiceDetailPage.jsx` | Imperative `window.open` lacked popup-block fallback. | **FIXED** |
| **SEC-F10** | **Informational** | File Uploads | Codebase-wide | No upload feature on `main`. | **NOT APPLICABLE** |
| **SEC-F11** | **Informational** | Hosting & CI/CD | GitHub Pages / `gh-pages` | `.github/workflows/` absent due to PAT without `workflow` scope; `dist/` clean of `.map`/secrets. | **VERIFIED** |
| **SEC-F12** | **Informational** | Secrets & Git History | Repository & Git history | Zero hardcoded secrets in `.env.example`, `.gitignore`, source, `dist/`, or Git history. | **VERIFIED CLEAN** |

---

## 5. Implemented Fixes (Detailed Breakdown per Finding)

### SEC-F01: Central Schema Gatekeeper (`src/utils/validation.js`, `src/sections/Contact.jsx`, `src/utils/whatsapp.js`)
- **Severity:** Medium
- **Affected Files:** `src/utils/validation.js` (new), `src/sections/Contact.jsx`, `src/utils/whatsapp.js`, `src/services/whatsappService.js`
- **Actual Risk:** Bypassing HTML attributes allowed arbitrary service names, non-string payloads, oversized text fields, or ASCII control/null characters to pass into message building.
- **Action Taken:**
  - Implemented `validateContactField`, `validateContactEnquiry`, `normalizeIndianMobile`, `sanitizePlainInput`, and `ALLOWED_CONTACT_SERVICES`.
  - Validated `fullName` (trimmed string, 2–80 chars), `phone` (strict 10-digit `[6-9]\d{9}` after optional `+91`/`91` normalization), `serviceType` (must match `ALLOWED_CONTACT_SERVICES`), `vehicleModel` (optional string `<=80` chars), `message` (optional string `<=500` chars), and `termsAccepted` (`=== true`).
  - Locked `whatsapp.js` target phone lookup through `getVerifiedBusinessWhatsAppNumber()`.
- **Verification Result:** Covered by `tests/unit/security.test.js`; invalid/oversized/unlisted inputs rejected cleanly.
- **Remaining Limitations:** Client-side validation protects UI integrity; any future backend API must duplicate these schemas server-side.

### SEC-F02: Strict Finite Calculator Validation (`src/utils/calculator.js`, `src/hooks/useSavingsCalculator.js`, `src/utils/formatCurrency.js`)
- **Severity:** Medium
- **Affected Files:** `src/utils/calculator.js`, `src/hooks/useSavingsCalculator.js`, `src/utils/formatCurrency.js`
- **Actual Risk:** `Number(Infinity) || 0` evaluated to `Infinity`, creating `NaN` (`Infinity - Infinity`) or `₹∞` in cost/savings outputs.
- **Action Taken:** Added `sanitizeCalculatorNumber` enforcing `Number.isFinite`, clamping explicit min/max bounds (`distance` `0..100000`, `petrolPrice`/`cngPrice` `0..500`, `petrolMileage`/`cngMileage` `0.1..150`), and guarding `formatINR`/`formatDistance` with `Number.isFinite`.
- **Verification Result:** Passing `Infinity`, `-Infinity`, `NaN`, or `0` mileage yields finite bounded numbers (`158 / 158` passing tests).
- **Remaining Limitations:** None for client-only calculations.

### SEC-F03: Duplicate Submission & Confirmation Lock (`src/sections/Contact.jsx`, `src/sections/CustomerReviews.jsx`)
- **Severity:** Medium
- **Affected Files:** `src/sections/Contact.jsx`, `src/components/ConfirmationModal.jsx`, `src/sections/CustomerReviews.jsx`
- **Actual Risk:** Rapid double clicks on confirmation or submit triggers could execute duplicate handoffs or review queue writes before React state settled.
- **Action Taken:**
  - Added `confirmLockRef` with a 1500ms cooldown and `isConfirming` state in `Contact.jsx` (`handleConfirmHandoff`), plus full `validateContactEnquiry` re-check prior to generating URLs.
  - Added `submitLockRef` and `isSubmitting` disabled state in `CustomerReviews.jsx`.
- **Verification Result:** Verified statically and functionally in `security.test.js`.
- **Remaining Limitations:** Client cooldowns do not stop automated HTTP flooding against future servers.

### SEC-F04: Safe Error Handling & Storage Resilience (`src/components/ErrorBoundary.jsx`, `src/utils/clipboard.js`, `src/services/reviewService.js`, `src/utils/utm.js`, `src/context/LanguageContext.jsx`)
- **Severity:** Medium
- **Affected Files:** `src/components/ErrorBoundary.jsx` (new), `src/App.jsx`, `src/utils/clipboard.js` (new), `src/sections/Contact.jsx`, `src/components/ConfirmationModal.jsx`, `src/services/reviewService.js`, `src/utils/utm.js`, `src/context/LanguageContext.jsx`
- **Actual Risk:** Component runtime errors crashed the whole UI; corrupt `localStorage`/`sessionStorage` payloads were returned unvalidated; unavailable clipboard failed silently or logged raw exceptions; failed review storage falsely claimed submission success.
- **Action Taken:**
  - Wrapped `App` in `ErrorBoundary` with reload and phone recovery options.
  - Added `isValidStoredReview` filtering on storage reads, `MAX_STORED_REVIEWS` cap (`50`), generic user-safe storage errors instead of raw `err.message`, and failure return when `localStorage` is unavailable during `submitReview`.
  - Validated `sessionStorage` UTM JSON against `UTM_KEYS` via `sanitizeUtmObject`.
  - Added visible clipboard fallback messages in `Contact.jsx` and `ConfirmationModal.jsx` using `copyTextToClipboard`.
  - Removed raw error/PII console dumps.
- **Verification Result:** Tested with simulated throwing `localStorage`, corrupted JSON strings, missing clipboard APIs, and blocked `window.open`.
- **Remaining Limitations:** Local review submissions persist only in the user's own browser until a backend database is added.

### SEC-F05: CSP & Hosting Header Alignment (`index.html`, `public/spa-redirect.js`, `scripts/generate_static_pages.cjs`, `public/_headers`, `vercel.json`)
- **Severity:** Medium
- **Affected Files:** `index.html`, `public/spa-redirect.js` (new), `scripts/generate_static_pages.cjs`, `public/_headers`, `vercel.json`
- **Actual Risk:** Inline script in `dist/404.html` conflicted with `script-src 'self'`; `<meta http-equiv="X-Content-Type-Options">` in HTML `<head>` is ignored by browsers; `public/_headers` and `vercel.json` omitted `frame-src`, which would break the Google Maps iframe on those platforms.
- **Action Taken:**
  - Moved `404.html` SPA redirect into external `public/spa-redirect.js` (strictly compatible with `script-src 'self'`), sanitizing path segments before redirecting.
  - Removed misleading `X-Content-Type-Options` HTML meta tag.
  - Narrowed `img-src` from `https:` to `'self' data: blob:`.
  - Added `frame-src 'self' https://maps.google.com https://www.google.com; connect-src 'self';` to `public/_headers` and `vercel.json`.
- **Verification Result:** Built `dist/404.html` verified to reference `/maa-kamakhya-auto-gas/spa-redirect.js` with zero inline scripts; `style-src 'unsafe-inline'` retained and documented because React components (`HoldToCancelButton.jsx`, `SavingsCalculator.jsx`, `CustomerReviews.jsx`) use dynamic inline `style={{...}}`.
- **Remaining Limitations:** GitHub Pages does not support custom HTTP response headers (so `X-Frame-Options`, HTTP `Strict-Transport-Security` header customization, `X-Content-Type-Options`, and `frame-ancestors` require a CDN proxy like Cloudflare or hosting on Netlify/Vercel). Meta CSP `frame-ancestors` cannot be enforced via `<meta>`.

### SEC-F06: Dependency Upgrade (`package.json`, `package-lock.json`)
- **Severity:** High (Dev Server Only)
- **Affected Files:** `package.json`, `package-lock.json`
- **Actual Risk:** `vite <=6.4.3` contained 8 advisories including path traversal and Windows `launch-editor` UNC/command handling flaws during local development.
- **Action Taken:** Upgraded `vite` from `^5.4.11` (`5.4.21`) to `^6.4.6` (officially supported by `@vitejs/plugin-react@^4.7.0` peer dependency range), updated `lucide-react@^1.84.0` and `sharp@^0.35.6`, removed redundant `esbuild` override (`vite@6.4.6` pulls `esbuild@^0.25.0`), and regenerated `package-lock.json`.
- **Verification Result:** `npm audit` reports **0 vulnerabilities** across 73 packages; `npm run build` and `npm test` (`158 / 158`) passed cleanly.
- **Remaining Limitations:** Major upgrades (`react@19`, `@vitejs/plugin-react@6`, `vite@8`) deferred as breaking major jumps unnecessary for patching.

### SEC-F07: Vite Dev Server Host Restriction (`vite.config.js`)
- **Severity:** Low
- **Affected File:** `vite.config.js`
- **Actual Risk:** `host: true` exposed the dev server on `0.0.0.0` (all LAN interfaces).
- **Action Taken:** Changed `server.host` to `'localhost'` and explicitly configured `build.sourcemap: false`.
- **Verification Result:** Verified in `vite.config.js` and production `dist/` (0 `.map` files).
- **Remaining Limitations:** None.

### SEC-F09: Service Detail WhatsApp Link Reliability (`src/pages/ServiceDetailPage.jsx`)
- **Severity:** Low
- **Affected File:** `src/pages/ServiceDetailPage.jsx`
- **Actual Risk:** Imperative `window.open` calls can trigger popup blockers without fallback.
- **Action Taken:** Switched service enquiry CTA buttons to declarative `<Button href={defaultWhatsAppUrl} target="_blank" rel="noopener noreferrer">`.
- **Verification Result:** Link uses safe `encodeURIComponent` and `rel="noopener noreferrer"`.
- **Remaining Limitations:** None.

---

## 6. Input Validation & 12. Schema Validation Status

All current frontend inputs pass through centralized utilities in `src/utils/validation.js` instead of relying on HTML5 attributes alone:
- **Contact Form:** Full Name (`2..80` trimmed string), Mobile Number (`^[6-9]\d{9}$` normalized Indian 10 digits), Service Needed (exact allowlist match against `ALLOWED_CONTACT_SERVICES`), Vehicle Model (optional string `<=80`), Message (optional string `<=500`), Terms Acceptance (`=== true`).
- **Review Form:** Rating (`Number.isInteger` `1..5`), Name (`2..50`), Comment (`10..1000`), Service (`ALLOWED_REVIEW_SERVICES` allowlist), Honeypot trap, plus `isValidStoredReview` validation on storage reads.
- **Calculator:** `Number.isFinite` check + numeric clamping (`distance` `0..100000`, fuel price `0..500`, mileage `0.1..150`).
- **UTM Parameters:** Restricted to `UTM_KEYS`, normalized alphanumeric/dash/dot/space strings `<=60` chars, validated upon `sessionStorage` read via `sanitizeUtmObject`.

Server-side schema validation (e.g., **Zod**) is **PENDING** until a backend API exists.

---

## 7. Secret Scanning & 8. Git History Scanning Results

- **`.gitignore`:** Explicitly excludes `.env`, `.env.local`, `.env.development*`, `.env.test*`, `.env.production*`, `*.pem`, `*.key`, `*.cert`, `*.crt`, `credentials.json`, and `secrets.*`.
- **Environment Files:** Only `.env.example` exists on disk, containing strictly public placeholder UI defaults (`VITE_APP_NAME`, `VITE_PHONE_NUMBER`, `VITE_WHATSAPP_NUMBER`, `VITE_WORKSHOP_ADDRESS`, fuel defaults). Zero private keys or API secrets use `VITE_`.
- **Git History Scan (`.git` present):** Executed `git grep` across `git rev-list --all` targeting GitHub PATs, AWS keys, Google API keys, Stripe keys, PEM private keys, and DB connection URIs (excluding documentation examples). Result: **0 secrets discovered** across all branches and historical commits.
- **Tooling Note:** `gitleaks` was not installed in the host environment; Git's native `git grep` across `git rev-list --all` performed full-history pattern inspection.
- **Production `dist/` Inspection:** Verified zero `.map` files, zero `.env` files, and zero credential strings inside `dist/assets/*.js`.

---

## 9. Dependency Audit Results

- **Tool Run:** `npm audit` (after `npm install` on updated `package.json`)
- **Packages Audited:** 73 packages (`dependencies`: `react@18.3.1`, `react-dom@18.3.1`, `lucide-react@^1.84.0`; `devDependencies`: `@vitejs/plugin-react@^4.7.0`, `sharp@^0.35.6`, `vite@^6.4.6`).
- **Result:** **0 vulnerabilities** (`0 critical`, `0 high`, `0 moderate`, `0 low`).
- **Previously Mitigated Issue:** `vite <=6.4.3` (1 high advisory rollup covering 8 advisories) was patched cleanly by upgrading to `vite@6.4.6`.

---

## 10. Error Handling & 11. Rate Limiting Status

- **Safe Error Handling (Implemented):**
  - `ErrorBoundary.jsx` prevents full-screen crashes on React runtime errors without exposing component traces to users.
  - `reviewService.js` catches unavailable/corrupted `localStorage` and returns sanitized error notices (never raw `err.message`, never false-positive success).
  - `clipboard.js` returns `{ ok: false }` cleanly when clipboard APIs fail; UI displays manual copy guidance.
  - `Contact.jsx` clears submission state cleanly, avoids automated-delivery false claims, and keeps entered fields intact on edit/cancel.
- **Rate Limiting Status:**
  - **Current Frontend Protection (Implemented):** Client-side submit locks (`isSubmitting`, `confirmLockRef` 1500ms cooldown in `Contact.jsx`, `submitLockRef` + 5-minute cooldown check in `reviewService.js`). *Important:* Client-side cooldowns are strictly UX/abuse-deterrence helpers and do **not** provide IP-grade rate limiting.
  - **Server-Side API Rate Limiting (Pending Backend):** Marked **PENDING** until serverless/Node APIs are deployed.

---

## 13. File Upload Security Status

- **Status:** **NOT APPLICABLE** to the current release.
- Source reconnaissance confirmed zero `<input type="file">`, `FileReader`, `FormData`, or upload handlers exist in `src/` or `main` branch (`feature/photo-gallery` is an unmerged branch outside this release). No fake upload UI or backend was added.
- If a file upload feature is added in the future with a backend, enforce extension + declared MIME + magic-byte signature validation, max byte size limits, image re-encoding, randomized non-executable server storage outside web roots, path traversal prevention, authentication, and upload rate limiting.

---

## 14. Security Header Findings & 15. GitHub Actions Security Findings

- **GitHub Pages Limitation:** GitHub Pages serves static files over HTTPS with standard GitHub CDN headers, but **does not read `public/_headers` or `vercel.json`** and does not allow custom HTTP response headers (`X-Frame-Options`, `Strict-Transport-Security`, HTTP `Content-Security-Policy` with `frame-ancestors`).
- **Meta CSP Implemented:** Enforces `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: blob:; frame-src 'self' https://maps.google.com https://www.google.com; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self' https://wa.me;` across `index.html` and all generated static pages (`404.html`, `/about/`, `/contact/`, `/services/*/`). Note: `'unsafe-inline'` in `style-src` remains needed for dynamic inline progress/slider styles.
- **GitHub Actions Findings:** Currently, deployment pushes pre-built `dist/` directly to `gh-pages` because the local Personal Access Token lacks `workflow` scope to push `.github/workflows/*.yml`. If GitHub Actions deployment is enabled later via GitHub Web UI or a token with `workflow` scope, configure minimal least-privilege permissions (`contents: read`, `pages: write`, `id-token: write`) and pin third-party action versions (`actions/checkout@v4`, `actions/setup-node@v4`, `actions/configure-pages@v5`, `actions/upload-pages-artifact@v3`, `actions/deploy-pages@v4`, or commit SHA pins).

---

## 16. Automated Testing Results

- **Suite Run:** `npm test` (`node test-suite.js`) after final edits and `npm run build`.
- **Total Passing:** **158 / 158 checks passed**, plus comprehensive modular test suites:
  - `tests/unit/security.test.js`: Contact & review schema gatekeepers, Indian mobile validation, oversized/non-string input rejection, `Infinity`/`NaN` calculator safety, unavailable & corrupt `localStorage` mocks, unavailable clipboard handling, popup-blocked `window.open`, static AST/source scans (`dangerouslySetInnerHTML`, `eval`, `noopener`, PII logging), `ErrorBoundary`, CSP flags, and `dist/` hygiene checks.
  - `tests/unit/calculator.test.js`, `formatCurrency.test.js`, `language.test.js`, `whatsapp.test.js`, `reviews.test.js`, `tests/integration/siteConfig.test.js`, `navigation.test.js`, `tests/e2e/userFlow.test.js`.

---

## 17. Remaining Risks

1. **HTTP Response Header Coverage on GitHub Pages:** `X-Frame-Options`, HTTP `X-Content-Type-Options`, `Permissions-Policy`, HSTS preload header, and CSP `frame-ancestors 'none'` cannot be set by GitHub Pages directly.
2. **`style-src 'unsafe-inline'` Exception:** Required until existing inline `style={{...}}` props are migrated to CSS classes/custom properties.
3. **Browser-Only Review Storage:** Reviews in `CustomerReviews.jsx` remain stored in visitor-local `localStorage`, meaning reviews do not synchronize across users and the client-side moderation modal (`Ctrl+Shift+M`) has no server authentication.

---

## 18. Future Backend Security Requirements (Pending Backend Implementation)

When adding serverless/API endpoints (`POST /api/v1/leads`, `POST /api/reviews`, `PATCH /api/admin/reviews/:id/approve`, future uploads):
1. **Strict Server-Side Schema Validation (Zod):** Re-validate all inputs on the server, reject unknown properties (`.strict()`), enforce `application/json` `Content-Type`, and apply body size limits (e.g., `16kb` JSON payload limit).
2. **Server-Side Rate Limiting (Redis / Upstash / Cloudflare Edge):**
   - Contact enquiry endpoint: max **5 requests / minute / IP**.
   - Review submission endpoint: max **3 requests / 5 minutes / IP** + duplicate payload check + Turnstile/CAPTCHA verification.
   - File upload endpoint (if added): separate limits by user, IP, and upload size.
   - Use verified proxy remote IP / platform edge headers (never trust spoofable `X-Forwarded-For` from unverified clients) and avoid storing raw PII in rate-limit logs.
3. **Admin Authentication:** Protect review moderation endpoints with strong hashed/signed server auth (never rely on client-side keyboard shortcuts).
4. **Magic-Byte Upload Security (if upload is introduced later):** Enforce server-side magic-byte inspection, MIME/extension match verification, size limits, image re-encoding, non-executable object storage, and randomized filenames.

---

## 19. Deployment Recommendations

1. **Immediate GitHub Pages Deployment:** Push updated `main` and deploy freshly built `dist/` (`vite@6.4.6` output including `spa-redirect.js`) to `gh-pages`.
2. **Optional Reverse Proxy / Hosting Upgrade:** Place the custom domain behind **Cloudflare** (using Transform Rules / Response Header Modification) or host on **Netlify / Cloudflare Pages / Vercel**, which automatically enforce the updated `public/_headers` and `vercel.json` HTTP response headers (`X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Strict-Transport-Security`, `frame-ancestors 'none'`).
