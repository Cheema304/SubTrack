/**
 * storageService — namespaced LocalStorage persistence.
 *
 * Keys used:
 *   subtrack.subscriptions.v1
 *   subtrack.preferences.v1
 *
 * Behaviour:
 *  - Returns null when no data is found (not an empty array — that is a valid saved state).
 *  - Returns null and logs a warning when stored JSON cannot be parsed.
 *  - Returns null and logs a warning when LocalStorage is unavailable.
 *  - Intentionally empty arrays ([]) are preserved and round-trip correctly.
 */

import { STORAGE_KEYS } from '../constants/subscription'

function isStorageAvailable() {
  try {
    const testKey = '__subtrack_test__'
    localStorage.setItem(testKey, '1')
    localStorage.removeItem(testKey)
    return true
  } catch {
    return false
  }
}

/**
 * Read a JSON value from LocalStorage.
 * @param {string} key
 * @returns {any|null} Parsed value, or null if absent/unreadable.
 */
function readStorage(key) {
  if (!isStorageAvailable()) {
    console.warn('SubTrack: LocalStorage is unavailable. Changes will not persist.')
    return null
  }
  try {
    const raw = localStorage.getItem(key)
    if (raw === null) return null
    return JSON.parse(raw)
  } catch {
    console.warn(`SubTrack: Stored data at key "${key}" could not be parsed. Discarding.`)
    return null
  }
}

/**
 * Write a value as JSON to LocalStorage.
 * @param {string} key
 * @param {any} value
 * @returns {boolean} True on success.
 */
function writeStorage(key, value) {
  if (!isStorageAvailable()) {
    console.warn('SubTrack: LocalStorage is unavailable. Changes will not persist.')
    return false
  }
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch (err) {
    console.error(`SubTrack: Could not write to LocalStorage key "${key}":`, err)
    return false
  }
}

/**
 * Remove a key from LocalStorage.
 * @param {string} key
 */
function removeStorage(key) {
  if (!isStorageAvailable()) return
  try {
    localStorage.removeItem(key)
  } catch {
    // Non-critical
  }
}

// ── Subscription persistence ─────────────────────────────────────

/**
 * Load saved subscriptions.
 * Returns null when no subscriptions have ever been saved (triggers seed data load).
 * Returns [] when the user has explicitly cleared all subscriptions.
 */
export function loadSubscriptions() {
  return readStorage(STORAGE_KEYS.subscriptions)
}

/**
 * Persist the current subscription array.
 * @param {Array} subscriptions
 */
export function saveSubscriptions(subscriptions) {
  return writeStorage(STORAGE_KEYS.subscriptions, subscriptions)
}

/**
 * Clear saved subscriptions, allowing the seed data to reload on next visit.
 */
export function clearSubscriptions() {
  removeStorage(STORAGE_KEYS.subscriptions)
}

// ── Preference persistence ────────────────────────────────────────

/**
 * Load saved user preferences.
 * Returns null when no preferences have been saved.
 */
export function loadPreferences() {
  return readStorage(STORAGE_KEYS.preferences)
}

/**
 * Persist user preferences.
 * @param {object} preferences
 */
export function savePreferences(preferences) {
  return writeStorage(STORAGE_KEYS.preferences, preferences)
}

/**
 * Remove saved preferences, restoring defaults on next load.
 */
export function clearPreferences() {
  removeStorage(STORAGE_KEYS.preferences)
}
