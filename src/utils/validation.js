import { servicesData } from '../data/services.js';

export const VALIDATION_LIMITS = {
  NAME_MIN: 2,
  NAME_MAX: 80,
  REVIEW_NAME_MIN: 2,
  REVIEW_NAME_MAX: 50,
  VEHICLE_MODEL_MAX: 80,
  MESSAGE_MAX: 500,
  REVIEW_COMMENT_MIN: 1,
  REVIEW_COMMENT_MAX: 1000,
  REVIEW_SERVICE_MAX: 80,
  UTM_MAX: 60,
  MAX_STORED_REVIEWS: 50,
  CALCULATOR: {
    distance: { min: 0, max: 100000, default: 5000 },
    petrolPrice: { min: 0, max: 500, default: 107 },
    cngPrice: { min: 0, max: 500, default: 91 },
    petrolMileage: { min: 0.1, max: 150, default: 15 },
    cngMileage: { min: 0.1, max: 150, default: 27 }
  }
};

export const ALLOWED_CONTACT_SERVICES = [
  ...servicesData.map((svc) => svc.title),
  'Vehicle Compatibility Check',
  'Wholesale & Dealership Supply',
  'General Enquiry',
  'Others'
];

export const ALLOWED_REVIEW_SERVICES = [
  'CNG / LPG Service',
  'Sequential CNG Kit Installation',
  'CNG Cylinder Hydro-Testing',
  'CNG Retrofitment & Conversion',
  'LPG Kit Service & Tuning',
  'Auto Gas Diagnostic & Maintenance',
  'General CNG Servicing'
];

/**
 * Strips ASCII control characters (preserving optional newlines/tabs if multiline)
 * and trims whitespace. Prevents control-character/header/null-byte injection.
 */
export function sanitizePlainInput(value, { maxLength = 500, multiline = false } = {}) {
  if (typeof value !== 'string') return '';
  // Remove NULL bytes and non-printable ASCII control chars
  const controlPattern = multiline
    ? /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g
    : /[\u0000-\u001F\u007F]/g;

  return value
    .replace(controlPattern, multiline ? '' : ' ')
    .replace(/\r\n/g, '\n')
    .trim()
    .slice(0, maxLength);
}

/**
 * Normalizes and validates an Indian 10-digit mobile number.
 * Accepts 10 digits starting with 6-9 (optionally prefixed with +91 or 91 with spaces/hyphens).
 * Returns normalized 10-digit string or empty string if invalid.
 */
export function normalizeIndianMobile(value) {
  if (typeof value !== 'string' && typeof value !== 'number') return '';
  const str = String(value).trim();
  if (!str) return '';

  // Reject unexpected alphabetic or punctuation characters early
  if (/[^\d\s+-]/.test(str)) return '';

  const digits = str.replace(/\D/g, '');
  let normalized = digits;

  if (digits.length === 12 && digits.startsWith('91')) {
    normalized = digits.slice(2);
  } else if (digits.length !== 10) {
    return '';
  }

  return /^[6-9]\d{9}$/.test(normalized) ? normalized : '';
}

/**
 * Validates a single contact enquiry field. Returns an error string or empty string ''.
 */
export function validateContactField(name, value, translator) {
  const t = typeof translator === 'function' ? translator : (_k, _p, fallback) => fallback;

  switch (name) {
    case 'fullName': {
      if (typeof value !== 'string' || !value.trim()) {
        return t('contact.errNameRequired', {}, 'Please enter your name.');
      }
      const clean = value.trim();
      if (clean.length < VALIDATION_LIMITS.NAME_MIN) {
        return t('contact.errNameMin', {}, 'Please enter at least 2 characters for your name.');
      }
      if (clean.length > VALIDATION_LIMITS.NAME_MAX) {
        return 'Please keep your name under 80 characters.';
      }
      return '';
    }

    case 'phone': {
      if (typeof value !== 'string' || !value.trim()) {
        return t('contact.errPhoneRequired', {}, 'Please enter a valid mobile number.');
      }
      const normalized = normalizeIndianMobile(value);
      if (!normalized) {
        return t('contact.errPhoneInvalid', {}, 'Please enter a valid mobile number.');
      }
      return '';
    }

    case 'serviceType': {
      if (typeof value !== 'string' || !value.trim()) {
        return t('contact.errServiceRequired', {}, 'Please select a service.');
      }
      if (!ALLOWED_CONTACT_SERVICES.includes(value.trim())) {
        return 'Please select a valid service from the list.';
      }
      return '';
    }

    case 'vehicleModel': {
      if (value === undefined || value === null || value === '') return '';
      if (typeof value !== 'string') {
        return 'Please enter a valid vehicle model or make.';
      }
      if (value.trim().length > VALIDATION_LIMITS.VEHICLE_MODEL_MAX) {
        return 'Please keep the vehicle model under 80 characters.';
      }
      return '';
    }

    case 'message': {
      if (value === undefined || value === null || value === '') return '';
      if (typeof value !== 'string') {
        return 'Please enter a valid message.';
      }
      if (value.trim().length > VALIDATION_LIMITS.MESSAGE_MAX) {
        return 'Please keep your message under 500 characters.';
      }
      return '';
    }

    case 'ageConfirmed': {
      if (value !== true) {
        return t('contact.errAgeRequired', {}, 'Please confirm the age requirement before continuing.');
      }
      return '';
    }

    case 'termsAccepted': {
      if (value !== true) {
        return t('contact.errTermsRequired', {}, 'Please accept the Terms & Conditions and Privacy Policy to continue.');
      }
      return '';
    }

    default:
      return '';
  }
}

/**
 * Full schema gatekeeper for the Contact Enquiry payload.
 * Returns { isValid, errors, sanitizedData }.
 */
export function validateContactEnquiry(payload = {}, translator) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return {
      isValid: false,
      errors: { form: 'Please enter valid enquiry details.' },
      sanitizedData: null
    };
  }

  const errors = {};
  const fields = ['fullName', 'phone', 'serviceType', 'vehicleModel', 'message', 'ageConfirmed', 'termsAccepted'];

  for (const field of fields) {
    const err = validateContactField(field, payload[field], translator);
    if (err) {
      errors[field] = err;
    }
  }

  const isValid = Object.keys(errors).length === 0;
  const sanitizedData = isValid
    ? {
        fullName: sanitizePlainInput(payload.fullName, { maxLength: VALIDATION_LIMITS.NAME_MAX }),
        phone: normalizeIndianMobile(payload.phone),
        serviceType: sanitizePlainInput(payload.serviceType, { maxLength: 120 }),
        vehicleModel: sanitizePlainInput(payload.vehicleModel || '', { maxLength: VALIDATION_LIMITS.VEHICLE_MODEL_MAX }),
        message: sanitizePlainInput(payload.message || '', { maxLength: VALIDATION_LIMITS.MESSAGE_MAX, multiline: true }),
        termsAccepted: true
      }
    : null;

  return { isValid, errors, sanitizedData };
}

/**
 * Strict numeric finite-value gatekeeper for calculator parameters.
 */
export function sanitizeCalculatorNumber(value, { min, max, fallback }) {
  if (value === null || value === undefined || value === '' || typeof value === 'boolean') {
    return fallback;
  }
  const num = Number(value);
  if (!Number.isFinite(num)) {
    return fallback;
  }
  return Math.min(max, Math.max(min, num));
}

/**
 * Validates a review object loaded from storage to guard against corrupted or tampered JSON.
 */
export function isValidStoredReview(item) {
  if (!item || typeof item !== 'object' || Array.isArray(item)) return false;
  if (typeof item.id !== 'string' || !item.id.trim() || item.id.length > 64) return false;
  if (typeof item.name !== 'string' || item.name.trim().length < VALIDATION_LIMITS.REVIEW_NAME_MIN || item.name.length > 200) return false;
  if (!Number.isInteger(item.rating) || item.rating < 1 || item.rating > 5) return false;
  if (typeof item.comment !== 'string' || item.comment.trim().length < VALIDATION_LIMITS.REVIEW_COMMENT_MIN || item.comment.length > 3000) return false;
  if (item.status !== 'pending' && item.status !== 'approved') return false;
  if (typeof item.createdAt !== 'string' || Number.isNaN(Date.parse(item.createdAt))) return false;
  return true;
}
