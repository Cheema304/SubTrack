/**
 * subscriptionService — asynchronous seed data loading and normalisation.
 *
 * Fetches /data/subscriptions.json, validates each record, and converts
 * the seed format (which uses renewalOffsetDays) into the application
 * data model (which uses a concrete nextRenewalDate in YYYY-MM-DD format).
 *
 * renewalOffsetDays interpretation:
 *   Positive → renewal is N days in the future from today.
 *   Zero     → renewal is due today.
 *   Negative → renewal is N days overdue (past).
 *
 * This ensures the demo dataset always contains meaningful upcoming and
 * overdue records regardless of when the application is first opened.
 * Once seeded, dates are persisted and do not change on refresh.
 */

import { CATEGORIES, BILLING_FREQUENCIES, STATUSES } from '../constants/subscription'

const SEED_URL = '/data/subscriptions.json'

/**
 * Returns today's date as a YYYY-MM-DD string using local calendar time.
 * This avoids UTC-to-local midnight offset issues.
 */
function todayString() {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

/**
 * Calculate a YYYY-MM-DD date string that is `offsetDays` from today.
 * Negative values produce past dates.
 */
function offsetDateString(offsetDays) {
  const d = new Date()
  d.setDate(d.getDate() + offsetDays)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

/**
 * Validate that a seed record contains the required fields.
 * @param {object} record
 * @returns {boolean}
 */
function isValidSeedRecord(record) {
  if (!record || typeof record !== 'object') return false
  if (typeof record.id !== 'string' || !record.id) return false
  if (typeof record.name !== 'string' || !record.name) return false
  if (typeof record.price !== 'number' || record.price < 0) return false
  if (!BILLING_FREQUENCIES.includes(record.billingFrequency)) return false
  if (!STATUSES.includes(record.status)) return false
  return true
}

/**
 * Normalise a seed record into the application subscription data model.
 * - Converts renewalOffsetDays → nextRenewalDate (YYYY-MM-DD).
 * - Falls back gracefully for optional fields.
 * @param {object} record
 * @returns {object} Normalised subscription record.
 */
function normaliseSeedRecord(record) {
  const offsetDays =
    typeof record.renewalOffsetDays === 'number' ? record.renewalOffsetDays : 30

  return {
    id: record.id,
    name: record.name.trim(),
    category: CATEGORIES.includes(record.category) ? record.category : 'Other',
    price: record.price,
    billingFrequency: record.billingFrequency,
    nextRenewalDate: offsetDateString(offsetDays),
    status: record.status,
    website: typeof record.website === 'string' ? record.website.trim() : '',
    notes: typeof record.notes === 'string' ? record.notes.trim() : '',
    createdAt: record.createdAt || new Date().toISOString(),
    updatedAt: record.updatedAt || new Date().toISOString(),
  }
}

/**
 * Fetch and normalise seed subscription data.
 *
 * @returns {Promise<Array>} Resolved subscription records ready for use in Context.
 * @throws {Error} When the network request fails or the response is not OK.
 */
export async function fetchSeedSubscriptions() {
  let response
  try {
    response = await fetch(SEED_URL)
  } catch (networkError) {
    throw new Error(
      `SubTrack: Network error while loading subscription data. ${networkError.message}`
    )
  }

  if (!response.ok) {
    throw new Error(
      `SubTrack: Failed to load subscription data (HTTP ${response.status} ${response.statusText}).`
    )
  }

  let rawData
  try {
    rawData = await response.json()
  } catch {
    throw new Error('SubTrack: Subscription data file contains invalid JSON.')
  }

  if (!Array.isArray(rawData)) {
    throw new Error('SubTrack: Subscription data must be a JSON array.')
  }

  const valid = []
  const skipped = []

  for (const record of rawData) {
    if (isValidSeedRecord(record)) {
      valid.push(normaliseSeedRecord(record))
    } else {
      skipped.push(record?.id ?? '(unknown id)')
    }
  }

  if (skipped.length > 0) {
    console.warn(
      `SubTrack: ${skipped.length} seed record(s) were skipped due to missing or invalid fields:`,
      skipped
    )
  }

  return valid
}

// Export internal functions for testing
export { isValidSeedRecord, normaliseSeedRecord, offsetDateString, todayString }
