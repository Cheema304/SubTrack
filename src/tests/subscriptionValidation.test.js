/**
 * Tests for subscriptionValidation.js and subscriptionFilters.js
 * Manu (CIHE250963)
 */

import { describe, it, expect } from 'vitest'
import { validateSubscription } from '../features/subscriptions/subscriptionValidation'
import { applyFilters, applySortKey, prefSortToSortKey } from '../features/subscriptions/subscriptionFilters'

function offsetDate(days) {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

const VALID = {
  name: 'Netflix',
  category: 'Entertainment',
  price: '16.99',
  billingFrequency: 'monthly',
  nextRenewalDate: offsetDate(10),
  status: 'active',
  website: '',
  notes: '',
}

// ── validateSubscription ──────────────────────────────────────────

describe('validateSubscription', () => {
  it('passes for a fully valid submission', () => {
    expect(validateSubscription(VALID).isValid).toBe(true)
  })

  describe('name', () => {
    it('rejects missing name', () => {
      expect(validateSubscription({ ...VALID, name: '' }).errors.name).toBeTruthy()
    })
    it('rejects whitespace-only name', () => {
      expect(validateSubscription({ ...VALID, name: '   ' }).errors.name).toBeTruthy()
    })
    it('rejects name exceeding 100 characters', () => {
      expect(validateSubscription({ ...VALID, name: 'a'.repeat(101) }).errors.name).toBeTruthy()
    })
    it('accepts name at exactly 100 characters', () => {
      expect(validateSubscription({ ...VALID, name: 'a'.repeat(100) }).isValid).toBe(true)
    })
  })

  describe('price', () => {
    it('rejects missing price', () => {
      expect(validateSubscription({ ...VALID, price: '' }).errors.price).toBeTruthy()
    })
    it('rejects zero', () => {
      expect(validateSubscription({ ...VALID, price: '0' }).errors.price).toBeTruthy()
    })
    it('rejects negative', () => {
      expect(validateSubscription({ ...VALID, price: '-5' }).errors.price).toBeTruthy()
    })
    it('rejects NaN string', () => {
      expect(validateSubscription({ ...VALID, price: 'abc' }).errors.price).toBeTruthy()
    })
    it('accepts valid decimal', () => {
      expect(validateSubscription({ ...VALID, price: '11.99' }).isValid).toBe(true)
    })
    it('accepts numeric type', () => {
      expect(validateSubscription({ ...VALID, price: 16.99 }).isValid).toBe(true)
    })
  })

  describe('category', () => {
    it('rejects invalid category', () => {
      expect(validateSubscription({ ...VALID, category: 'Gaming' }).errors.category).toBeTruthy()
    })
    it('rejects empty category', () => {
      expect(validateSubscription({ ...VALID, category: '' }).errors.category).toBeTruthy()
    })
  })

  describe('billingFrequency', () => {
    it('rejects invalid frequency', () => {
      expect(validateSubscription({ ...VALID, billingFrequency: 'daily' }).errors.billingFrequency).toBeTruthy()
    })
    it('accepts all valid frequencies', () => {
      for (const f of ['weekly', 'monthly', 'quarterly', 'yearly']) {
        expect(validateSubscription({ ...VALID, billingFrequency: f }).isValid).toBe(true)
      }
    })
  })

  describe('nextRenewalDate', () => {
    it('rejects missing date', () => {
      expect(validateSubscription({ ...VALID, nextRenewalDate: '' }).errors.nextRenewalDate).toBeTruthy()
    })
    it('rejects invalid date string', () => {
      expect(validateSubscription({ ...VALID, nextRenewalDate: 'not-a-date' }).errors.nextRenewalDate).toBeTruthy()
    })
    it('rejects impossible date like Feb 30', () => {
      expect(validateSubscription({ ...VALID, nextRenewalDate: '2026-02-30' }).errors.nextRenewalDate).toBeTruthy()
    })
    it('rejects past date for new active subscription', () => {
      const { errors } = validateSubscription(
        { ...VALID, nextRenewalDate: offsetDate(-5), status: 'active' },
        { isEditing: false }
      )
      expect(errors.nextRenewalDate).toBeTruthy()
    })
    it('allows past date when editing (overdue subscriptions)', () => {
      expect(
        validateSubscription({ ...VALID, nextRenewalDate: offsetDate(-5), status: 'active' }, { isEditing: true }).isValid
      ).toBe(true)
    })
    it('allows future date for new subscription', () => {
      expect(validateSubscription({ ...VALID, nextRenewalDate: offsetDate(5) }).isValid).toBe(true)
    })
  })

  describe('status', () => {
    it('rejects invalid status', () => {
      expect(validateSubscription({ ...VALID, status: 'unknown' }).errors.status).toBeTruthy()
    })
    it('accepts all valid statuses', () => {
      for (const s of ['active', 'paused', 'cancelled']) {
        expect(validateSubscription({ ...VALID, status: s }).isValid).toBe(true)
      }
    })
  })

  describe('website', () => {
    it('rejects invalid URL', () => {
      expect(validateSubscription({ ...VALID, website: 'not-a-url' }).errors.website).toBeTruthy()
    })
    it('rejects unsafe protocol', () => {
      expect(validateSubscription({ ...VALID, website: 'javascript:alert(1)' }).errors.website).toBeTruthy()
    })
    it('rejects ftp protocol', () => {
      expect(validateSubscription({ ...VALID, website: 'ftp://files.example.com' }).errors.website).toBeTruthy()
    })
    it('accepts valid HTTPS URL', () => {
      expect(validateSubscription({ ...VALID, website: 'https://example.com' }).isValid).toBe(true)
    })
    it('accepts valid HTTP URL', () => {
      expect(validateSubscription({ ...VALID, website: 'http://example.com' }).isValid).toBe(true)
    })
    it('accepts empty website (optional)', () => {
      expect(validateSubscription({ ...VALID, website: '' }).isValid).toBe(true)
    })
  })

  describe('notes', () => {
    it('rejects notes exceeding 500 characters', () => {
      expect(validateSubscription({ ...VALID, notes: 'x'.repeat(501) }).errors.notes).toBeTruthy()
    })
    it('accepts notes at exactly 500 characters', () => {
      expect(validateSubscription({ ...VALID, notes: 'x'.repeat(500) }).isValid).toBe(true)
    })
    it('accepts empty notes', () => {
      expect(validateSubscription({ ...VALID, notes: '' }).isValid).toBe(true)
    })
  })
})

// ── applyFilters ──────────────────────────────────────────────────

function makeSub(overrides = {}) {
  return {
    id: 'sub-1', name: 'Netflix', category: 'Entertainment',
    price: 16.99, billingFrequency: 'monthly',
    nextRenewalDate: offsetDate(5), status: 'active',
    createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
    ...overrides,
  }
}

const SUBS = [
  makeSub({ id: '1', name: 'Netflix', category: 'Entertainment', status: 'active', billingFrequency: 'monthly' }),
  makeSub({ id: '2', name: 'Spotify', category: 'Entertainment', status: 'active', billingFrequency: 'monthly' }),
  makeSub({ id: '3', name: 'GitHub', category: 'Productivity', status: 'paused', billingFrequency: 'monthly' }),
  makeSub({ id: '4', name: 'Adobe CC', category: 'Productivity', status: 'cancelled', billingFrequency: 'monthly' }),
  makeSub({ id: '5', name: 'Coursera', category: 'Education', status: 'active', billingFrequency: 'yearly' }),
]

describe('applyFilters', () => {
  it('returns all subscriptions with empty filters', () => {
    expect(applyFilters(SUBS, {})).toHaveLength(5)
  })
  it('filters by search query (case-insensitive)', () => {
    const r = applyFilters(SUBS, { search: 'nET' })
    expect(r).toHaveLength(1)
    expect(r[0].name).toBe('Netflix')
  })
  it('trims whitespace from search', () => {
    expect(applyFilters(SUBS, { search: '  spotify  ' })[0].name).toBe('Spotify')
  })
  it('filters by category', () => {
    expect(applyFilters(SUBS, { category: 'Productivity' })).toHaveLength(2)
  })
  it('filters by status — active only', () => {
    const r = applyFilters(SUBS, { status: 'active' })
    expect(r).toHaveLength(3)
    expect(r.every((s) => s.status === 'active')).toBe(true)
  })
  it('filters by status — paused only', () => {
    expect(applyFilters(SUBS, { status: 'paused' })[0].name).toBe('GitHub')
  })
  it('filters by billing frequency', () => {
    expect(applyFilters(SUBS, { frequency: 'yearly' })[0].name).toBe('Coursera')
  })
  it('combines category and status filters', () => {
    const r = applyFilters(SUBS, { category: 'Productivity', status: 'paused' })
    expect(r).toHaveLength(1)
  })
  it('returns empty when no matches', () => {
    expect(applyFilters(SUBS, { search: 'zzzzz' })).toHaveLength(0)
  })
})

// ── applySortKey ──────────────────────────────────────────────────

describe('applySortKey', () => {
  const sortable = [
    makeSub({ id: 'a', name: 'Zoo', price: 5, billingFrequency: 'monthly', nextRenewalDate: offsetDate(10), createdAt: '2026-01-03T00:00:00.000Z' }),
    makeSub({ id: 'b', name: 'Apple', price: 50, billingFrequency: 'monthly', nextRenewalDate: offsetDate(2), createdAt: '2026-01-01T00:00:00.000Z' }),
    makeSub({ id: 'c', name: 'Mango', price: 20, billingFrequency: 'monthly', nextRenewalDate: offsetDate(7), createdAt: '2026-01-02T00:00:00.000Z' }),
  ]

  it('sorts name-asc', () => {
    const r = applySortKey(sortable, 'name-asc')
    expect(r[0].name).toBe('Apple')
    expect(r[2].name).toBe('Zoo')
  })
  it('sorts name-desc', () => {
    const r = applySortKey(sortable, 'name-desc')
    expect(r[0].name).toBe('Zoo')
  })
  it('sorts monthly-desc', () => {
    expect(applySortKey(sortable, 'monthly-desc')[0].price).toBe(50)
  })
  it('sorts monthly-asc', () => {
    expect(applySortKey(sortable, 'monthly-asc')[0].price).toBe(5)
  })
  it('sorts renewal-asc (soonest first)', () => {
    expect(applySortKey(sortable, 'renewal-asc')[0].id).toBe('b')
  })
  it('sorts renewal-desc (latest first)', () => {
    expect(applySortKey(sortable, 'renewal-desc')[0].id).toBe('a')
  })
  it('sorts recent (most recently added first)', () => {
    expect(applySortKey(sortable, 'recent')[0].id).toBe('a')
  })
  it('does not mutate the source array', () => {
    const original = [...sortable]
    applySortKey(sortable, 'name-asc')
    expect(sortable).toEqual(original)
  })
})

// ── prefSortToSortKey ─────────────────────────────────────────────

describe('prefSortToSortKey', () => {
  it('maps renewal-asc', () => { expect(prefSortToSortKey('renewal-asc')).toBe('renewal-asc') })
  it('maps amount-desc to monthly-desc', () => { expect(prefSortToSortKey('amount-desc')).toBe('monthly-desc') })
  it('maps name-asc', () => { expect(prefSortToSortKey('name-asc')).toBe('name-asc') })
  it('falls back to renewal-asc', () => { expect(prefSortToSortKey('unknown')).toBe('renewal-asc') })
})
