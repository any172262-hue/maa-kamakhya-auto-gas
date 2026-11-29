# Accessibility Audit Report (ACCESSIBILITY_AUDIT.md)

**Website:** Maa Kamakhya Auto Gas  
**Audit Standard:** WCAG 2.2 Level AA  
**Audit Date:** November 29, 2026  
**Verification Method:** Source code audit + CSS inspection + live Chromium keyboard/viewport testing

---

## 1. Executive Summary

A full WCAG 2.2 Level AA accessibility audit and remediation pass was performed on the interactive application. Key remediations resolved missing keyboard focus trapping in dialogs and mobile menus, focus restoration on close, skipped heading levels (`h2 -> h4`), invalid ARIA list grouping roles, and mobile navbar text clipping at `320px` and `375px`.

---

## 2. Remediations Implemented

### 2.1 Reusable Modal & Drawer Focus Trap (`src/hooks/useFocusTrap.js`)
- Built a dedicated React hook managing:
  - Recording `previousFocusRef.current` prior to focus transfer.
  - Focusing either an explicit `initialFocusRef` (e.g., Search input) or the first focusable descendant inside the dialog container.
  - Wrapping `Tab` and `Shift+Tab` cyclically across all enabled, visible focusable descendants.
  - Handling `Escape` cleanly via `onClose`.
  - Restoring focus safely to the invoking trigger on close (`restoreFocus: true`).
- Integrated across all 4 overlay surfaces:
  - `src/components/ConfirmationModal.jsx` (and removed delayed button-disable race in `Contact.jsx` so `Escape` restores focus directly to the submit button).
  - `src/components/SearchModal.jsx` (restores focus to `"Open search"`).
  - `src/components/Navbar.jsx` mobile navigation drawer (`role="dialog"`, `aria-modal="true"`, restores focus to `"Open navigation menu"`).
  - `src/sections/CustomerReviews.jsx` review modal (restores focus to `"Write a Review"`).

### 2.2 Heading Hierarchy Fixes
- **`src/sections/Hero.jsx`:** Changed `<h3 className="hero-brand-title">` to `<h2 className="hero-brand-title">` under hero section `<h1>`.
- **`src/components/Footer.jsx`:** Changed all 5 `<h4 className="footer-heading">` elements to `<h2 className="footer-heading">`.
- **`src/sections/CustomerReviews.jsx`:** Changed review author heading `<h4 className="reviewer-name">` to `<h3 className="reviewer-name">` under `<SectionHeading>` (`<h2>`).
- **`src/sections/WorkshopLocationMap.jsx`:** Changed `<h4 className="showcase-brand-title">` and `<h4 className="routes-title">` to `<h3>`.
- **Verified DOM Result:** Live homepage heading counts measure `<h1>: 1`, `<h2>: 15`, `<h3>: 33`, `<h4>: 0`, `<h5>: 0`, `<h6>: 0` with zero skipped levels.

### 2.3 Semantic Roles & Control Fixes
- **`src/sections/Services.jsx`:** Replaced `<div className="service-pills-grid" role="list">` containing `<button>` children with `role="group"`, and added `e.preventDefault()` on `"Go to Enquiry Form"` smooth-scroll link.
- **`src/styles/components.css`:** Added `-moz-appearance: none` and `background-color: var(--color-soft-white)` to `.form-select` for clean cross-browser rendering, and fixed `@keyframes modalScaleIn` initial state.
- **`src/styles/responsive.css`:** Adjusted mobile header brand font-size and spacing at `<= 480px` and `<= 360px` so `"MAA KAMAKHYA AUTO GAS"` fits cleanly on a single line at both `320px` and `375px` without horizontal clipping.

---

## 3. WCAG 2.2 Level AA Verification Matrix

- **1.1.1 Non-text Content:** Logo images declare explicit `alt`; decorative `lucide-react` icons sit inside labeled buttons/headings or carry `aria-hidden="true"`.
- **1.4.3 Contrast & 1.4.11 Non-text Contrast:** Deep Navy (`#07152C`) on White/Soft White and Gold (`#FFD52A`) on Deep Navy maintain high contrast; focus outlines use `#FFD52A` (`outline: 2px solid` / `outline-offset: 3px`) on `:focus-visible`.
- **1.4.10 Reflow (320px to 1440px):** Live browser checks confirmed `0` horizontal overflow (`overflowing: []`) across `320x568`, `360x640`, `375x812`, `390x844`, `768x1024`, `1024x768`, and `1440x900`.
- **2.1.1 Keyboard & 2.4.3 Focus Order:** Verified `Tab` wrapping inside Mobile Drawer (`12` focusable items), Review Modal (`14` step loop), Search Modal, and Confirmation Modal (`Escape` closure and focus restoration confirmed on every dialog).
- **2.3.3 Motion Safety:** `@media (prefers-reduced-motion: reduce)` honored globally in CSS.
- **3.1.1 Language of Page:** Switching between English (`en`), Hindi (`hi`), and Assamese (`as`) dynamically updates `<html lang="...">`.
- **3.3.1 / 3.3.2 Error Identification & Labels:** Every contact/review field has persistent `<label htmlFor>` associations, `aria-invalid`, `aria-required="true"`, `aria-describedby` helper hints, and accessible `role="alert"` / `role="status"` announcements in `en`, `hi`, and `as`.
