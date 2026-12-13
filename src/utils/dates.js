/**
 * dates.js — Calendar date utilities.
 *
 * All renewal dates are stored as YYYY-MM-DD strings.
 * Dates are compared as local calendar dates to avoid UTC-midnight offset errors
 * that occur when Date.parse() treats YYYY-MM-DD as UTC.
 *
 * Key rule: never use `new Date('YYYY-MM-DD')` for day comparisons — it parses
 * as midnight UTC, which shifts the date by one day in timezones behind UTC
 * (e.g. Australia/Sydney during AEDT is UTC+11).
 * Instead, parse into year/month/day components and build a local midnight date.
 */

/**
 * Parse a YYYY-MM-DD string into a local midnight Date object.
 * Returns null for invalid input.
 *
 * @param {string} dateStr
 * @returns {Date|null}
 */
export function parseLocalDate(dateStr) {
  if (typeof dateStr !== 'string') return null
  const match = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (!match) return null
  const [, y, m, d] = match.map(Number)
  const date = new Date(y, m - 1, d)
  // Validate (e.g. rejects Feb 30)
  if (date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d) {
    return null
  }
  return date
}

/**
 * Return today as a local midnight Date.
 *
 * @returns {Date}
 */
export function localToday() {
  const now = new Date()
  return new Date(now.getFullYear(), now.getMonth(), now.getDate())
}

/**
 * Return the difference in whole calendar days between two local dates.
 * Positive: target is in the future. Negative: target is in the past.
 *
 * @param {Date} from — typically today
 * @param {Date} to   — typically renewal date
 * @returns {number}
 */
export function calendarDaysDiff(from, to) {
  const msPerDay = 1000 * 60 * 60 * 24
  // Normalise to midnight to avoid DST-related fractional days
  const fromMidnight = new Date(from.getFullYear(), from.getMonth(), from.getDate())
  const toMidnight = new Date(to.getFullYear(), to.getMonth(), to.getDate())
  return Math.round((toMidnight - fromMidnight) / msPerDay)
}

/**
 * Calculate how many calendar days remain until a renewal date.
 * Returns:
 *   Positive integer — days until renewal
 *   0                — due today
 *   Negative integer — overdue by that many days
 *
 * @param {string} renewalDateStr — YYYY-MM-DD
 * @returns {number|null} null when the date string is invalid
 */
export function daysUntilRenewal(renewalDateStr) {
  const renewalDate = parseLocalDate(renewalDateStr)
  if (!renewalDate) return null
  return calendarDaysDiff(localToday(), renewalDate)
}

/**
 * Determine the renewal urgency category for display purposes.
 *
 * @param {string} renewalDateStr
 * @param {number} [reminderWindowDays=7]
 * @returns {'overdue' | 'today' | 'upcoming' | 'future' | 'unknown'}
 */
export function getRenewalStatus(renewalDateStr, reminderWindowDays = 7) {
  const days = daysUntilRenewal(renewalDateStr)
  if (days === null) return 'unknown'
  if (days < 0) return 'overdue'
  if (days === 0) return 'today'
  if (days <= reminderWindowDays) return 'upcoming'
  return 'future'
}

/**
 * Format a YYYY-MM-DD string as a human-readable date.
 * e.g. "2026-12-20" → "20 Dec 2026"
 *
 * @param {string} dateStr
 * @returns {string}
 */
export function formatDate(dateStr) {
  const date = parseLocalDate(dateStr)
  if (!date) return 'Invalid date'
  return date.toLocaleDateString('en-AU', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

/**
 * Format a YYYY-MM-DD string as a short date.
 * e.g. "2026-12-20" → "20 Dec"
 *
 * @param {string} dateStr
 * @returns {string}
 */
export function formatDateShort(dateStr) {
  const date = parseLocalDate(dateStr)
  if (!date) return '—'
  return date.toLocaleDateString('en-AU', {
    day: 'numeric',
    month: 'short',
  })
}

/**
 * Return a relative time description for a renewal date.
 * e.g. "Due today", "In 3 days", "5 days overdue", "In 2 months"
 *
 * @param {string} renewalDateStr
 * @returns {string}
 */
export function formatRelativeRenewal(renewalDateStr) {
  const days = daysUntilRenewal(renewalDateStr)
  if (days === null) return 'Unknown date'
  if (days === 0) return 'Due today'
  if (days < 0) return `${Math.abs(days)} day${Math.abs(days) === 1 ? '' : 's'} overdue`
  if (days === 1) return 'Due tomorrow'
  if (days < 30) return `In ${days} days`
  if (days < 60) return 'In about a month'
  const months = Math.round(days / 30)
  return `In ${months} months`
}

/**
 * Format an ISO timestamp for display in a contribution log or note.
 * e.g. "2026-12-12T14:30:00.000Z" → "12 Dec 2026"
 *
 * @param {string} isoString
 * @returns {string}
 */
export function formatISODate(isoString) {
  if (!isoString) return '—'
  try {
    return new Date(isoString).toLocaleDateString('en-AU', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  } catch {
    return '—'
  }
}

/**
 * Return today's date as a YYYY-MM-DD string in local time.
 *
 * @returns {string}
 */
export function todayDateString() {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}
