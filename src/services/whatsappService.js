import { buildWhatsAppUrl } from '../utils/whatsapp.js';

/**
 * Service to format and trigger WhatsApp inquiries to official destination +91 69139 10337
 */
export function buildWhatsAppInquiryUrl(formData = {}) {
  return buildWhatsAppUrl(formData);
}

export function openWhatsAppChat(formData = {}) {
  const url = buildWhatsAppInquiryUrl(formData);
  if (typeof window === 'undefined' || typeof window.open !== 'function') {
    return { opened: false, url };
  }
  const win = window.open(url, '_blank', 'noopener,noreferrer');
  return { opened: win !== null, url };
}
