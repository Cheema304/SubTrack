/**
 * renewalCalculations.js — Billing date advancement utilities.
 *
 * Implements next-renewal-date calculation for all supported billing frequencies.
 * All dates are treated as local calendar dates in YYYY-MM-DD format.
 *
 * Month-end clamping:
 *   When advancing by months and the resulting month has fewer days than the
 *   source day, the result is clamped to the last valid day of that month.
 *   e.g. 31 Jan + 1 month → 28 Feb (non-leap) or 29 Feb (leap year)
 *       31 Jan + 3 months → 30 Apr
 *
 * Leap-year handling:
 *   29 Feb + 1 year → 28 Feb (non-leap target year)
 *   29 Feb + 1 year → 29 Feb (leap target year)
 */

import { parseLocalDate } from './dates'

/**
 * Format a Date object as a YYYY-MM-DD string using local calendar time.
 *
 * @param {Date} date
 * @returns {string}
 */
function toDateString(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

/**
 * Return the last calendar day of a given year/month (1-indexed).
 *
 * @param {number} year
 * @param {number} month — 1-indexed (1=Jan, 12=Dec)
 * @returns {number}
 */
function lastDayOfMonth(year, month) {
  // Day 0 of next month = last day of this month
  return new Date(year, month, 0).getDate()
}

/**
 * Advance a date by a given number of months, clamping to month-end when necessary.
 *
 * @param {Date} date — local Date object
 * @param {number} months — number of months to advance
 * @returns {Date}
 */
function addMonths(date, months) {
  const sourceDay = date.getDate()
  const targetYear = date.getFullYear() + Math.floor((date.getMonth() + months) / 12)
  // getMonth() is 0-indexed; keep it 0-indexed for calculation
  const targetMonth0 = (date.getMonth() + months) % 12
  // Handle negative modulo (shouldn't happen here but be safe)
  const normalised = ((targetMonth0 % 12) + 12) % 12
  const maxDay = lastDayOfMonth(targetYear, normalised + 1)
  const clampedDay = Math.min(sourceDay, maxDay)
  return new Date(targetYear, normalised, clampedDay)
}

/**
 * Calculate the next scheduled renewal date after marking a subscription as renewed.
 *
 * Policy for overdue dates:
 *   Advance the existing scheduled date by exactly one billing cycle.
 *   This keeps the calculation predictable — the user sees one cycle advanced.
 *   If the result is still overdue, it remains so and is shown as such.
 *   Multiple missed cycles are not automatically skipped.
 *
 * @param {string} currentRenewalDate — YYYY-MM-DD
 * @param {string} billingFrequency   — 'weekly' | 'monthly' | 'quarterly' | 'yearly'
 * @returns {string} Next renewal date as YYYY-MM-DD
 * @throws {Error} When input is invalid
 */
export function calculateNextRenewalDate(currentRenewalDate, billingFrequency) {
  const current = parseLocalDate(currentRenewalDate)
  if (!current) {
    throw new Error(`Invalid renewal date: "${currentRenewalDate}"`)
  }

  let next
  switch (billingFrequency) {
    case 'weekly':
      next = new Date(current)
      next.setDate(next.getDate() + 7)
      break

    case 'monthly':
      next = addMonths(current, 1)
      break

    case 'quarterly':
      next = addMonths(current, 3)
      break

    case 'yearly':
      next = addMonths(current, 12)
      break

    default:
      throw new Error(`Unsupported billing frequency: "${billingFrequency}"`)
  }

  return toDateString(next)
}
