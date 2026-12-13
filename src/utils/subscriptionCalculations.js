/**
 * subscriptionCalculations.js — Pure recurring expenditure calculation functions.
 *
 * All functions are pure (no side effects, no external state).
 * They operate on plain subscription record objects.
 *
 * Expenditure conversion rules:
 *   Weekly   × 52  = Annual
 *   Monthly  × 12  = Annual
 *   Quarterly × 4  = Annual
 *   Yearly   × 1   = Annual
 *   Monthly equivalent = Annual ÷ 12
 *
 * Note: Weekly is NOT treated as 4× monthly — that understates annual cost.
 *
 * Only subscriptions with status === 'active' contribute to active totals.
 * Paused and cancelled subscriptions are excluded.
 *
 * All returned monetary values are rounded to 2 decimal places.
 */

import { roundMoney } from './currency'
import { daysUntilRenewal, parseLocalDate, localToday, calendarDaysDiff } from './dates'
import { DEFAULT_REMINDER_WINDOW_DAYS } from '../constants/subscription'

// ── Annual amount calculation ─────────────────────────────────────

/**
 * Calculate the annual cost of a single subscription based on its billing frequency.
 *
 * @param {object} subscription
 * @returns {number} Annual cost in AUD, rounded to 2dp
 */
export function annualCost(subscription) {
  const { price, billingFrequency } = subscription
  if (typeof price !== 'number' || isNaN(price)) return 0

  switch (billingFrequency) {
    case 'weekly':
      return roundMoney(price * 52)
    case 'monthly':
      return roundMoney(price * 12)
    case 'quarterly':
      return roundMoney(price * 4)
    case 'yearly':
      return roundMoney(price)
    default:
      return 0
  }
}

/**
 * Calculate the monthly equivalent cost of a single subscription.
 *
 * @param {object} subscription
 * @returns {number} Monthly equivalent in AUD, rounded to 2dp
 */
export function monthlyEquivalentCost(subscription) {
  return roundMoney(annualCost(subscription) / 12)
}

// ── Active subscription filtering ────────────────────────────────

/**
 * Filter to only active subscriptions.
 *
 * @param {Array} subscriptions
 * @returns {Array}
 */
export function activeSubscriptions(subscriptions) {
  if (!Array.isArray(subscriptions)) return []
  return subscriptions.filter((s) => s.status === 'active')
}

// ── Aggregate expenditure ─────────────────────────────────────────

/**
 * Calculate total estimated annual expenditure across all active subscriptions.
 *
 * @param {Array} subscriptions
 * @returns {number}
 */
export function totalAnnualSpend(subscriptions) {
  return roundMoney(
    activeSubscriptions(subscriptions).reduce((sum, s) => sum + annualCost(s), 0)
  )
}

/**
 * Calculate total estimated monthly expenditure across all active subscriptions.
 *
 * @param {Array} subscriptions
 * @returns {number}
 */
export function totalMonthlySpend(subscriptions) {
  return roundMoney(totalAnnualSpend(subscriptions) / 12)
}

/**
 * Count active subscriptions.
 *
 * @param {Array} subscriptions
 * @returns {number}
 */
export function activeCount(subscriptions) {
  return activeSubscriptions(subscriptions).length
}

// ── Category aggregation ──────────────────────────────────────────

/**
 * Aggregate estimated monthly spend by category across active subscriptions.
 *
 * @param {Array} subscriptions
 * @returns {Array<{ category: string, monthly: number, annual: number, count: number }>}
 *   Sorted descending by monthly spend.
 */
export function spendByCategory(subscriptions) {
  const active = activeSubscriptions(subscriptions)
  const map = {}

  for (const sub of active) {
    const cat = sub.category || 'Other'
    if (!map[cat]) {
      map[cat] = { category: cat, monthly: 0, annual: 0, count: 0 }
    }
    map[cat].monthly = roundMoney(map[cat].monthly + monthlyEquivalentCost(sub))
    map[cat].annual = roundMoney(map[cat].annual + annualCost(sub))
    map[cat].count += 1
  }

  return Object.values(map).sort((a, b) => b.monthly - a.monthly)
}

/**
 * Calculate each category's percentage of total active monthly spend.
 * Adds a `percentage` field (0–100, rounded to 1dp) to each category entry.
 *
 * @param {Array} subscriptions
 * @returns {Array<{ category: string, monthly: number, annual: number, count: number, percentage: number }>}
 */
export function spendByCategoryWithPercentages(subscriptions) {
  const categories = spendByCategory(subscriptions)
  const total = categories.reduce((sum, c) => sum + c.monthly, 0)

  if (total === 0) {
    return categories.map((c) => ({ ...c, percentage: 0 }))
  }

  return categories.map((c) => ({
    ...c,
    percentage: Math.round((c.monthly / total) * 1000) / 10,
  }))
}

// ── Average spend ─────────────────────────────────────────────────

/**
 * Calculate average monthly equivalent cost per active subscription.
 * Returns 0 when there are no active subscriptions (avoids divide-by-zero).
 *
 * @param {Array} subscriptions
 * @returns {number}
 */
export function averageMonthlySpendPerSubscription(subscriptions) {
  const count = activeCount(subscriptions)
  if (count === 0) return 0
  return roundMoney(totalMonthlySpend(subscriptions) / count)
}

/**
 * Find the highest monthly equivalent cost among active subscriptions.
 * Returns null when there are no active subscriptions.
 *
 * @param {Array} subscriptions
 * @returns {{ name: string, monthly: number }|null}
 */
export function highestMonthlySubscription(subscriptions) {
  const active = activeSubscriptions(subscriptions)
  if (active.length === 0) return null

  let highest = active[0]
  for (const sub of active) {
    if (monthlyEquivalentCost(sub) > monthlyEquivalentCost(highest)) {
      highest = sub
    }
  }

  return { name: highest.name, monthly: monthlyEquivalentCost(highest) }
}

// ── Upcoming and overdue renewals ─────────────────────────────────

/**
 * Select upcoming active subscription renewals within the reminder window.
 * Includes overdue and due-today records. Excludes paused and cancelled subscriptions.
 * Sorted by soonest renewal first (overdue first, then ascending).
 *
 * @param {Array} subscriptions
 * @param {number} [windowDays=7]
 * @returns {Array}
 */
export function upcomingRenewals(subscriptions, windowDays = DEFAULT_REMINDER_WINDOW_DAYS) {
  const active = activeSubscriptions(subscriptions)
  return active
    .filter((s) => {
      const days = daysUntilRenewal(s.nextRenewalDate)
      return days !== null && days <= windowDays
    })
    .sort((a, b) => {
      const dA = daysUntilRenewal(a.nextRenewalDate) ?? Infinity
      const dB = daysUntilRenewal(b.nextRenewalDate) ?? Infinity
      return dA - dB
    })
}

/**
 * Count upcoming active renewals within the reminder window.
 *
 * @param {Array} subscriptions
 * @param {number} [windowDays=7]
 * @returns {number}
 */
export function upcomingRenewalCount(subscriptions, windowDays = DEFAULT_REMINDER_WINDOW_DAYS) {
  return upcomingRenewals(subscriptions, windowDays).length
}

// ── Recently added ────────────────────────────────────────────────

/**
 * Return the N most recently created subscriptions, sorted by createdAt descending.
 *
 * @param {Array} subscriptions
 * @param {number} [limit=5]
 * @returns {Array}
 */
export function recentlyAdded(subscriptions, limit = 5) {
  if (!Array.isArray(subscriptions)) return []
  return [...subscriptions]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, limit)
}

// ── Ranked subscriptions ──────────────────────────────────────────

/**
 * Return active subscriptions ranked by monthly equivalent cost, descending.
 * Adds computed `monthlyCost` and `annualCost` fields to each record.
 *
 * @param {Array} subscriptions
 * @returns {Array}
 */
export function rankedByMonthlyCost(subscriptions) {
  return activeSubscriptions(subscriptions)
    .map((s) => ({
      ...s,
      monthlyCost: monthlyEquivalentCost(s),
      annualCostCalc: annualCost(s),
    }))
    .sort((a, b) => b.monthlyCost - a.monthlyCost)
}
