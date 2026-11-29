# Business Owner Confirmation Sheet (BUSINESS_OWNER_CONFIRMATION.md)

**Business:** Maa Kamakhya Auto Gas  
**Prepared:** November 29, 2026  
**Purpose:** Track facts already confirmed in code (`src/data/siteConfig.js`) vs. details intentionally omitted or flagged pending explicit sign-off from the business owner.

---

## 1. Confirmed Facts Currently Live on the Website

| Field | Value in `src/data/siteConfig.js` | Status |
| :--- | :--- | :--- |
| **Business / Legal Name** | `Maa Kamakhya Auto Gas` | Confirmed |
| **Address** | `NH 37, Pachim Boragaon, Garchuk, Guwahati - 781035, Assam, India` | Confirmed |
| **District / City / State** | `Kamrup Metropolitan` / `Guwahati` / `Assam` | Confirmed |
| **Filling Station Fuel** | `CNG only` (explicitly distinguishes CNG filling from LPG filling) | Confirmed |
| **Service Categories** | CNG Services, LPG Services, Auto Gas Filling Station (CNG Only), Gas Kit Installation, Vehicle Gas Conversion, Gas Kit Repair and Maintenance | Confirmed |
| **Languages Supported** | English (`en`), Hindi (`hi`), Assamese (`as`) | Implemented |
| **Google Maps Listing URL** | `siteConfig.mapUrl` / embed in `WorkshopLocationMap.jsx` | Active in source |

---

## 2. Items Pending Business Owner Confirmation

Please review and confirm each item below before marking legal drafts final or enabling new disclosures:

1. **Primary Phone & WhatsApp Number (`6913910337` / `+91 69139 10337`):**
   - Currently used for both `tel:+916913910337` and `https://wa.me/916913910337` throughout `siteConfig.js`, `Hero.jsx`, `Navbar.jsx`, `Contact.jsx`, `Footer.jsx`, `ConfirmationModal.jsx`, and structured data.
   - **Action:** Confirm `+91 69139 10337` is accurate for **both** voice calls and customer WhatsApp enquiries (or specify if a separate WhatsApp number is desired).
2. **Official Operating Hours:**
   - Currently `siteConfig.operatingHours = "Not provided"` and UI tells customers *"Please call or message us to confirm today's timings."*
   - **Action:** Provide exact weekly opening/closing times (and Sunday/holiday schedule) if you want fixed hours shown and added to JSON-LD `openingHoursSpecification`.
3. **Business Email Address (`siteConfig.email = null`):**
   - No invented email exists on the website. Customers currently reach you by Phone, WhatsApp, or visiting NH 37, Pachim Boragaon, Garchuk.
   - **Action:** Provide an official business email if you want email contact and DPDP grievance contact displayed.
4. **Statutory Registrations, Certifications & Brand Authorizations:**
   - Any GSTIN, trade license numbers, PESO / RTO / ARAI kit brand approvals, warranty durations, or EMI / financing tie-ups were intentionally left **out** because unverified claims must not be published.
   - **Action:** Supply official certificates or written brand terms if you want any displayed.
5. **Workshop Photography & Gallery:**
   - The `main` production website currently displays brand logo and verified installation diagrams (`public/images/`) with zero stock or unrelated car photos.
   - **Action:** Supply authentic photos of the NH 37 workshop bay / equipment if you want a real photo gallery published later.
6. **Public Google Maps Reviews & Privacy / Terms Final Approval:**
   - Because this static site has no server database, visitor reviews are directed primarily to Google Maps (`siteConfig.mapUrl`).
   - Confirm final wording of `PrivacyPolicy.jsx` and `TermsConditions.jsx` so the `"Draft for owner review"` notice can be updated once approved.
