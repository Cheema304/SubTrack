/* eslint-disable react-refresh/only-export-components */
/**
 * SubscriptionContext — shared subscription state for the entire application.
 *
 * Provides the useSubscriptions() hook with the following interface:
 *
 *   subscriptions        — Array of subscription records
 *   loading              — boolean; true during initial data load
 *   error                — string|null; error message if load failed
 *   addSubscription(data)         — add a new subscription record
 *   updateSubscription(id, changes) — update fields on an existing record
 *   deleteSubscription(id)        — remove a record
 *   setSubscriptionStatus(id, status) — change status ('active'|'paused'|'cancelled')
 *   resetSubscriptions()          — restore seed data and clear storage
 *   retryLoad()                   — re-attempt loading after a failure
 *
 * Persistence:
 *   - On first load: checks LocalStorage for existing data.
 *   - If none found: fetches and stores seed JSON.
 *   - On every mutation: persists updated array to LocalStorage.
 *   - resetSubscriptions() re-fetches seed data and overwrites storage.
 *
 * ID generation: crypto.randomUUID() with a Date-based fallback.
 */

import { createContext, useContext, useReducer, useEffect, useCallback, useRef } from 'react'
import { subscriptionReducer, ACTION_TYPES, initialState } from './subscriptionReducer'
import { fetchSeedSubscriptions } from '../services/subscriptionService'
import { loadSubscriptions, saveSubscriptions, clearSubscriptions } from '../services/storageService'

const SubscriptionContext = createContext(null)

function generateId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID()
  }
  return `sub-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

export function SubscriptionProvider({ children }) {
  const [state, dispatch] = useReducer(subscriptionReducer, initialState)
  // Prevent double-fetching in StrictMode
  const loadAttempted = useRef(false)

  const loadData = useCallback(async () => {
    dispatch({ type: ACTION_TYPES.LOAD_START })
    try {
      // Check for previously saved subscriptions
      const saved = loadSubscriptions()

      if (saved !== null) {
        // Restore persisted data (including intentionally empty arrays)
        dispatch({
          type: ACTION_TYPES.LOAD_SUCCESS,
          payload: { subscriptions: saved },
        })
        return
      }

      // No saved data — fetch and store seed data
      const seeded = await fetchSeedSubscriptions()
      saveSubscriptions(seeded)
      dispatch({
        type: ACTION_TYPES.LOAD_SUCCESS,
        payload: { subscriptions: seeded },
      })
    } catch (err) {
      dispatch({
        type: ACTION_TYPES.LOAD_ERROR,
        payload: { error: err.message || 'Failed to load subscriptions.' },
      })
    }
  }, [])

  useEffect(() => {
    if (loadAttempted.current) return
    loadAttempted.current = true
    loadData()
  }, [loadData])

  // Persist on every subscription change (after initial load)
  useEffect(() => {
    if (!state.seeded) return
    saveSubscriptions(state.subscriptions)
  }, [state.subscriptions, state.seeded])

  // ── Operations ──────────────────────────────────────────────────

  /**
   * Add a new subscription.
   * Generates id, createdAt and updatedAt automatically.
   *
   * @param {object} subscriptionData — all required fields except id/timestamps
   */
  const addSubscription = useCallback((subscriptionData) => {
    const now = new Date().toISOString()
    const subscription = {
      ...subscriptionData,
      id: generateId(),
      createdAt: now,
      updatedAt: now,
    }
    dispatch({ type: ACTION_TYPES.ADD_SUBSCRIPTION, payload: { subscription } })
  }, [])

  /**
   * Update specific fields on an existing subscription.
   * updatedAt is set automatically by the reducer.
   *
   * @param {string} id
   * @param {object} changes — partial subscription fields to update
   */
  const updateSubscription = useCallback((id, changes) => {
    if (!id) return
    dispatch({ type: ACTION_TYPES.UPDATE_SUBSCRIPTION, payload: { id, changes } })
  }, [])

  /**
   * Delete a subscription by ID.
   *
   * @param {string} id
   */
  const deleteSubscription = useCallback((id) => {
    if (!id) return
    dispatch({ type: ACTION_TYPES.DELETE_SUBSCRIPTION, payload: { id } })
  }, [])

  /**
   * Change a subscription's status.
   *
   * @param {string} id
   * @param {'active'|'paused'|'cancelled'} status
   */
  const setSubscriptionStatus = useCallback((id, status) => {
    if (!id) return
    dispatch({ type: ACTION_TYPES.SET_STATUS, payload: { id, status } })
  }, [])

  /**
   * Reset to seed data. Re-fetches the JSON, clears storage, and stores fresh records.
   */
  const resetSubscriptions = useCallback(async () => {
    dispatch({ type: ACTION_TYPES.LOAD_START })
    try {
      clearSubscriptions()
      const seeded = await fetchSeedSubscriptions()
      saveSubscriptions(seeded)
      dispatch({
        type: ACTION_TYPES.RESET_SUBSCRIPTIONS,
        payload: { subscriptions: seeded },
      })
    } catch (err) {
      dispatch({
        type: ACTION_TYPES.LOAD_ERROR,
        payload: { error: err.message || 'Failed to reset subscriptions.' },
      })
    }
  }, [])

  /**
   * Re-attempt loading after a failure.
   */
  const retryLoad = useCallback(() => {
    loadAttempted.current = false
    loadData()
  }, [loadData])

  const value = {
    subscriptions: state.subscriptions,
    loading: state.loading,
    error: state.error,
    addSubscription,
    updateSubscription,
    deleteSubscription,
    setSubscriptionStatus,
    resetSubscriptions,
    retryLoad,
  }

  return (
    <SubscriptionContext.Provider value={value}>
      {children}
    </SubscriptionContext.Provider>
  )
}

/**
 * useSubscriptions — consume the shared subscription context.
 * Must be used within a SubscriptionProvider.
 *
 * @returns {{
 *   subscriptions: Array,
 *   loading: boolean,
 *   error: string|null,
 *   addSubscription: function,
 *   updateSubscription: function,
 *   deleteSubscription: function,
 *   setSubscriptionStatus: function,
 *   resetSubscriptions: function,
 *   retryLoad: function,
 * }}
 */
export function useSubscriptions() {
  const context = useContext(SubscriptionContext)
  if (!context) {
    throw new Error('useSubscriptions must be used within a SubscriptionProvider.')
  }
  return context
}
