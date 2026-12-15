/**
 * subscriptionFilters.js — Pure filter, search and sort functions for subscription lists.
 */

import { monthlyEquivalentCost } from '../../utils/subscriptionCalculations'
import { daysUntilRenewal } from '../../utils/dates'

/**
 * Apply search, category, status and frequency filters to a subscription list.
 * All filters combine with AND logic.
 *
 * @param {Array}  subscriptions
 * @param {object} filters
 * @param {string} filters.search
 * @param {string} filters.category   — '' means all
 * @param {string} filters.status     — '' means all
 * @param {string} filters.frequency  — '' means all
 * @returns {Array}
 */
export function applyFilters(subscriptions, { search = '', category = '', status = '', frequency = '' }) {
  let list = subscriptions

  const q = search.trim().toLowerCase()
  if (q) {
    list = list.filter((s) => s.name.toLowerCase().includes(q))
  }

  if (category) {
    list = list.filter((s) => s.category === category)
  }

  if (status) {
    list = list.filter((s) => s.status === status)
  }

  if (frequency) {
    list = list.filter((s) => s.billingFrequency === frequency)
  }

  return list
}

/**
 * Sort a subscription list by the given sort key.
 * Does NOT mutate the input array.
 *
 * Sort keys:
 *   name-asc         — A–Z
 *   name-desc        — Z–A
 *   monthly-desc     — highest monthly equivalent first
 *   monthly-asc      — lowest monthly equivalent first
 *   renewal-asc      — earliest renewal first
 *   renewal-desc     — latest renewal first
 *   recent           — most recently created first
 *
 * @param {Array}  subscriptions
 * @param {string} sortKey
 * @returns {Array} new sorted array
 */
export function applySortKey(subscriptions, sortKey) {
  const list = [...subscriptions]
  switch (sortKey) {
    case 'name-asc':
      return list.sort((a, b) => a.name.localeCompare(b.name))
    case 'name-desc':
      return list.sort((a, b) => b.name.localeCompare(a.name))
    case 'monthly-desc':
      return list.sort((a, b) => monthlyEquivalentCost(b) - monthlyEquivalentCost(a))
    case 'monthly-asc':
      return list.sort((a, b) => monthlyEquivalentCost(a) - monthlyEquivalentCost(b))
    case 'renewal-asc': {
      return list.sort((a, b) => {
        const dA = daysUntilRenewal(a.nextRenewalDate) ?? Infinity
        const dB = daysUntilRenewal(b.nextRenewalDate) ?? Infinity
        return dA - dB
      })
    }
    case 'renewal-desc': {
      return list.sort((a, b) => {
        const dA = daysUntilRenewal(a.nextRenewalDate) ?? -Infinity
        const dB = daysUntilRenewal(b.nextRenewalDate) ?? -Infinity
        return dB - dA
      })
    }
    case 'recent':
      return list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    default:
      return list
  }
}

/**
 * Map a preferences.defaultSort value to our internal sort key.
 * Sonam stores 'renewal-asc' / 'renewal-desc' / 'name-asc' / 'amount-desc' / 'amount-asc'.
 */
export function prefSortToSortKey(prefSort) {
  switch (prefSort) {
    case 'renewal-asc': return 'renewal-asc'
    case 'renewal-desc': return 'renewal-desc'
    case 'name-asc': return 'name-asc'
    case 'amount-desc': return 'monthly-desc'
    case 'amount-asc': return 'monthly-asc'
    default: return 'renewal-asc'
  }
}
