/**
 * Tests for storageService.js
 * Covers: read/write, missing data, corrupted JSON, empty arrays.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import {
  loadSubscriptions,
  saveSubscriptions,
  clearSubscriptions,
  loadPreferences,
  savePreferences,
  clearPreferences,
} from '../services/storageService'

// Use a simple in-memory mock for localStorage
function createLocalStorageMock() {
  let store = {}
  return {
    getItem: vi.fn((key) => store[key] ?? null),
    setItem: vi.fn((key, value) => { store[key] = value }),
    removeItem: vi.fn((key) => { delete store[key] }),
    clear: vi.fn(() => { store = {} }),
    get length() { return Object.keys(store).length },
    key: vi.fn((i) => Object.keys(store)[i] ?? null),
    _store: () => store,
  }
}

describe('storageService', () => {
  let mockStorage

  beforeEach(() => {
    mockStorage = createLocalStorageMock()
    vi.stubGlobal('localStorage', mockStorage)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  // ── loadSubscriptions ───────────────────────────────────────────

  describe('loadSubscriptions', () => {
    it('returns null when no data has been stored', () => {
      expect(loadSubscriptions()).toBeNull()
    })

    it('returns previously saved subscriptions', () => {
      const subs = [{ id: 'sub-1', name: 'Netflix' }]
      mockStorage.setItem('subtrack.subscriptions.v1', JSON.stringify(subs))
      const result = loadSubscriptions()
      expect(result).toHaveLength(1)
      expect(result[0].name).toBe('Netflix')
    })

    it('returns an empty array when an intentionally empty array was saved', () => {
      mockStorage.setItem('subtrack.subscriptions.v1', JSON.stringify([]))
      const result = loadSubscriptions()
      expect(result).toEqual([])
    })

    it('returns null for corrupted JSON', () => {
      mockStorage.setItem('subtrack.subscriptions.v1', 'NOT VALID JSON {{{')
      expect(loadSubscriptions()).toBeNull()
    })
  })

  // ── saveSubscriptions ───────────────────────────────────────────

  describe('saveSubscriptions', () => {
    it('stores subscriptions and allows retrieval', () => {
      const subs = [{ id: 'sub-1' }]
      saveSubscriptions(subs)
      const stored = JSON.parse(mockStorage.getItem('subtrack.subscriptions.v1'))
      expect(stored).toHaveLength(1)
    })

    it('stores an empty array correctly', () => {
      saveSubscriptions([])
      const stored = JSON.parse(mockStorage.getItem('subtrack.subscriptions.v1'))
      expect(stored).toEqual([])
    })
  })

  // ── clearSubscriptions ──────────────────────────────────────────

  describe('clearSubscriptions', () => {
    it('removes stored subscriptions so loadSubscriptions returns null', () => {
      saveSubscriptions([{ id: 'sub-1' }])
      clearSubscriptions()
      expect(loadSubscriptions()).toBeNull()
    })
  })

  // ── Preferences ─────────────────────────────────────────────────

  describe('loadPreferences', () => {
    it('returns null when no preferences stored', () => {
      expect(loadPreferences()).toBeNull()
    })

    it('returns saved preferences', () => {
      const prefs = { currency: 'AUD', reminderWindowDays: 14 }
      mockStorage.setItem('subtrack.preferences.v1', JSON.stringify(prefs))
      expect(loadPreferences()).toEqual(prefs)
    })

    it('returns null for corrupted preference JSON', () => {
      mockStorage.setItem('subtrack.preferences.v1', 'corrupted')
      expect(loadPreferences()).toBeNull()
    })
  })

  describe('savePreferences', () => {
    it('persists preferences', () => {
      savePreferences({ currency: 'AUD' })
      const stored = JSON.parse(mockStorage.getItem('subtrack.preferences.v1'))
      expect(stored.currency).toBe('AUD')
    })
  })

  describe('clearPreferences', () => {
    it('removes preferences so loadPreferences returns null', () => {
      savePreferences({ currency: 'AUD' })
      clearPreferences()
      expect(loadPreferences()).toBeNull()
    })
  })
})
