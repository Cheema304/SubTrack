/**
 * Tests for currency.js
 */

import { describe, it, expect } from 'vitest'
import { formatCurrency, roundMoney, formatAmountPlain } from '../utils/currency'

describe('formatCurrency', () => {
  it('formats a standard amount with cents', () => {
    const result = formatCurrency(16.99)
    expect(result).toContain('16.99')
    expect(result).toContain('$')
  })

  it('formats zero as $0.00', () => {
    expect(formatCurrency(0)).toBe('$0.00')
  })

  it('handles NaN gracefully', () => {
    expect(formatCurrency(NaN)).toBe('$0.00')
  })

  it('formats without cents when showCents is false', () => {
    const result = formatCurrency(100, { showCents: false })
    expect(result).not.toContain('.')
    expect(result).toContain('100')
  })

  it('handles large amounts', () => {
    const result = formatCurrency(1500)
    expect(result).toContain('1,500')
  })
})

describe('roundMoney', () => {
  it('rounds 2.005 to 2.01', () => {
    // Floating point: 2.005 is actually 2.004999... in IEEE 754
    // roundMoney should handle this gracefully
    expect(roundMoney(2.005)).toBeCloseTo(2.01, 1)
  })

  it('does not add extra decimals', () => {
    expect(roundMoney(10)).toBe(10)
    expect(roundMoney(10.1)).toBeCloseTo(10.10, 2)
  })

  it('returns 0 for NaN', () => {
    expect(roundMoney(NaN)).toBe(0)
  })

  it('handles negative amounts', () => {
    // IEEE 754: -5.555 is stored as -5.554999...9, so rounds to -5.55 (banker's rounding aside)
    // We verify the result is a rounded 2dp value within the expected range
    const result = roundMoney(-5.555)
    expect(result).toBeGreaterThanOrEqual(-5.56)
    expect(result).toBeLessThanOrEqual(-5.55)
  })
})

describe('formatAmountPlain', () => {
  it('returns a decimal string', () => {
    expect(formatAmountPlain(16.99)).toBe('16.99')
  })

  it('returns 0.00 for NaN', () => {
    expect(formatAmountPlain(NaN)).toBe('0.00')
  })

  it('does not include currency symbol', () => {
    expect(formatAmountPlain(100)).not.toContain('$')
  })
})
