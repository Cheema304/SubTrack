/**
 * Tests for subscriptionCalculations.js
 * Covers: annual cost, monthly equivalents, active filtering,
 *         aggregate totals, category aggregation, averages,
 *         upcoming renewals, recently added, ranked list.
 */

import { describe, it, expect } from 'vitest'
import {
  annualCost,
  monthlyEquivalentCost,
  activeSubscriptions,
  totalAnnualSpend,
  totalMonthlySpend,
  activeCount,
  spendByCategory,
  spendByCategoryWithPercentages,
  averageMonthlySpendPerSubscription,
  highestMonthlySubscription,
  upcomingRenewals,
  upcomingRenewalCount,
  recentlyAdded,
  rankedByMonthlyCost,
} from '../utils/subscriptionCalculations'
import { todayDateString } from '../utils/dates'

// ── Helpers ───────────────────────────────────────────────────────

function offsetDate(days) {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function makeSub(overrides = {}) {
  return {
    id: 'test-1',
    name: 'Test',
    category: 'Entertainment',
    price: 10,
    billingFrequency: 'monthly',
    nextRenewalDate: offsetDate(5),
    status: 'active',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ...overrides,
  }
}

// ── annualCost ────────────────────────────────────────────────────

describe('annualCost', () => {
  it('calculates weekly × 52', () => {
    expect(annualCost(makeSub({ price: 10, billingFrequency: 'weekly' }))).toBe(520)
  })

  it('calculates monthly × 12', () => {
    expect(annualCost(makeSub({ price: 16.99, billingFrequency: 'monthly' }))).toBe(203.88)
  })

  it('calculates quarterly × 4', () => {
    expect(annualCost(makeSub({ price: 29.99, billingFrequency: 'quarterly' }))).toBe(119.96)
  })

  it('calculates yearly × 1', () => {
    expect(annualCost(makeSub({ price: 149, billingFrequency: 'yearly' }))).toBe(149)
  })

  it('returns 0 for unknown billing frequency', () => {
    expect(annualCost(makeSub({ billingFrequency: 'daily' }))).toBe(0)
  })

  it('returns 0 when price is NaN', () => {
    expect(annualCost(makeSub({ price: NaN }))).toBe(0)
  })

  it('handles decimal amounts correctly', () => {
    // 16.99 × 12 = 203.88 (not 203.87999...)
    expect(annualCost(makeSub({ price: 16.99, billingFrequency: 'monthly' }))).toBe(203.88)
  })

  it('weekly is NOT treated as 4× monthly', () => {
    const weekly = annualCost(makeSub({ price: 10, billingFrequency: 'weekly' }))
    const monthly = annualCost(makeSub({ price: 10, billingFrequency: 'monthly' }))
    // Weekly annual = 10 × 52 = 520
    // Monthly annual = 10 × 12 = 120
    // They must differ: 520 ≠ 120
    expect(weekly).toBe(520)
    expect(monthly).toBe(120)
    expect(weekly).not.toBe(monthly)
  })
})

// ── monthlyEquivalentCost ─────────────────────────────────────────

describe('monthlyEquivalentCost', () => {
  it('monthly subscription equals its own price', () => {
    expect(monthlyEquivalentCost(makeSub({ price: 16.99, billingFrequency: 'monthly' }))).toBeCloseTo(16.99, 2)
  })

  it('yearly subscription is annual ÷ 12', () => {
    // 149 / 12 = 12.42
    expect(monthlyEquivalentCost(makeSub({ price: 149, billingFrequency: 'yearly' }))).toBe(12.42)
  })

  it('weekly subscription is (price × 52) ÷ 12', () => {
    // 10 × 52 / 12 = 43.33
    expect(monthlyEquivalentCost(makeSub({ price: 10, billingFrequency: 'weekly' }))).toBe(43.33)
  })

  it('quarterly subscription is (price × 4) ÷ 12', () => {
    // 30 × 4 / 12 = 10.00
    expect(monthlyEquivalentCost(makeSub({ price: 30, billingFrequency: 'quarterly' }))).toBe(10)
  })
})

// ── activeSubscriptions ───────────────────────────────────────────

describe('activeSubscriptions', () => {
  const subs = [
    makeSub({ id: '1', status: 'active' }),
    makeSub({ id: '2', status: 'paused' }),
    makeSub({ id: '3', status: 'cancelled' }),
    makeSub({ id: '4', status: 'active' }),
  ]

  it('returns only active records', () => {
    const result = activeSubscriptions(subs)
    expect(result).toHaveLength(2)
    expect(result.every((s) => s.status === 'active')).toBe(true)
  })

  it('excludes paused subscriptions', () => {
    expect(activeSubscriptions(subs).find((s) => s.status === 'paused')).toBeUndefined()
  })

  it('excludes cancelled subscriptions', () => {
    expect(activeSubscriptions(subs).find((s) => s.status === 'cancelled')).toBeUndefined()
  })

  it('handles empty array', () => {
    expect(activeSubscriptions([])).toEqual([])
  })

  it('handles non-array input', () => {
    expect(activeSubscriptions(null)).toEqual([])
  })
})

// ── totalAnnualSpend and totalMonthlySpend ────────────────────────

describe('totalAnnualSpend', () => {
  it('sums only active subscriptions', () => {
    const subs = [
      makeSub({ id: '1', price: 100, billingFrequency: 'yearly', status: 'active' }),
      makeSub({ id: '2', price: 50, billingFrequency: 'yearly', status: 'paused' }),
      makeSub({ id: '3', price: 25, billingFrequency: 'yearly', status: 'cancelled' }),
    ]
    expect(totalAnnualSpend(subs)).toBe(100)
  })

  it('returns 0 for empty array', () => {
    expect(totalAnnualSpend([])).toBe(0)
  })

  it('correctly rounds the total', () => {
    const subs = [
      makeSub({ id: '1', price: 16.99, billingFrequency: 'monthly', status: 'active' }),
      makeSub({ id: '2', price: 11.99, billingFrequency: 'monthly', status: 'active' }),
    ]
    // 203.88 + 143.88 = 347.76
    expect(totalAnnualSpend(subs)).toBe(347.76)
  })
})

describe('totalMonthlySpend', () => {
  it('is totalAnnualSpend ÷ 12', () => {
    const subs = [makeSub({ price: 120, billingFrequency: 'yearly', status: 'active' })]
    // Annual = 120, Monthly = 10
    expect(totalMonthlySpend(subs)).toBe(10)
  })

  it('excludes paused subscriptions from monthly total', () => {
    const subs = [
      makeSub({ id: '1', price: 120, billingFrequency: 'yearly', status: 'active' }),
      makeSub({ id: '2', price: 60, billingFrequency: 'yearly', status: 'paused' }),
    ]
    expect(totalMonthlySpend(subs)).toBe(10)
  })
})

// ── activeCount ───────────────────────────────────────────────────

describe('activeCount', () => {
  it('counts only active subscriptions', () => {
    const subs = [
      makeSub({ id: '1', status: 'active' }),
      makeSub({ id: '2', status: 'active' }),
      makeSub({ id: '3', status: 'paused' }),
    ]
    expect(activeCount(subs)).toBe(2)
  })

  it('returns 0 for empty array', () => {
    expect(activeCount([])).toBe(0)
  })
})

// ── spendByCategory ───────────────────────────────────────────────

describe('spendByCategory', () => {
  const subs = [
    makeSub({ id: '1', category: 'Entertainment', price: 10, billingFrequency: 'monthly', status: 'active' }),
    makeSub({ id: '2', category: 'Entertainment', price: 5, billingFrequency: 'monthly', status: 'active' }),
    makeSub({ id: '3', category: 'Productivity', price: 20, billingFrequency: 'monthly', status: 'active' }),
    makeSub({ id: '4', category: 'Utilities', price: 50, billingFrequency: 'monthly', status: 'paused' }),
  ]

  it('groups active subscriptions by category', () => {
    const result = spendByCategory(subs)
    const cats = result.map((r) => r.category)
    expect(cats).toContain('Entertainment')
    expect(cats).toContain('Productivity')
    expect(cats).not.toContain('Utilities') // paused — excluded
  })

  it('sums monthly spend within each category', () => {
    const result = spendByCategory(subs)
    const ent = result.find((r) => r.category === 'Entertainment')
    expect(ent.monthly).toBe(15)
  })

  it('sorts by monthly spend descending', () => {
    const result = spendByCategory(subs)
    for (let i = 0; i < result.length - 1; i++) {
      expect(result[i].monthly).toBeGreaterThanOrEqual(result[i + 1].monthly)
    }
  })

  it('returns empty array when no active subscriptions', () => {
    expect(spendByCategory([])).toEqual([])
  })
})

// ── spendByCategoryWithPercentages ────────────────────────────────

describe('spendByCategoryWithPercentages', () => {
  it('adds percentage field to each category', () => {
    const subs = [
      makeSub({ id: '1', category: 'A', price: 50, billingFrequency: 'monthly', status: 'active' }),
      makeSub({ id: '2', category: 'B', price: 50, billingFrequency: 'monthly', status: 'active' }),
    ]
    const result = spendByCategoryWithPercentages(subs)
    expect(result[0].percentage).toBe(50)
    expect(result[1].percentage).toBe(50)
  })

  it('percentages sum to 100 when rounded to 1dp', () => {
    const subs = [
      makeSub({ id: '1', category: 'A', price: 10, billingFrequency: 'monthly', status: 'active' }),
      makeSub({ id: '2', category: 'B', price: 20, billingFrequency: 'monthly', status: 'active' }),
      makeSub({ id: '3', category: 'C', price: 30, billingFrequency: 'monthly', status: 'active' }),
    ]
    const result = spendByCategoryWithPercentages(subs)
    const total = result.reduce((sum, r) => sum + r.percentage, 0)
    expect(total).toBeCloseTo(100, 0)
  })

  it('returns 0 percentage when no active subscriptions', () => {
    expect(spendByCategoryWithPercentages([])).toEqual([])
  })
})

// ── averageMonthlySpendPerSubscription ────────────────────────────

describe('averageMonthlySpendPerSubscription', () => {
  it('returns 0 when no active subscriptions', () => {
    expect(averageMonthlySpendPerSubscription([])).toBe(0)
  })

  it('calculates average correctly', () => {
    const subs = [
      makeSub({ id: '1', price: 120, billingFrequency: 'yearly', status: 'active' }), // 10/mo
      makeSub({ id: '2', price: 20, billingFrequency: 'monthly', status: 'active' }),  // 20/mo
    ]
    // avg = (10 + 20) / 2 = 15
    expect(averageMonthlySpendPerSubscription(subs)).toBe(15)
  })

  it('excludes paused subscriptions from average', () => {
    const subs = [
      makeSub({ id: '1', price: 10, billingFrequency: 'monthly', status: 'active' }),
      makeSub({ id: '2', price: 100, billingFrequency: 'monthly', status: 'paused' }),
    ]
    expect(averageMonthlySpendPerSubscription(subs)).toBe(10)
  })
})

// ── highestMonthlySubscription ────────────────────────────────────

describe('highestMonthlySubscription', () => {
  it('returns null for empty array', () => {
    expect(highestMonthlySubscription([])).toBeNull()
  })

  it('identifies the highest monthly equivalent', () => {
    const subs = [
      makeSub({ id: '1', name: 'Cheap', price: 10, billingFrequency: 'monthly', status: 'active' }),
      makeSub({ id: '2', name: 'Expensive', price: 100, billingFrequency: 'monthly', status: 'active' }),
    ]
    const result = highestMonthlySubscription(subs)
    expect(result.name).toBe('Expensive')
    expect(result.monthly).toBe(100)
  })

  it('handles yearly billing correctly when comparing', () => {
    const subs = [
      makeSub({ id: '1', name: 'Monthly20', price: 20, billingFrequency: 'monthly', status: 'active' }),
      makeSub({ id: '2', name: 'Yearly120', price: 120, billingFrequency: 'yearly', status: 'active' }), // 10/mo
    ]
    const result = highestMonthlySubscription(subs)
    expect(result.name).toBe('Monthly20')
  })
})

// ── upcomingRenewals ──────────────────────────────────────────────

describe('upcomingRenewals', () => {
  it('includes subscriptions due today', () => {
    const subs = [makeSub({ nextRenewalDate: todayDateString(), status: 'active' })]
    expect(upcomingRenewals(subs, 7)).toHaveLength(1)
  })

  it('includes overdue active subscriptions', () => {
    const subs = [makeSub({ nextRenewalDate: offsetDate(-3), status: 'active' })]
    expect(upcomingRenewals(subs, 7)).toHaveLength(1)
  })

  it('includes renewals within the window', () => {
    const subs = [makeSub({ nextRenewalDate: offsetDate(5), status: 'active' })]
    expect(upcomingRenewals(subs, 7)).toHaveLength(1)
  })

  it('excludes renewals outside the window', () => {
    const subs = [makeSub({ nextRenewalDate: offsetDate(30), status: 'active' })]
    expect(upcomingRenewals(subs, 7)).toHaveLength(0)
  })

  it('excludes paused subscriptions', () => {
    const subs = [makeSub({ nextRenewalDate: offsetDate(2), status: 'paused' })]
    expect(upcomingRenewals(subs, 7)).toHaveLength(0)
  })

  it('excludes cancelled subscriptions', () => {
    const subs = [makeSub({ nextRenewalDate: offsetDate(2), status: 'cancelled' })]
    expect(upcomingRenewals(subs, 7)).toHaveLength(0)
  })

  it('sorts overdue before upcoming', () => {
    const subs = [
      makeSub({ id: 'a', nextRenewalDate: offsetDate(3), status: 'active' }),
      makeSub({ id: 'b', nextRenewalDate: offsetDate(-2), status: 'active' }),
    ]
    const result = upcomingRenewals(subs, 7)
    expect(result[0].id).toBe('b') // overdue comes first
  })

  it('returns empty array for empty input', () => {
    expect(upcomingRenewals([], 7)).toEqual([])
  })
})

describe('upcomingRenewalCount', () => {
  it('counts correctly', () => {
    const subs = [
      makeSub({ id: '1', nextRenewalDate: offsetDate(1), status: 'active' }),
      makeSub({ id: '2', nextRenewalDate: offsetDate(3), status: 'active' }),
      makeSub({ id: '3', nextRenewalDate: offsetDate(10), status: 'active' }),
    ]
    expect(upcomingRenewalCount(subs, 7)).toBe(2)
  })
})

// ── recentlyAdded ─────────────────────────────────────────────────

describe('recentlyAdded', () => {
  it('returns most recent first', () => {
    const subs = [
      makeSub({ id: '1', createdAt: '2026-01-01T00:00:00.000Z' }),
      makeSub({ id: '2', createdAt: '2026-06-01T00:00:00.000Z' }),
      makeSub({ id: '3', createdAt: '2026-12-01T00:00:00.000Z' }),
    ]
    const result = recentlyAdded(subs, 3)
    expect(result[0].id).toBe('3')
  })

  it('limits results to the given count', () => {
    const subs = Array.from({ length: 10 }, (_, i) =>
      makeSub({ id: String(i), createdAt: new Date(2026, 0, i + 1).toISOString() })
    )
    expect(recentlyAdded(subs, 5)).toHaveLength(5)
  })

  it('handles empty array', () => {
    expect(recentlyAdded([], 5)).toEqual([])
  })
})

// ── rankedByMonthlyCost ───────────────────────────────────────────

describe('rankedByMonthlyCost', () => {
  it('ranks active subscriptions descending by monthly equivalent', () => {
    const subs = [
      makeSub({ id: '1', price: 5, billingFrequency: 'monthly', status: 'active' }),
      makeSub({ id: '2', price: 50, billingFrequency: 'monthly', status: 'active' }),
      makeSub({ id: '3', price: 20, billingFrequency: 'monthly', status: 'active' }),
    ]
    const result = rankedByMonthlyCost(subs)
    expect(result[0].id).toBe('2')
    expect(result[1].id).toBe('3')
    expect(result[2].id).toBe('1')
  })

  it('excludes paused and cancelled records', () => {
    const subs = [
      makeSub({ id: '1', price: 10, status: 'active' }),
      makeSub({ id: '2', price: 100, status: 'paused' }),
      makeSub({ id: '3', price: 50, status: 'cancelled' }),
    ]
    expect(rankedByMonthlyCost(subs)).toHaveLength(1)
  })

  it('adds monthlyCost and annualCostCalc fields', () => {
    const subs = [makeSub({ price: 120, billingFrequency: 'yearly', status: 'active' })]
    const result = rankedByMonthlyCost(subs)
    expect(result[0].monthlyCost).toBe(10)
    expect(result[0].annualCostCalc).toBe(120)
  })
})
