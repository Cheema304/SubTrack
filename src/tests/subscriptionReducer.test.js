/**
 * Tests for subscriptionReducer.js
 * Covers all action types and state transitions.
 */

import { describe, it, expect } from 'vitest'
import { subscriptionReducer, ACTION_TYPES, initialState } from '../context/subscriptionReducer'

function makeState(overrides = {}) {
  return { ...initialState, ...overrides }
}

function makeSub(overrides = {}) {
  return {
    id: 'sub-1',
    name: 'Netflix',
    category: 'Entertainment',
    price: 16.99,
    billingFrequency: 'monthly',
    nextRenewalDate: '2026-12-20',
    status: 'active',
    website: '',
    notes: '',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  }
}

describe('subscriptionReducer', () => {

  describe('LOAD_START', () => {
    it('sets loading to true and clears error', () => {
      const state = makeState({ loading: false, error: 'previous error' })
      const next = subscriptionReducer(state, { type: ACTION_TYPES.LOAD_START })
      expect(next.loading).toBe(true)
      expect(next.error).toBeNull()
    })
  })

  describe('LOAD_SUCCESS', () => {
    it('sets loading to false, stores subscriptions, marks seeded', () => {
      const subs = [makeSub()]
      const next = subscriptionReducer(initialState, {
        type: ACTION_TYPES.LOAD_SUCCESS,
        payload: { subscriptions: subs },
      })
      expect(next.loading).toBe(false)
      expect(next.error).toBeNull()
      expect(next.subscriptions).toHaveLength(1)
      expect(next.seeded).toBe(true)
    })

    it('preserves an intentionally empty array', () => {
      const next = subscriptionReducer(initialState, {
        type: ACTION_TYPES.LOAD_SUCCESS,
        payload: { subscriptions: [] },
      })
      expect(next.subscriptions).toEqual([])
      expect(next.seeded).toBe(true)
    })
  })

  describe('LOAD_ERROR', () => {
    it('sets loading to false and stores error message', () => {
      const next = subscriptionReducer(initialState, {
        type: ACTION_TYPES.LOAD_ERROR,
        payload: { error: 'Failed to load' },
      })
      expect(next.loading).toBe(false)
      expect(next.error).toBe('Failed to load')
    })
  })

  describe('ADD_SUBSCRIPTION', () => {
    it('appends a new subscription', () => {
      const state = makeState({ subscriptions: [], seeded: true })
      const sub = makeSub({ id: 'new-1', name: 'Spotify' })
      const next = subscriptionReducer(state, {
        type: ACTION_TYPES.ADD_SUBSCRIPTION,
        payload: { subscription: sub },
      })
      expect(next.subscriptions).toHaveLength(1)
      expect(next.subscriptions[0].name).toBe('Spotify')
    })

    it('does not mutate existing subscriptions', () => {
      const existing = makeSub({ id: 'old-1' })
      const state = makeState({ subscriptions: [existing], seeded: true })
      const next = subscriptionReducer(state, {
        type: ACTION_TYPES.ADD_SUBSCRIPTION,
        payload: { subscription: makeSub({ id: 'new-1' }) },
      })
      expect(next.subscriptions).toHaveLength(2)
      expect(next.subscriptions[0].id).toBe('old-1')
    })
  })

  describe('UPDATE_SUBSCRIPTION', () => {
    it('updates the matching subscription', () => {
      const state = makeState({ subscriptions: [makeSub({ id: 'sub-1', price: 10 })], seeded: true })
      const next = subscriptionReducer(state, {
        type: ACTION_TYPES.UPDATE_SUBSCRIPTION,
        payload: { id: 'sub-1', changes: { price: 20 } },
      })
      expect(next.subscriptions[0].price).toBe(20)
    })

    it('sets updatedAt on the updated record', () => {
      const state = makeState({ subscriptions: [makeSub({ id: 'sub-1' })], seeded: true })
      const next = subscriptionReducer(state, {
        type: ACTION_TYPES.UPDATE_SUBSCRIPTION,
        payload: { id: 'sub-1', changes: { price: 20 } },
      })
      expect(next.subscriptions[0].updatedAt).not.toBe('2026-01-01T00:00:00.000Z')
    })

    it('does not affect other subscriptions', () => {
      const state = makeState({
        subscriptions: [makeSub({ id: 'sub-1' }), makeSub({ id: 'sub-2', name: 'Spotify' })],
        seeded: true,
      })
      const next = subscriptionReducer(state, {
        type: ACTION_TYPES.UPDATE_SUBSCRIPTION,
        payload: { id: 'sub-1', changes: { price: 99 } },
      })
      expect(next.subscriptions.find((s) => s.id === 'sub-2').name).toBe('Spotify')
    })

    it('returns unchanged state when id does not exist', () => {
      const state = makeState({ subscriptions: [makeSub({ id: 'sub-1' })], seeded: true })
      const next = subscriptionReducer(state, {
        type: ACTION_TYPES.UPDATE_SUBSCRIPTION,
        payload: { id: 'nonexistent', changes: { price: 99 } },
      })
      expect(next.subscriptions[0].price).toBe(16.99)
    })
  })

  describe('DELETE_SUBSCRIPTION', () => {
    it('removes the matching subscription', () => {
      const state = makeState({
        subscriptions: [makeSub({ id: 'sub-1' }), makeSub({ id: 'sub-2' })],
        seeded: true,
      })
      const next = subscriptionReducer(state, {
        type: ACTION_TYPES.DELETE_SUBSCRIPTION,
        payload: { id: 'sub-1' },
      })
      expect(next.subscriptions).toHaveLength(1)
      expect(next.subscriptions[0].id).toBe('sub-2')
    })

    it('results in empty array when last subscription is deleted', () => {
      const state = makeState({ subscriptions: [makeSub({ id: 'sub-1' })], seeded: true })
      const next = subscriptionReducer(state, {
        type: ACTION_TYPES.DELETE_SUBSCRIPTION,
        payload: { id: 'sub-1' },
      })
      expect(next.subscriptions).toEqual([])
    })
  })

  describe('SET_STATUS', () => {
    it('changes the status of the matching subscription', () => {
      const state = makeState({ subscriptions: [makeSub({ id: 'sub-1', status: 'active' })], seeded: true })
      const next = subscriptionReducer(state, {
        type: ACTION_TYPES.SET_STATUS,
        payload: { id: 'sub-1', status: 'paused' },
      })
      expect(next.subscriptions[0].status).toBe('paused')
    })

    it('sets updatedAt on the status change', () => {
      const state = makeState({ subscriptions: [makeSub({ id: 'sub-1' })], seeded: true })
      const next = subscriptionReducer(state, {
        type: ACTION_TYPES.SET_STATUS,
        payload: { id: 'sub-1', status: 'cancelled' },
      })
      expect(next.subscriptions[0].updatedAt).not.toBe('2026-01-01T00:00:00.000Z')
    })
  })

  describe('RESET_SUBSCRIPTIONS', () => {
    it('replaces subscriptions with the seed payload', () => {
      const state = makeState({
        subscriptions: [makeSub({ id: 'old' })],
        seeded: true,
        error: 'some error',
      })
      const fresh = [makeSub({ id: 'fresh-1' }), makeSub({ id: 'fresh-2' })]
      const next = subscriptionReducer(state, {
        type: ACTION_TYPES.RESET_SUBSCRIPTIONS,
        payload: { subscriptions: fresh },
      })
      expect(next.subscriptions).toHaveLength(2)
      expect(next.subscriptions[0].id).toBe('fresh-1')
      expect(next.error).toBeNull()
    })
  })

  describe('unknown action', () => {
    it('returns existing state unchanged', () => {
      const state = makeState({ subscriptions: [makeSub()], seeded: true })
      const next = subscriptionReducer(state, { type: 'UNKNOWN_ACTION' })
      expect(next).toBe(state)
    })
  })
})
