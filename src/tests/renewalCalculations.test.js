/**
 * Tests for renewalCalculations.js
 * Uses deterministic date strings — no dependency on the current date.
 */

import { describe, it, expect } from 'vitest'
import { calculateNextRenewalDate } from '../utils/renewalCalculations'

describe('calculateNextRenewalDate', () => {
  // ── Weekly ────────────────────────────────────────────────────────

  describe('weekly', () => {
    it('advances by 7 days', () => {
      expect(calculateNextRenewalDate('2026-12-13', 'weekly')).toBe('2026-12-20')
    })

    it('crosses a month boundary', () => {
      expect(calculateNextRenewalDate('2026-12-29', 'weekly')).toBe('2027-01-05')
    })

    it('crosses a year boundary', () => {
      expect(calculateNextRenewalDate('2026-12-28', 'weekly')).toBe('2027-01-04')
    })
  })

  // ── Monthly ───────────────────────────────────────────────────────

  describe('monthly', () => {
    it('advances by one calendar month', () => {
      expect(calculateNextRenewalDate('2026-12-20', 'monthly')).toBe('2027-01-20')
    })

    it('advances from January to February', () => {
      expect(calculateNextRenewalDate('2027-01-15', 'monthly')).toBe('2027-02-15')
    })

    it('clamps Jan 31 to Feb 28 in a non-leap year', () => {
      expect(calculateNextRenewalDate('2027-01-31', 'monthly')).toBe('2027-02-28')
    })

    it('clamps Jan 31 to Feb 29 in a leap year', () => {
      expect(calculateNextRenewalDate('2028-01-31', 'monthly')).toBe('2028-02-29')
    })

    it('clamps Mar 31 to Apr 30', () => {
      expect(calculateNextRenewalDate('2027-03-31', 'monthly')).toBe('2027-04-30')
    })

    it('advances from Dec to Jan of next year', () => {
      expect(calculateNextRenewalDate('2026-11-30', 'monthly')).toBe('2026-12-30')
    })

    it('crosses year boundary Dec → Jan', () => {
      expect(calculateNextRenewalDate('2026-12-15', 'monthly')).toBe('2027-01-15')
    })
  })

  // ── Quarterly ─────────────────────────────────────────────────────

  describe('quarterly', () => {
    it('advances by three months', () => {
      expect(calculateNextRenewalDate('2026-12-20', 'quarterly')).toBe('2027-03-20')
    })

    it('clamps Aug 31 to Nov 30 (3 months)', () => {
      expect(calculateNextRenewalDate('2027-08-31', 'quarterly')).toBe('2027-11-30')
    })

    it('clamps Jan 31 to Apr 30 (3 months)', () => {
      expect(calculateNextRenewalDate('2027-01-31', 'quarterly')).toBe('2027-04-30')
    })

    it('crosses year boundary', () => {
      expect(calculateNextRenewalDate('2026-11-15', 'quarterly')).toBe('2027-02-15')
    })
  })

  // ── Yearly ────────────────────────────────────────────────────────

  describe('yearly', () => {
    it('advances by one calendar year', () => {
      expect(calculateNextRenewalDate('2026-12-20', 'yearly')).toBe('2027-12-20')
    })

    it('advances Feb 28 by one year (non-leap target)', () => {
      expect(calculateNextRenewalDate('2027-02-28', 'yearly')).toBe('2028-02-28')
    })

    it('advances Feb 29 (leap year) to Feb 28 of non-leap year', () => {
      expect(calculateNextRenewalDate('2028-02-29', 'yearly')).toBe('2029-02-28')
    })

    it('advances Feb 28 to Feb 28 of non-leap year', () => {
      expect(calculateNextRenewalDate('2026-02-28', 'yearly')).toBe('2027-02-28')
    })

    it('handles year boundary Dec 31', () => {
      expect(calculateNextRenewalDate('2026-12-31', 'yearly')).toBe('2027-12-31')
    })
  })

  // ── Overdue dates ─────────────────────────────────────────────────

  describe('overdue dates', () => {
    it('advances a past date by one billing cycle (monthly)', () => {
      // Overdue: advance from past date by one month
      const result = calculateNextRenewalDate('2026-11-01', 'monthly')
      expect(result).toBe('2026-12-01')
    })

    it('advances a past date by one billing cycle (yearly)', () => {
      const result = calculateNextRenewalDate('2025-12-13', 'yearly')
      expect(result).toBe('2026-12-13')
    })
  })

  // ── Error handling ────────────────────────────────────────────────

  describe('error handling', () => {
    it('throws for an invalid date string', () => {
      expect(() => calculateNextRenewalDate('not-a-date', 'monthly')).toThrow()
    })

    it('throws for an empty string', () => {
      expect(() => calculateNextRenewalDate('', 'monthly')).toThrow()
    })

    it('throws for null', () => {
      expect(() => calculateNextRenewalDate(null, 'monthly')).toThrow()
    })

    it('throws for an unsupported billing frequency', () => {
      expect(() => calculateNextRenewalDate('2026-12-20', 'daily')).toThrow(
        /unsupported billing frequency/i
      )
    })

    it('throws for an invalid calendar date like Feb 30', () => {
      expect(() => calculateNextRenewalDate('2026-02-30', 'monthly')).toThrow()
    })
  })
})
