/**
 * subscriptionValidation.js — Reusable form validation for subscription records.
 * Pure functions — no React, no side effects.
 */

import { CATEGORIES, BILLING_FREQUENCIES, STATUSES } from '../../constants/subscription'
import { parseLocalDate, todayDateString } from '../../utils/dates'

const MAX_NAME_LENGTH = 100
const MAX_NOTES_LENGTH = 500
const MAX_AMOUNT = 100000

/**
 * Validate a subscription form value object.
 *
 * @param {object} values — form field values
 * @param {object} [opts]
 * @param {boolean} [opts.isEditing=false] — allow overdue dates when editing
 * @returns {{ isValid: boolean, errors: object }}
 */
export function validateSubscription(values, { isEditing = false } = {}) {
  const errors = {}

  // ── Name ──────────────────────────────────────────────────────
  const name = typeof values.name === 'string' ? values.name.trim() : ''
  if (!name) {
    errors.name = 'Subscription name is required.'
  } else if (name.length > MAX_NAME_LENGTH) {
    errors.name = `Name must be ${MAX_NAME_LENGTH} characters or fewer.`
  }

  // ── Category ──────────────────────────────────────────────────
  if (!values.category || !CATEGORIES.includes(values.category)) {
    errors.category = 'Please select a valid category.'
  }

  // ── Billing amount ────────────────────────────────────────────
  const rawPrice = values.price
  const price = typeof rawPrice === 'string' ? parseFloat(rawPrice) : rawPrice
  if (rawPrice === '' || rawPrice === null || rawPrice === undefined) {
    errors.price = 'Billing amount is required.'
  } else if (!isFinite(price) || isNaN(price)) {
    errors.price = 'Billing amount must be a valid number.'
  } else if (price <= 0) {
    errors.price = 'Billing amount must be greater than zero.'
  } else if (price > MAX_AMOUNT) {
    errors.price = `Billing amount must be ${MAX_AMOUNT.toLocaleString()} or less.`
  }

  // ── Billing frequency ─────────────────────────────────────────
  if (!values.billingFrequency || !BILLING_FREQUENCIES.includes(values.billingFrequency)) {
    errors.billingFrequency = 'Please select a billing frequency.'
  }

  // ── Renewal date ──────────────────────────────────────────────
  const dateStr = values.nextRenewalDate
  if (!dateStr) {
    errors.nextRenewalDate = 'Next renewal date is required.'
  } else {
    const parsed = parseLocalDate(dateStr)
    if (!parsed) {
      errors.nextRenewalDate = 'Please enter a valid date (YYYY-MM-DD).'
    } else if (!isEditing) {
      // For new active subscriptions, warn if date is in the past
      const today = parseLocalDate(todayDateString())
      if (parsed < today && values.status === 'active') {
        errors.nextRenewalDate = 'Renewal date for a new active subscription cannot be in the past.'
      }
    }
    // When editing, past/overdue dates are allowed so overdue subscriptions remain manageable
  }

  // ── Status ────────────────────────────────────────────────────
  if (!values.status || !STATUSES.includes(values.status)) {
    errors.status = 'Please select a valid status.'
  }

  // ── Website URL (optional) ────────────────────────────────────
  const website = typeof values.website === 'string' ? values.website.trim() : ''
  if (website) {
    try {
      const url = new URL(website)
      if (url.protocol !== 'http:' && url.protocol !== 'https:') {
        errors.website = 'Website must use http:// or https://.'
      }
    } catch {
      errors.website = 'Please enter a valid URL (e.g. https://example.com).'
    }
  }

  // ── Notes (optional) ─────────────────────────────────────────
  const notes = typeof values.notes === 'string' ? values.notes : ''
  if (notes.length > MAX_NOTES_LENGTH) {
    errors.notes = `Notes must be ${MAX_NOTES_LENGTH} characters or fewer.`
  }

  return { isValid: Object.keys(errors).length === 0, errors }
}
