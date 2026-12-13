/**
 * Tests for dates.js
 * Covers: parseLocalDate, daysUntilRenewal, getRenewalStatus,
 *         formatDate, formatRelativeRenewal, todayDateString.
 */

import { describe, it, expect } from 'vitest'
import {
  parseLocalDate,
  localToday,
  daysUntilRenewal,
  getRenewalStatus,
  formatDate,
  formatRelativeRenewal,
  todayDateString,
} from '../utils/dates'

function offsetDateStr(days) {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

// ── parseLocalDate ────────────────────────────────────────────────

describe('parseLocalDate', () => {
  it('parses a valid YYYY-MM-DD string', () => {
    const d = parseLocalDate('2026-12-20')
    expect(d).toBeInstanceOf(Date)
    expect(d.getFullYear()).toBe(2026)
    expect(d.getMonth()).toBe(11) // 0-indexed
    expect(d.getDate()).toBe(20)
  })

  it('returns null for invalid format', () => {
    expect(parseLocalDate('20-12-2026')).toBeNull()
    expect(parseLocalDate('not-a-date')).toBeNull()
    expect(parseLocalDate('')).toBeNull()
    expect(parseLocalDate(null)).toBeNull()
  })

  it('returns null for impossible dates', () => {
    expect(parseLocalDate('2026-02-30')).toBeNull()
    expect(parseLocalDate('2026-13-01')).toBeNull()
  })

  it('parses as local time, not UTC', () => {
    // Critically: the parsed date should have the exact day specified
    const d = parseLocalDate('2026-01-01')
    expect(d.getDate()).toBe(1)
    expect(d.getMonth()).toBe(0)
    expect(d.getFullYear()).toBe(2026)
  })
})

// ── daysUntilRenewal ──────────────────────────────────────────────

describe('daysUntilRenewal', () => {
  it('returns 0 for today', () => {
    expect(daysUntilRenewal(todayDateString())).toBe(0)
  })

  it('returns positive for future dates', () => {
    expect(daysUntilRenewal(offsetDateStr(5))).toBe(5)
    expect(daysUntilRenewal(offsetDateStr(30))).toBe(30)
  })

  it('returns negative for past dates', () => {
    expect(daysUntilRenewal(offsetDateStr(-3))).toBe(-3)
    expect(daysUntilRenewal(offsetDateStr(-10))).toBe(-10)
  })

  it('returns null for invalid date string', () => {
    expect(daysUntilRenewal('not-a-date')).toBeNull()
    expect(daysUntilRenewal('')).toBeNull()
    expect(daysUntilRenewal(null)).toBeNull()
  })
})

// ── getRenewalStatus ──────────────────────────────────────────────

describe('getRenewalStatus', () => {
  it('returns "today" for today', () => {
    expect(getRenewalStatus(todayDateString())).toBe('today')
  })

  it('returns "overdue" for past dates', () => {
    expect(getRenewalStatus(offsetDateStr(-1))).toBe('overdue')
    expect(getRenewalStatus(offsetDateStr(-30))).toBe('overdue')
  })

  it('returns "upcoming" for dates within the window', () => {
    expect(getRenewalStatus(offsetDateStr(3), 7)).toBe('upcoming')
    expect(getRenewalStatus(offsetDateStr(7), 7)).toBe('upcoming')
  })

  it('returns "future" for dates beyond the window', () => {
    expect(getRenewalStatus(offsetDateStr(8), 7)).toBe('future')
    expect(getRenewalStatus(offsetDateStr(30), 7)).toBe('future')
  })

  it('returns "unknown" for invalid date', () => {
    expect(getRenewalStatus('invalid')).toBe('unknown')
  })

  it('respects custom reminder window', () => {
    expect(getRenewalStatus(offsetDateStr(14), 14)).toBe('upcoming')
    expect(getRenewalStatus(offsetDateStr(15), 14)).toBe('future')
  })
})

// ── formatDate ────────────────────────────────────────────────────

describe('formatDate', () => {
  it('formats a valid date', () => {
    const result = formatDate('2026-12-20')
    expect(result).toMatch(/20/)
    expect(result).toMatch(/Dec/)
    expect(result).toMatch(/2026/)
  })

  it('returns "Invalid date" for bad input', () => {
    expect(formatDate('not-a-date')).toBe('Invalid date')
    expect(formatDate('')).toBe('Invalid date')
  })
})

// ── formatRelativeRenewal ─────────────────────────────────────────

describe('formatRelativeRenewal', () => {
  it('returns "Due today" for today', () => {
    expect(formatRelativeRenewal(todayDateString())).toBe('Due today')
  })

  it('returns "Due tomorrow" for 1 day ahead', () => {
    expect(formatRelativeRenewal(offsetDateStr(1))).toBe('Due tomorrow')
  })

  it('returns "In N days" for 2–29 days ahead', () => {
    expect(formatRelativeRenewal(offsetDateStr(5))).toBe('In 5 days')
    expect(formatRelativeRenewal(offsetDateStr(2))).toBe('In 2 days')
  })

  it('returns overdue message for past dates', () => {
    expect(formatRelativeRenewal(offsetDateStr(-1))).toBe('1 day overdue')
    expect(formatRelativeRenewal(offsetDateStr(-5))).toBe('5 days overdue')
  })

  it('returns "In about a month" for 30–59 days', () => {
    expect(formatRelativeRenewal(offsetDateStr(30))).toBe('In about a month')
  })

  it('returns approximate months for 60+ days', () => {
    const result = formatRelativeRenewal(offsetDateStr(90))
    expect(result).toMatch(/months/)
  })
})

// ── todayDateString ───────────────────────────────────────────────

describe('todayDateString', () => {
  it('returns a valid YYYY-MM-DD string', () => {
    const result = todayDateString()
    expect(result).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })

  it('matches today parsed locally', () => {
    const result = todayDateString()
    const parsed = parseLocalDate(result)
    const today = localToday()
    expect(parsed.getFullYear()).toBe(today.getFullYear())
    expect(parsed.getMonth()).toBe(today.getMonth())
    expect(parsed.getDate()).toBe(today.getDate())
  })
})
