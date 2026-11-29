/**
 * Safely copies plain text to the browser clipboard with a fallback textarea path.
 * Never throws; returns { ok: true } on success or { ok: false } when unavailable.
 */
export async function copyTextToClipboard(text) {
  if (typeof text !== 'string' || !text) {
    return { ok: false };
  }

  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      return { ok: true };
    }
  } catch {
    // Fall through to legacy selection fallback
  }

  try {
    if (typeof document !== 'undefined' && document.body) {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      const copied = typeof document.execCommand === 'function' ? document.execCommand('copy') : false;
      document.body.removeChild(textarea);
      return { ok: Boolean(copied) };
    }
  } catch {
    // Graceful failure if clipboard access is blocked
  }

  return { ok: false };
}
