/**
 * Formats a numeric value into standard Indian Rupee notation (e.g. ₹18,815)
 * @param {number} value
 * @returns {string}
 */
export function formatINR(value) {
  const num = Number(value);
  if (value === undefined || value === null || !Number.isFinite(num)) {
    return '₹0';
  }

  const rounded = Math.round(Math.max(0, num));
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(rounded);
}

/**
 * Formats a distance number with km suffix
 * @param {number} distance
 * @returns {string}
 */
export function formatDistance(distance) {
  const num = Number(distance);
  if (distance === undefined || distance === null || !Number.isFinite(num)) {
    return '0 km';
  }
  return new Intl.NumberFormat('en-IN').format(Math.round(Math.max(0, num))) + ' km';
}
