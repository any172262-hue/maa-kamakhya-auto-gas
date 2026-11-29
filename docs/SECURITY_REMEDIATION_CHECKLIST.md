# Security Remediation Checklist — Maa Kamakhya Auto Gas

**Last Updated:** November 29, 2026  
**Target Architecture:** Static Client-Side React 18 + Vite 6 SPA (GitHub Pages)

---

## Completed Security Controls

- [x] **SEC-F01 — Central Schema Validation Gatekeeper (`src/utils/validation.js`)**: Enforced runtime type, trim, length bounds, Indian mobile format (`^[6-9]\d{9}$`), allowlisted `serviceType` options, strict `termsAccepted === true`, and control-character stripping.
- [x] **SEC-F02 — Finite Numeric Calculator Gatekeeper (`src/utils/calculator.js`, `src/hooks/useSavingsCalculator.js`, `src/utils/formatCurrency.js`)**: Rejected `Infinity`, `-Infinity`, `NaN`, booleans, negative values, and division-by-zero; clamped upper numeric bounds.
- [x] **SEC-F03 — Duplicate Handoff & Double-Click Protection (`src/sections/Contact.jsx`, `src/sections/CustomerReviews.jsx`)**: Added ref-based confirmation cooldown lock (`confirmLockRef`) and submit lock (`submitLockRef`), preserving Confirmation Modal & 2-second Hold-to-Cancel flow.
- [x] **SEC-F04 — React Error Boundary & Storage/Clipboard Fallbacks (`src/components/ErrorBoundary.jsx`, `src/utils/clipboard.js`, `src/services/reviewService.js`, `src/utils/utm.js`, `src/context/LanguageContext.jsx`)**: Wrapped `<App />` in `ErrorBoundary`, validated JSON objects retrieved from `localStorage`/`sessionStorage`, removed raw error object leaks, and surfaced user-friendly clipboard/storage errors.
- [x] **SEC-F05 — CSP & Hosting Config Alignment (`index.html`, `public/spa-redirect.js`, `scripts/generate_static_pages.cjs`, `public/_headers`, `vercel.json`)**: Moved `404.html` redirect out of inline `<script>` to `public/spa-redirect.js` (`script-src 'self'`), removed ignored `X-Content-Type-Options` HTML meta tag, narrowed `img-src`, and added `frame-src` for Google Maps in `_headers` and `vercel.json`.
- [x] **SEC-F06 — Dependency Vulnerability Remediation (`package.json`, `package-lock.json`)**: Upgraded `vite` to `^6.4.6`, `lucide-react` to `^1.84.0`, and `sharp` to `^0.35.6`; verified `npm audit` reports **0 vulnerabilities**.
- [x] **SEC-F07 — Vite Dev Server Isolation (`vite.config.js`)**: Restricted `server.host` from `true` (`0.0.0.0`) to `'localhost'` and disabled `build.sourcemap`.
- [x] **SEC-F09 — Safe WhatsApp Deep-Link Buttons (`src/pages/ServiceDetailPage.jsx`, `src/utils/whatsapp.js`, `src/services/whatsappService.js`)**: Locked destination to verified business number (`916913910337`), converted service CTA to declarative `noopener noreferrer` links, and checked popup blocking.
- [x] **SEC-F11 & SEC-F12 — Secret, Environment, Git History & `dist/` Verification**: Verified `.gitignore` excludes all `.env*`/key files, `.env.example` holds only non-secret public defaults, Git history (`git rev-list --all`) contains 0 secrets, and `dist/` has 0 `.map` or `.env` files.
- [x] **Automated Security Test Suite (`tests/unit/security.test.js`, `test-suite.js`)**: Added automated tests for validation, storage/clipboard error paths, AST safety checks, and bundle hygiene (`158 / 158` checks passing).

---

## Pending (Requires Future Backend / Proxy Infrastructure)

- [ ] **Server-Side Rate Limiting**: Enforce IP-based rate limits via shared store / edge limiter (Contact API: 5 req/min/IP; Review API: 3 req/5 min/IP) when backend endpoints are introduced.
- [ ] **Server-Side Schema Validation (Zod)**: Validate Content-Type, body size, strict unknown-key rejection, and all fields on future API endpoints.
- [ ] **Authenticated Review Moderation Backend**: Move reviews from browser `localStorage` to a backend database protected by server-side admin authentication, eliminating reliance on client-side `Ctrl+Shift+M` moderation.
- [ ] **HTTP Response Security Headers**: Deploy via Cloudflare / Netlify / Vercel / Nginx to enforce `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Strict-Transport-Security`, `Permissions-Policy`, and `frame-ancestors 'none'` (unsupported natively by GitHub Pages).
- [ ] **Inline Style Removal**: Refactor inline `style={{...}}` attributes in `HoldToCancelButton.jsx`, `SavingsCalculator.jsx`, `CustomerReviews.jsx`, and `index.html` into CSS classes/variables so `'unsafe-inline'` can be removed from `style-src`.
- [ ] **GitHub Actions CI/CD Workflow (Optional)**: Re-authenticate Git with a PAT containing `workflow` scope (or add `.github/workflows/deploy.yml` in GitHub UI) with least-privilege permissions (`contents: read`, `pages: write`, `id-token: write`).

---

## Not Applicable (Current Static Release)

- [N/A] **Magic-Byte File Upload Guard**: No file upload feature exists in `main`; do not deploy upload endpoints without full server-side extension, MIME, magic-byte signature, size, filename randomization, non-executable storage, and rate-limit controls.
- [N/A] **SQL Injection / SSRF / Server Auth / Session Cookies**: Application contains no database, backend HTTP server, or user authentication system in the current static release.
