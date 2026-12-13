/**
 * Shared subscription constants.
 * All team members must reference these rather than hard-coding string values.
 */

export const CATEGORIES = [
  'Entertainment',
  'Education',
  'Productivity',
  'Utilities',
  'Health and Fitness',
  'Communication',
  'Other',
]

export const BILLING_FREQUENCIES = ['weekly', 'monthly', 'quarterly', 'yearly']

export const STATUSES = ['active', 'paused', 'cancelled']

export const BILLING_FREQUENCY_LABELS = {
  weekly: 'Weekly',
  monthly: 'Monthly',
  quarterly: 'Quarterly',
  yearly: 'Yearly',
}

export const STATUS_LABELS = {
  active: 'Active',
  paused: 'Paused',
  cancelled: 'Cancelled',
}

export const CATEGORY_OPTIONS = CATEGORIES.map((c) => ({ value: c, label: c }))
export const BILLING_FREQUENCY_OPTIONS = BILLING_FREQUENCIES.map((f) => ({
  value: f,
  label: BILLING_FREQUENCY_LABELS[f],
}))
export const STATUS_OPTIONS = STATUSES.map((s) => ({ value: s, label: STATUS_LABELS[s] }))

/** Default reminder window used when preferences are not yet loaded. */
export const DEFAULT_REMINDER_WINDOW_DAYS = 7

/** Storage keys */
export const STORAGE_KEYS = {
  subscriptions: 'subtrack.subscriptions.v1',
  preferences: 'subtrack.preferences.v1',
}

/** Currency used for all amounts in the application. */
export const APP_CURRENCY = 'AUD'
