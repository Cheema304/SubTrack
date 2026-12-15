/**
 * dataExport.js — Browser-side JSON export utility.
 *
 * Generates a downloadable JSON file containing the current subscription
 * records and preferences. Does not modify application state.
 * Does not transmit data to any external service.
 */

import { todayDateString } from './dates'

/**
 * Build the export payload.
 *
 * @param {Array}  subscriptions — current subscription records from shared state
 * @param {object} preferences   — current preferences from shared state
 * @returns {object} Export object ready for JSON serialisation
 */
export function buildExportPayload(subscriptions, preferences) {
  return {
    schemaVersion: 1,
    application: 'SubTrack',
    exportedAt: new Date().toISOString(),
    currency: 'AUD',
    subscriptions: subscriptions ?? [],
    preferences: preferences ?? {},
  }
}

/**
 * Trigger a browser download of the given payload as a JSON file.
 *
 * @param {object} payload   — object to serialise
 * @param {string} [filename] — override the default filename
 */
export function downloadJSON(payload, filename) {
  const dateStr = todayDateString()
  const name = filename ?? `subtrack-export-${dateStr}.json`
  const json = JSON.stringify(payload, null, 2)
  const blob = new Blob([json], { type: 'application/json' })
  const url = URL.createObjectURL(blob)

  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = name
  anchor.style.display = 'none'
  document.body.appendChild(anchor)
  anchor.click()

  // Clean up — allow time for the download to begin before revoking
  setTimeout(() => {
    URL.revokeObjectURL(url)
    document.body.removeChild(anchor)
  }, 150)
}

/**
 * Export current application data as a downloadable JSON file.
 *
 * @param {Array}  subscriptions
 * @param {object} preferences
 */
export function exportData(subscriptions, preferences) {
  const payload = buildExportPayload(subscriptions, preferences)
  downloadJSON(payload)
}
