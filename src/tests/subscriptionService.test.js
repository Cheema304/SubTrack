/**
 * Tests for subscriptionService.js
 * Covers: validation, normalisation, fetch success/failure, malformed JSON,
 *         invalid records, relative date offsets.
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import {
  fetchSeedSubscriptions,
  isValidSeedRecord,
  normaliseSeedRecord,
  offsetDateString,
} from '../services/subscriptionService'

// ── isValidSeedRecord ─────────────────────────────────────────────

describe('isValidSeedRecord', () => {
  const valid = {
    id: 'sub-001',
    name: 'Netflix',
    price: 16.99,
    billingFrequency: 'monthly',
    status: 'active',
  }

  it('returns true for a complete valid record', () => {
    expect(isValidSeedRecord(valid)).toBe(true)
  })

  it('returns false when id is missing', () => {
    expect(isValidSeedRecord({ ...valid, id: '' })).toBe(false)
  })

  it('returns false when name is missing', () => {
    expect(isValidSeedRecord({ ...valid, name: '' })).toBe(false)
  })

  it('returns false when price is negative', () => {
    expect(isValidSeedRecord({ ...valid, price: -1 })).toBe(false)
  })

  it('returns false when price is not a number', () => {
    expect(isValidSeedRecord({ ...valid, price: '10' })).toBe(false)
  })

  it('returns false for unknown billingFrequency', () => {
    expect(isValidSeedRecord({ ...valid, billingFrequency: 'daily' })).toBe(false)
  })

  it('returns false for unknown status', () => {
    expect(isValidSeedRecord({ ...valid, status: 'active-ish' })).toBe(false)
  })

  it('returns false for null input', () => {
    expect(isValidSeedRecord(null)).toBe(false)
  })

  it('returns false for non-object input', () => {
    expect(isValidSeedRecord('string')).toBe(false)
  })
})

// ── normaliseSeedRecord ───────────────────────────────────────────

describe('normaliseSeedRecord', () => {
  const seed = {
    id: 'sub-001',
    name: '  Netflix  ',
    category: 'Entertainment',
    price: 16.99,
    billingFrequency: 'monthly',
    renewalOffsetDays: 10,
    status: 'active',
    website: 'https://netflix.com',
    notes: 'Standard plan',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  }

  it('trims name whitespace', () => {
    expect(normaliseSeedRecord(seed).name).toBe('Netflix')
  })

  it('converts renewalOffsetDays to nextRenewalDate in YYYY-MM-DD format', () => {
    const result = normaliseSeedRecord(seed)
    expect(result.nextRenewalDate).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    expect(result).not.toHaveProperty('renewalOffsetDays')
  })

  it('places nextRenewalDate approximately N days from today', () => {
    const result = normaliseSeedRecord({ ...seed, renewalOffsetDays: 7 })
    const expected = offsetDateString(7)
    expect(result.nextRenewalDate).toBe(expected)
  })

  it('handles negative offsets (overdue dates)', () => {
    const result = normaliseSeedRecord({ ...seed, renewalOffsetDays: -5 })
    const expected = offsetDateString(-5)
    expect(result.nextRenewalDate).toBe(expected)
  })

  it('defaults unknown category to "Other"', () => {
    const result = normaliseSeedRecord({ ...seed, category: 'Gaming' })
    expect(result.category).toBe('Other')
  })

  it('defaults missing renewalOffsetDays to 30', () => {
    // eslint-disable-next-line no-unused-vars
    const { renewalOffsetDays: _removed, ...withoutOffset } = seed
    const result = normaliseSeedRecord(withoutOffset)
    const expected = offsetDateString(30)
    expect(result.nextRenewalDate).toBe(expected)
  })

  it('preserves all required fields', () => {
    const result = normaliseSeedRecord(seed)
    expect(result).toHaveProperty('id', 'sub-001')
    expect(result).toHaveProperty('name', 'Netflix')
    expect(result).toHaveProperty('price', 16.99)
    expect(result).toHaveProperty('billingFrequency', 'monthly')
    expect(result).toHaveProperty('status', 'active')
    expect(result).toHaveProperty('nextRenewalDate')
    expect(result).toHaveProperty('category', 'Entertainment')
    expect(result).toHaveProperty('website')
    expect(result).toHaveProperty('notes')
    expect(result).toHaveProperty('createdAt')
    expect(result).toHaveProperty('updatedAt')
  })
})

// ── fetchSeedSubscriptions ────────────────────────────────────────

describe('fetchSeedSubscriptions', () => {
  const validSeedData = [
    {
      id: 'sub-001',
      name: 'Netflix',
      category: 'Entertainment',
      price: 16.99,
      billingFrequency: 'monthly',
      renewalOffsetDays: 10,
      status: 'active',
      website: 'https://netflix.com',
      notes: '',
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    },
  ]

  let mockFetch

  beforeEach(() => {
    mockFetch = vi.fn()
    vi.stubGlobal('fetch', mockFetch)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('returns normalised records on successful fetch', async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => validSeedData,
    })
    const result = await fetchSeedSubscriptions()
    expect(result).toHaveLength(1)
    expect(result[0].name).toBe('Netflix')
    expect(result[0]).toHaveProperty('nextRenewalDate')
    expect(result[0]).not.toHaveProperty('renewalOffsetDays')
  })

  it('throws on non-OK HTTP response', async () => {
    mockFetch.mockResolvedValue({
      ok: false,
      status: 404,
      statusText: 'Not Found',
    })
    await expect(fetchSeedSubscriptions()).rejects.toThrow('404')
  })

  it('throws on network failure', async () => {
    mockFetch.mockRejectedValue(new Error('Network unavailable'))
    await expect(fetchSeedSubscriptions()).rejects.toThrow('Network unavailable')
  })

  it('throws on malformed JSON', async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => { throw new SyntaxError('Unexpected token') },
    })
    await expect(fetchSeedSubscriptions()).rejects.toThrow()
  })

  it('throws when response is not an array', async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => ({ data: [] }),
    })
    await expect(fetchSeedSubscriptions()).rejects.toThrow('array')
  })

  it('skips invalid records and returns valid ones', async () => {
    const mixed = [
      ...validSeedData,
      { id: '', name: 'Bad', price: 'not-a-number', billingFrequency: 'monthly', status: 'active' },
    ]
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => mixed,
    })
    const result = await fetchSeedSubscriptions()
    expect(result).toHaveLength(1)
    expect(result[0].name).toBe('Netflix')
  })
})
