/**
 * subscriptionReducer.js — Pure reducer for subscription state.
 *
 * State shape:
 * {
 *   subscriptions: Array,   // current subscription records
 *   loading: boolean,       // initial data load in progress
 *   error: string|null,     // load error message
 *   seeded: boolean,        // true once seed data has been stored
 * }
 *
 * Actions:
 *   LOAD_START             — begin async data fetch
 *   LOAD_SUCCESS           — data loaded successfully; payload: { subscriptions }
 *   LOAD_ERROR             — data load failed; payload: { error }
 *   ADD_SUBSCRIPTION       — payload: { subscription }
 *   UPDATE_SUBSCRIPTION    — payload: { id, changes }
 *   DELETE_SUBSCRIPTION    — payload: { id }
 *   SET_STATUS             — payload: { id, status }
 *   RESET_SUBSCRIPTIONS    — payload: { subscriptions } (seed data restored)
 */

export const ACTION_TYPES = {
  LOAD_START: 'LOAD_START',
  LOAD_SUCCESS: 'LOAD_SUCCESS',
  LOAD_ERROR: 'LOAD_ERROR',
  ADD_SUBSCRIPTION: 'ADD_SUBSCRIPTION',
  UPDATE_SUBSCRIPTION: 'UPDATE_SUBSCRIPTION',
  DELETE_SUBSCRIPTION: 'DELETE_SUBSCRIPTION',
  SET_STATUS: 'SET_STATUS',
  RESET_SUBSCRIPTIONS: 'RESET_SUBSCRIPTIONS',
}

export const initialState = {
  subscriptions: [],
  loading: true,
  error: null,
  seeded: false,
}

export function subscriptionReducer(state, action) {
  switch (action.type) {
    case ACTION_TYPES.LOAD_START:
      return { ...state, loading: true, error: null }

    case ACTION_TYPES.LOAD_SUCCESS:
      return {
        ...state,
        loading: false,
        error: null,
        subscriptions: action.payload.subscriptions,
        seeded: true,
      }

    case ACTION_TYPES.LOAD_ERROR:
      return {
        ...state,
        loading: false,
        error: action.payload.error,
      }

    case ACTION_TYPES.ADD_SUBSCRIPTION:
      return {
        ...state,
        subscriptions: [...state.subscriptions, action.payload.subscription],
      }

    case ACTION_TYPES.UPDATE_SUBSCRIPTION:
      return {
        ...state,
        subscriptions: state.subscriptions.map((sub) =>
          sub.id === action.payload.id
            ? { ...sub, ...action.payload.changes, updatedAt: new Date().toISOString() }
            : sub
        ),
      }

    case ACTION_TYPES.DELETE_SUBSCRIPTION:
      return {
        ...state,
        subscriptions: state.subscriptions.filter((sub) => sub.id !== action.payload.id),
      }

    case ACTION_TYPES.SET_STATUS:
      return {
        ...state,
        subscriptions: state.subscriptions.map((sub) =>
          sub.id === action.payload.id
            ? { ...sub, status: action.payload.status, updatedAt: new Date().toISOString() }
            : sub
        ),
      }

    case ACTION_TYPES.RESET_SUBSCRIPTIONS:
      return {
        ...state,
        subscriptions: action.payload.subscriptions,
        error: null,
      }

    default:
      return state
  }
}
