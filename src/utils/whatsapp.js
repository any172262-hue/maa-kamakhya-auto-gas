import { siteConfig } from '../data/siteConfig.js';
import {
  sanitizePlainInput,
  normalizeIndianMobile,
  VALIDATION_LIMITS
} from './validation.js';

/**
 * Formats a clean, professional WhatsApp inquiry message for Maa Kamakhya Auto Gas.
 * Adheres strictly to verified business details.
 * 
 * Official WhatsApp Number: +91 69139 10337 (916913910337)
 * Click-to-chat format: https://wa.me/916913910337?text=ENCODED_MESSAGE
 * WhatsApp Web format: https://web.whatsapp.com/send?phone=916913910337&text=ENCODED_MESSAGE
 */

function getVerifiedBusinessWhatsAppNumber() {
  const digits = String(siteConfig.whatsappNumber || '').replace(/\D/g, '');
  if (!/^[6-9]\d{9}$/.test(digits)) {
    throw new Error('Verified business WhatsApp number is not configured.');
  }
  return `91${digits}`;
}

export function buildWhatsAppMessage(formData = {}) {
  if (!formData || typeof formData !== 'object') return '';

  // 1. Customer Name
  const name =
    sanitizePlainInput(formData.fullName || formData.name || '', {
      maxLength: VALIDATION_LIMITS.NAME_MAX
    }) || 'Not provided';

  // 2. Customer Mobile Number
  const rawPhone = sanitizePlainInput(String(formData.phone || formData.mobileNumber || ''), {
    maxLength: 20
  });
  let displayPhone = 'Not provided';
  if (rawPhone) {
    const normalized = normalizeIndianMobile(rawPhone);
    displayPhone = normalized ? `+91 ${normalized}` : rawPhone;
  }

  // 3. Selected Service
  const service =
    sanitizePlainInput(
      formData.serviceType || formData.service || formData.serviceCategory || '',
      { maxLength: 120 }
    ) || 'Not provided';

  // 4. Vehicle Model / Make
  let vehicleModel = sanitizePlainInput(formData.vehicleModel || '', {
    maxLength: VALIDATION_LIMITS.VEHICLE_MODEL_MAX
  });
  if (!vehicleModel) {
    const brand = sanitizePlainInput(formData.carBrand || '', { maxLength: 40 });
    const model = sanitizePlainInput(formData.carModel || formData.model || '', {
      maxLength: 60
    });
    if (brand && model) {
      vehicleModel = model.toLowerCase().startsWith(brand.toLowerCase()) ? model : `${brand} ${model}`;
    } else {
      vehicleModel = model || brand;
    }
  }
  const vehicleDisplay = vehicleModel || 'Not provided';

  // 5. Additional Message & Calculator Estimates
  const additionalParts = [];
  const calcEstimate = sanitizePlainInput(formData.calculatorEstimate || formData.estimate || '', {
    maxLength: 300
  });
  if (calcEstimate) {
    additionalParts.push(`Calculator Estimate: ${calcEstimate}`);
  }
  const message = sanitizePlainInput(
    formData.message || formData.additionalRequirements || formData.question || '',
    { maxLength: VALIDATION_LIMITS.MESSAGE_MAX, multiline: true }
  );
  if (message && message !== calcEstimate) {
    additionalParts.push(message);
  }
  const messageDisplay = additionalParts.length > 0 ? additionalParts.join(' | ') : 'No additional message';

  const lines = [
    'Hello Maa Kamakhya Auto Gas Team,',
    '',
    'I would like to make an enquiry.',
    '',
    'CUSTOMER DETAILS',
    '',
    `Full Name: ${name}`,
    '',
    `Mobile Number: ${displayPhone}`,
    '',
    `Service Needed: ${service}`,
    '',
    `Vehicle Model / Make: ${vehicleDisplay}`,
    '',
    `Additional Message: ${messageDisplay}`,
    '',
    'I have reviewed my information and agreed to the Terms & Conditions and Privacy Policy.',
    '',
    'Thank you.'
  ];

  return lines.join('\n');
}

/**
 * Builds the official WhatsApp click-to-chat URL using siteConfig.whatsappNumber
 */
export function buildWhatsAppUrl(formData = {}) {
  const destination = getVerifiedBusinessWhatsAppNumber();
  const message = buildWhatsAppMessage(formData);
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${destination}?text=${encoded}`;
}

/**
 * Builds the official WhatsApp Web click-to-chat URL for desktop/web browser fallback
 */
export function buildWhatsAppWebUrl(formData = {}) {
  const destination = getVerifiedBusinessWhatsAppNumber();
  const message = buildWhatsAppMessage(formData);
  const encoded = encodeURIComponent(message);
  return `https://web.whatsapp.com/send?phone=${destination}&text=${encoded}`;
}
