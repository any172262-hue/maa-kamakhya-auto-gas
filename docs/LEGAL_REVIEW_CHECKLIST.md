# Legal & Privacy Review Checklist (LEGAL_REVIEW_CHECKLIST.md)

**Website:** Maa Kamakhya Auto Gas  
**Prepared:** November 29, 2026  
**Scope:** Privacy Policy (`src/pages/PrivacyPolicy.jsx`), Terms & Conditions (`src/pages/TermsConditions.jsx`), Contact Enquiry & Age Confirmation Flow (`src/sections/Contact.jsx`), Local Review Notice (`src/sections/CustomerReviews.jsx`)

> **Important Notice:** Both the Privacy Policy and Terms & Conditions pages are explicitly labeled `Status: Draft for owner review`. This checklist identifies legal, regulatory, and business policy items requiring human owner and/or legal counsel verification prior to long-term commercial reliance.

---

## 1. Age Policy & Minor Protection Review

| Item | Website Implementation Status | Owner / Legal Review Required |
| :--- | :--- | :--- |
| General browsing access | Open to all ages (`PrivacyPolicy.jsx`, `TermsConditions.jsx`). No intrusive sitewide 18+ popup gate. | Confirm no restriction desired. |
| Contact enquiry age notice | Displays notice: *"Enquiries should be submitted by individuals aged 18 or older. If you are under 18, please ask your parent or legal guardian to submit the enquiry using their own contact information."* Localized in `en`, `hi`, `as`. | Review wording with legal counsel under **Digital Personal Data Protection Act, 2023 (DPDP Act)**. |
| Mandatory age confirmation checkbox | Unchecked by default (`ageConfirmed: false`), placed above Terms checkbox; blocks WhatsApp review handoff until accepted. Collects no DOB or ID document. | Confirm policy for WhatsApp staff handling if a minor contacts directly via phone/WhatsApp. |
| Self-declaration limitation | `PrivacyPolicy.jsx` Section 6 explicitly discloses that a self-declaration checkbox is a reminder notice only and does **not** serve as verified parental consent where legally mandated. | Confirm whether any future backend service requires formal verifiable parental consent. |
| Customer reviews age notice | `CustomerReviews.jsx` modal notes reviews should be submitted by individuals aged 18 or older and requests no phone/email contact details. | Review before connecting a public review server later. |

---

## 2. Privacy & Data Flow Accuracy (`PrivacyPolicy.jsx`)

| Item | Verified Current Codebase Behavior | Owner Confirmation Item |
| :--- | :--- | :--- |
| Personal data transmission | No backend database or server collects form submissions from this static site. Enquiries are opened client-side in `ConfirmationModal` and handed off to `https://wa.me/916913910337`. | Confirm how WhatsApp/phone customer enquiry records are stored/deleted internally at the workshop. |
| Browser storage | `localStorage` stores `mka_language` and local-only browser review drafts (`mka_approved_reviews`, `mka_pending_reviews`, `mka_last_review_submit`). `sessionStorage` stores optional UTM campaign tags (`mk_auto_gas_utm`). | Confirm accuracy of grievance/data-request contact method (currently phone `+91 69139 10337` / workshop address because email is `null`). |
| Analytics & tracking | Zero third-party analytics, advertising pixels, or tracking cookies are loaded by the codebase. | Confirm before adding Google Analytics / Meta Pixel later (requires consent/cookie update). |
| Embedded third-party content | Google Maps `<iframe>` on Location showcase links/renders map embed (`maps.google.com` / `www.google.com`). | Confirm acceptable privacy disclosure for map interaction. |

---

## 3. Commercial Terms & Service Claims (`TermsConditions.jsx`, `servicePagesData.js`, Locales)

- **Warranty & Guarantee Statements:** Draft Terms note that formal warranty terms and service commitments require explicit business-owner sign-off. All unverified `"free"`, `"EMI"`, `"PESO certified"`, exact savings percentages (`45%–55%`), and per-km cost figures (`₹3.30–₹3.80`) were removed from `en.js`, `hi.js`, `as.js`, and `servicePagesData.js`.
- **Fuel Savings Calculator Disclaimer:** `Footer.jsx`, `SavingsCalculator.jsx`, and `TermsConditions.jsx` clearly state that calculations are rough estimates based on user-supplied values.
- **Dispute Resolution & Governing Law:** Confirm Guwahati / Kamrup Metropolitan, Assam jurisdiction wording with local legal advisor before finalizing Terms & Conditions.
