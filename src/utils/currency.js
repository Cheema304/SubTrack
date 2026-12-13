/**
 * currency.js — Currency formatting utilities.
 *
 * All monetary amounts in SubTrack are stored in AUD.
 * These utilities format numbers for display only — they do not convert currencies.
 */

/**
 * Format a number as an AUD currency string.
 * e.g. 16.99 → "$16.99"
 *
 * @param {number} amount
 * @param {object} [options]
 * @param {boolean} [options.showCents=true] — Show decimal places
 * @param {boolean} [options.compact=false]  — Use compact notation for large amounts (e.g. $1.2k)
 * @returns {string}
 */
export function formatCurrency(amount, { showCents = true, compact = false } = {}) {
  if (typeof amount !== 'number' || isNaN(amount)) return '$0.00'

  if (compact && Math.abs(amount) >= 1000) {
    return new Intl.NumberFormat('en-AU', {
      style: 'currency',
      currency: 'AUD',
      notation: 'compact',
      maximumFractionDigits: 1,
    }).format(amount)
  }

  return new Intl.NumberFormat('en-AU', {
    style: 'currency',
    currency: 'AUD',
    minimumFractionDigits: showCents ? 2 : 0,
    maximumFractionDigits: showCents ? 2 : 0,
  }).format(amount)
}

/**
 * Round a monetary amount to 2 decimal places, avoiding floating-point artefacts.
 * e.g. 16.994999... → 16.99
 *
 * @param {number} amount
 * @returns {number}
 */
export function roundMoney(amount) {
  if (typeof amount !== 'number' || isNaN(amount)) return 0
  return Math.round((amount + Number.EPSILON) * 100) / 100
}

/**
 * Format a number as a plain decimal string with 2 decimal places.
 * Useful for aria-label attributes that should not contain currency symbols.
 *
 * @param {number} amount
 * @returns {string}
 */
export function formatAmountPlain(amount) {
  if (typeof amount !== 'number' || isNaN(amount)) return '0.00'
  return roundMoney(amount).toFixed(2)
}
