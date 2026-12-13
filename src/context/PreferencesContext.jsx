/* eslint-disable react-refresh/only-export-components */
/**
 * PreferencesContext — lightweight shared user preferences.
 *
 * Provides the usePreferences() hook with the following interface:
 *
 *   preferences           — current preference values
 *   updatePreferences(partial) — merge partial updates into preferences
 *   resetPreferences()    — restore default preferences and clear storage
 *
 * Default preferences:
 *   currency:             'AUD'   — display currency (amounts are always stored in AUD)
 *   defaultSort:          'renewal-asc'
 *   reminderWindowDays:   7
 *
 * Currency note:
 *   All monetary amounts in SubTrack are stored as AUD numbers.
 *   The currency preference controls display label only.
 *   It does NOT perform exchange-rate conversion.
 *   Sonam should not silently relabel AUD amounts as other currencies without
 *   clearly communicating this limitation to users.
 *
 * Persistence: saved to and loaded from LocalStorage automatically.
 */

import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { loadPreferences, savePreferences, clearPreferences } from '../services/storageService'

export const DEFAULT_PREFERENCES = {
  currency: 'AUD',
  defaultSort: 'renewal-asc',
  reminderWindowDays: 7,
}

const PreferencesContext = createContext(null)

export function PreferencesProvider({ children }) {
  const [preferences, setPreferences] = useState(() => {
    // Initialise from storage synchronously to avoid a flash of default values
    const saved = loadPreferences()
    if (saved && typeof saved === 'object') {
      return { ...DEFAULT_PREFERENCES, ...saved }
    }
    return { ...DEFAULT_PREFERENCES }
  })

  // Persist whenever preferences change
  useEffect(() => {
    savePreferences(preferences)
  }, [preferences])

  /**
   * Merge partial preference updates.
   *
   * @param {Partial<typeof DEFAULT_PREFERENCES>} partial
   */
  const updatePreferences = useCallback((partial) => {
    setPreferences((prev) => ({ ...prev, ...partial }))
  }, [])

  /**
   * Reset to defaults and clear storage.
   */
  const resetPreferences = useCallback(() => {
    clearPreferences()
    setPreferences({ ...DEFAULT_PREFERENCES })
  }, [])

  const value = { preferences, updatePreferences, resetPreferences }

  return (
    <PreferencesContext.Provider value={value}>
      {children}
    </PreferencesContext.Provider>
  )
}

/**
 * usePreferences — consume the shared preferences context.
 * Must be used within a PreferencesProvider.
 *
 * @returns {{
 *   preferences: typeof DEFAULT_PREFERENCES,
 *   updatePreferences: function,
 *   resetPreferences: function,
 * }}
 */
export function usePreferences() {
  const context = useContext(PreferencesContext)
  if (!context) {
    throw new Error('usePreferences must be used within a PreferencesProvider.')
  }
  return context
}
