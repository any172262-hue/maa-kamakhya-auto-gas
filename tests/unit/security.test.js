import assert from 'assert';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  validateContactField,
  validateContactEnquiry,
  normalizeIndianMobile,
  sanitizePlainInput,
  ALLOWED_CONTACT_SERVICES
} from '../../src/utils/validation.js';
import { calculateFuelCosts } from '../../src/utils/calculator.js';
import { formatINR, formatDistance } from '../../src/utils/formatCurrency.js';
import { buildWhatsAppMessage, buildWhatsAppUrl } from '../../src/utils/whatsapp.js';
import { openWhatsAppChat } from '../../src/services/whatsappService.js';
import {
  validateReviewInput,
  submitReview,
  getApprovedReviews,
  getPendingReviews,
  approveReview,
  rejectReview
} from '../../src/services/reviewService.js';
import { copyTextToClipboard } from '../../src/utils/clipboard.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '../..');

function collectFiles(dir, exts) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectFiles(full, exts));
    } else if (exts.some((ext) => entry.name.endsWith(ext))) {
      results.push(full);
    }
  }
  return results;
}

export async function runSecurityUnitTests() {
  console.log('▶ [Security] Running Comprehensive Security & Gatekeeper Tests:');

  // 1. INPUT VALIDATION TESTS
  assert(validateContactField('fullName', '') !== '', 'Rejects empty fullName');
  assert(validateContactField('fullName', '   ') !== '', 'Rejects whitespace-only fullName');
  assert(validateContactField('fullName', 'A') !== '', 'Rejects 1-char fullName');
  assert(validateContactField('fullName', 'X'.repeat(81)) !== '', 'Rejects oversized fullName (>80)');
  assert(validateContactField('fullName', null) !== '', 'Rejects non-string null fullName');

  assert(normalizeIndianMobile('9876543210') === '9876543210', 'Normalizes valid 10-digit Indian mobile');
  assert(normalizeIndianMobile('+91 9876543210') === '9876543210', 'Normalizes valid +91 prefixed Indian mobile');
  assert(normalizeIndianMobile('5123456789') === '', 'Rejects Indian mobile starting below 6');
  assert(normalizeIndianMobile('98765abcde') === '', 'Rejects alphanumeric malformed mobile');
  assert(validateContactField('phone', '12345') !== '', 'Rejects short mobile number in contact validator');

  assert(
    validateContactField('serviceType', 'Unlisted Fake Service <script>') !== '',
    'Rejects unknown/unlisted service selection'
  );
  assert(
    validateContactField('serviceType', ALLOWED_CONTACT_SERVICES[0]) === '',
    'Accepts known allowlisted service selection'
  );

  assert(
    validateContactField('message', 'M'.repeat(501)) !== '',
    'Rejects oversized message (>500 chars)'
  );
  assert(
    validateContactField('vehicleModel', 'V'.repeat(81)) !== '',
    'Rejects oversized vehicleModel (>80 chars)'
  );
  assert(
    validateContactField('ageConfirmed', false) === 'Please confirm the age requirement before continuing.' &&
      validateContactField('ageConfirmed', 'true') === 'Please confirm the age requirement before continuing.' &&
      validateContactField('ageConfirmed', true) === '',
    'Strictly enforces boolean true for ageConfirmed with natural age requirement message'
  );
  assert(
    validateContactField('termsAccepted', false) !== '' &&
      validateContactField('termsAccepted', 'true') !== '',
    'Strictly enforces boolean true for termsAccepted'
  );

  const missingAgeEnquiry = validateContactEnquiry({
    fullName: 'Ramesh Kalita',
    phone: '9864012345',
    serviceType: ALLOWED_CONTACT_SERVICES[0],
    ageConfirmed: false,
    termsAccepted: true
  });
  assert(
    missingAgeEnquiry.isValid === false &&
      missingAgeEnquiry.errors.ageConfirmed === 'Please confirm the age requirement before continuing.',
    'Rejects enquiry when age confirmation checkbox is unchecked'
  );

  const missingTermsEnquiry = validateContactEnquiry({
    fullName: 'Ramesh Kalita',
    phone: '9864012345',
    serviceType: ALLOWED_CONTACT_SERVICES[0],
    ageConfirmed: true,
    termsAccepted: false
  });
  assert(
    missingTermsEnquiry.isValid === false && Boolean(missingTermsEnquiry.errors.termsAccepted),
    'Rejects enquiry when Terms checkbox is unchecked even if age is confirmed'
  );

  const invalidMobileBothChecked = validateContactEnquiry({
    fullName: 'Ramesh Kalita',
    phone: '5551234567',
    serviceType: ALLOWED_CONTACT_SERVICES[0],
    ageConfirmed: true,
    termsAccepted: true
  });
  assert(
    invalidMobileBothChecked.isValid === false && Boolean(invalidMobileBothChecked.errors.phone),
    'Rejects invalid mobile number even when both checkboxes are accepted'
  );

  const malformedEnquiry = validateContactEnquiry(null);
  assert(malformedEnquiry.isValid === false, 'Rejects non-object enquiry payload cleanly');

  const validEnquiry = validateContactEnquiry({
    fullName: '  Ramesh\u0000 Kalita ',
    phone: '9864012345',
    serviceType: ALLOWED_CONTACT_SERVICES[0],
    vehicleModel: 'Maruti Swift',
    message: 'Need CNG fitting info',
    ageConfirmed: true,
    termsAccepted: true
  });
  assert(validEnquiry.isValid === true, 'Accepts valid complete contact enquiry when age and terms are confirmed');
  assert(
    !validEnquiry.sanitizedData.fullName.includes('\u0000') &&
      validEnquiry.sanitizedData.fullName === 'Ramesh  Kalita',
    'Strips ASCII null/control bytes from sanitized name'
  );
  assert(
    !Object.prototype.hasOwnProperty.call(validEnquiry.sanitizedData, 'ageConfirmed') &&
      !Object.prototype.hasOwnProperty.call(validEnquiry.sanitizedData, 'dateOfBirth'),
    'Does not pass unnecessary age or DOB metadata into WhatsApp sanitized payload'
  );

  // Review schema gatekeeper
  assert(validateReviewInput(null).isValid === false, 'Rejects null review input object');
  assert(
    validateReviewInput({ name: 'Abc', rating: 3.5, comment: 'Valid comment length here' }).isValid === false,
    'Rejects non-integer review rating'
  );
  assert(
    validateReviewInput({ name: 'Abc', rating: true, comment: 'Valid comment length here' }).isValid === false,
    'Rejects boolean rating coercion'
  );
  assert(
    validateReviewInput({ name: 'Abc', rating: 5, comment: 'C'.repeat(1001) }).isValid === false,
    'Rejects oversized review comment (>1000)'
  );

  // Calculator finite & boundary checks
  const infCalc = calculateFuelCosts({
    distance: Infinity,
    petrolPrice: NaN,
    cngPrice: -Infinity,
    petrolMileage: Infinity,
    cngMileage: 0
  });
  assert(
    Number.isFinite(infCalc.petrolCost) &&
      Number.isFinite(infCalc.cngCost) &&
      Number.isFinite(infCalc.monthlySavings) &&
      !Number.isNaN(infCalc.monthlySavings),
    'Calculator rejects Infinity/-Infinity/NaN and prevents NaN outputs'
  );
  assert(formatINR(Infinity) === '₹0' && formatDistance(Infinity) === '0 km', 'Formatters guard against Infinity');

  // 2. WHATSAPP ENCODING, DESTINATION & HANDOFF CONTROLS
  const waUrl = buildWhatsAppUrl({
    fullName: 'Test & Co',
    phone: '9876543210',
    serviceType: ALLOWED_CONTACT_SERVICES[0],
    message: 'Line1\u0000\nLine2'
  });
  assert(waUrl.startsWith('https://wa.me/916913910337?text='), 'WhatsApp URL locked strictly to official destination');
  assert(!buildWhatsAppMessage({ fullName: 'A\u0000B' }).includes('\u0000'), 'WhatsApp message strips null control bytes');

  const contactSrc = fs.readFileSync(path.join(rootDir, 'src/sections/Contact.jsx'), 'utf8');
  assert(
    contactSrc.includes('confirmLockRef.current') && contactSrc.includes('!validation.isValid'),
    'Contact handoff enforces re-validation and double-confirmation lock'
  );
  assert(
    contactSrc.includes('id="age-confirm-checkbox"') &&
      contactSrc.includes('id="terms-checkbox"') &&
      contactSrc.indexOf('id="age-confirm-checkbox"') < contactSrc.indexOf('id="terms-checkbox"') &&
      contactSrc.includes('useState(false)') &&
      !contactSrc.includes('type="date"'),
    'Contact form includes default-unchecked 18+ checkbox above Terms without requesting date of birth'
  );
  const privacySrc = fs.readFileSync(path.join(rootDir, 'src/pages/PrivacyPolicy.jsx'), 'utf8');
  const termsSrc = fs.readFileSync(path.join(rootDir, 'src/pages/TermsConditions.jsx'), 'utf8');
  assert(privacySrc.includes("Children's Privacy") || privacySrc.includes('Children&apos;s Privacy'), 'Privacy Policy contains Age and Childrens Privacy section');
  assert(termsSrc.includes('Age Requirements'), 'Terms & Conditions contains Age Requirements section');
  const confirmModalSrc = fs.readFileSync(path.join(rootDir, 'src/components/ConfirmationModal.jsx'), 'utf8');
  assert(
    confirmModalSrc.includes('HoldToCancelButton') && confirmModalSrc.includes('onConfirm'),
    'Confirmation modal enforces hold-to-cancel and explicit confirm callback before opening WhatsApp'
  );

  // 3. ERROR HANDLING: UNAVAILABLE / CORRUPT STORAGE & UNAVAILABLE CLIPBOARD
  const origLocalStorage = globalThis.localStorage;
  try {
    // Unavailable storage (throws on access)
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      get() {
        throw new Error('SecurityError: storage disabled');
      }
    });
    assert(Array.isArray(getApprovedReviews()), 'getApprovedReviews degrades safely when localStorage throws');
    assert(Array.isArray(getPendingReviews()), 'getPendingReviews degrades safely when localStorage throws');
    const storageFailSubmit = submitReview({
      name: 'Customer One',
      rating: 5,
      comment: 'Excellent installation quality and neat wiring.'
    });
    assert(
      storageFailSubmit.success === false && storageFailSubmit.isStorageError === true,
      'submitReview reports storage error safely instead of falsely claiming success'
    );
    assert(approveReview('rev_1').error === 'Unable to update review storage.' || approveReview('rev_1').success === false, 'approveReview handles storage exception safely');
    assert(rejectReview('rev_1').success === false, 'rejectReview handles storage exception safely');

    // Corrupted / tampered storage data
    const mockStore = {
      mka_approved_reviews: JSON.stringify([
        { id: 'bad1', name: '<script>', rating: 99 },
        'corrupt-string',
        {
          id: 'rev_valid_1',
          name: 'Dhruba Das',
          rating: 5,
          comment: 'Very clean sequential CNG fitment work.',
          service: 'Sequential CNG Kit Installation',
          createdAt: '2026-11-20T10:00:00.000Z',
          status: 'approved',
          isVerified: true
        }
      ]),
      mka_pending_reviews: '{invalid-json'
    };
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      value: {
        getItem: (k) => mockStore[k] ?? null,
        setItem: (k, v) => {
          mockStore[k] = String(v);
        }
      }
    });
    const sanitizedApproved = getApprovedReviews();
    assert(sanitizedApproved.length === 1 && sanitizedApproved[0].id === 'rev_valid_1', 'Filters malformed objects out of approved reviews storage');
    assert(getPendingReviews().length === 0, 'Handles corrupt JSON in pending reviews safely');

    // Review cooldown check inside mock localStorage
    const firstSubmit = submitReview({
      name: 'Manashjyoti',
      rating: 5,
      comment: 'Smooth performance on petrol and CNG switching.'
    });
    assert(firstSubmit.success === true, 'First valid review submission succeeds');
    const secondSubmit = submitReview({
      name: 'Manashjyoti',
      rating: 5,
      comment: 'Trying immediate duplicate review submission.'
    });
    assert(secondSubmit.success === false && secondSubmit.isRateLimited === true, 'Enforces client-side review submission cooldown');
  } finally {
    if (origLocalStorage === undefined) {
      delete globalThis.localStorage;
    } else {
      Object.defineProperty(globalThis, 'localStorage', {
        configurable: true,
        value: origLocalStorage
      });
    }
  }

  // Unavailable clipboard handling
  const clipResult = await copyTextToClipboard('Sample enquiry message');
  assert(clipResult.ok === false, 'copyTextToClipboard fails safely without throwing when browser APIs are absent');

  // Popup-blocked window.open handling in whatsappService
  const origWindow = globalThis.window;
  try {
    globalThis.window = { open: () => null };
    const blockedRes = openWhatsAppChat({ fullName: 'Test User', phone: '9876543210', serviceType: 'CNG services' });
    assert(blockedRes.opened === false && blockedRes.url.startsWith('https://wa.me/916913910337'), 'Detects popup-blocked WhatsApp launch safely');
  } finally {
    if (origWindow === undefined) delete globalThis.window;
    else globalThis.window = origWindow;
  }

  // 4. CODEBASE & STATIC SECURITY CHECKS
  const srcFiles = collectFiles(path.join(rootDir, 'src'), ['.js', '.jsx']);
  for (const file of srcFiles) {
    const content = fs.readFileSync(file, 'utf8');
    const rel = path.relative(rootDir, file);
    assert(!content.includes('dangerouslySetInnerHTML'), `Zero dangerouslySetInnerHTML in ${rel}`);
    assert(!/\beval\s*\(/.test(content) && !content.includes('new Function('), `Zero eval/new Function in ${rel}`);
    assert(!content.includes('document.write('), `Zero document.write in ${rel}`);
    assert(!/console\.(log|warn|error)\([^)]*(formData|phone|fullName|password|token|secret)/i.test(content), `Zero PII/secret console logging in ${rel}`);

    // Verify all target="_blank" tags pair with noopener
    const targetBlankMatches = [...content.matchAll(/target\s*=\s*["']_blank["']/g)];
    for (const m of targetBlankMatches) {
      const windowSlice = content.slice(Math.max(0, m.index - 120), Math.min(content.length, m.index + 160));
      assert(windowSlice.includes('noopener'), `target="_blank" paired with rel="noopener" in ${rel}`);
    }
  }

  // ErrorBoundary & CSP checks
  assert(fs.existsSync(path.join(rootDir, 'src/components/ErrorBoundary.jsx')), 'React ErrorBoundary component exists');
  const appSrc = fs.readFileSync(path.join(rootDir, 'src/App.jsx'), 'utf8');
  assert(appSrc.includes('<ErrorBoundary>'), 'App root is wrapped in ErrorBoundary');

  const indexHtml = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
  assert(!indexHtml.includes("'unsafe-eval'"), 'CSP excludes unsafe-eval');
  assert(!indexHtml.includes("script-src 'self' 'unsafe-inline'"), 'CSP script-src excludes unsafe-inline');

  // Production dist inspection (if built)
  const distDir = path.join(rootDir, 'dist');
  if (fs.existsSync(distDir)) {
    const mapFiles = collectFiles(distDir, ['.map']);
    assert(mapFiles.length === 0, 'Production dist contains zero .map source map files');
    const dist404 = path.join(distDir, '404.html');
    if (fs.existsSync(dist404)) {
      const content404 = fs.readFileSync(dist404, 'utf8');
      assert(content404.includes('/spa-redirect.js'), '404.html uses external CSP-compliant redirect script');
    }
  }

  // Verify sanitizePlainInput handles edge cases
  assert(sanitizePlainInput(123) === '', 'sanitizePlainInput returns empty string for non-strings');

  console.log('  ✓ All comprehensive security & gatekeeper tests passed.');
}
