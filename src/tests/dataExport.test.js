/**
 * Tests for dataExport.js
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { buildExportPayload, downloadJSON } from '../utils/dataExport'

const SAMPLE_SUBS = [
  {
    id: 'sub-1',
    name: 'Netflix',
    category: 'Entertainment',
    price: 16.99,
    billingFrequency: 'monthly',
    nextRenewalDate: '2026-12-20',
    status: 'active',
  },
]

const SAMPLE_PREFS = {
  currency: 'AUD',
  defaultSort: 'renewal-asc',
  reminderWindowDays: 7,
}

// ── buildExportPayload ────────────────────────────────────────────

describe('buildExportPayload', () => {
  it('includes required top-level fields', () => {
    const payload = buildExportPayload(SAMPLE_SUBS, SAMPLE_PREFS)
    expect(payload.schemaVersion).toBe(1)
    expect(payload.application).toBe('SubTrack')
    expect(payload.currency).toBe('AUD')
    expect(typeof payload.exportedAt).toBe('string')
  })

  it('includes subscription records', () => {
    const payload = buildExportPayload(SAMPLE_SUBS, SAMPLE_PREFS)
    expect(payload.subscriptions).toHaveLength(1)
    expect(payload.subscriptions[0].name).toBe('Netflix')
  })

  it('includes preferences', () => {
    const payload = buildExportPayload(SAMPLE_SUBS, SAMPLE_PREFS)
    expect(payload.preferences).toEqual(SAMPLE_PREFS)
  })

  it('handles empty subscriptions array', () => {
    const payload = buildExportPayload([], SAMPLE_PREFS)
    expect(payload.subscriptions).toEqual([])
  })

  it('handles null subscriptions gracefully', () => {
    const payload = buildExportPayload(null, SAMPLE_PREFS)
    expect(payload.subscriptions).toEqual([])
  })

  it('handles null preferences gracefully', () => {
    const payload = buildExportPayload(SAMPLE_SUBS, null)
    expect(payload.preferences).toEqual({})
  })

  it('produces valid JSON', () => {
    const payload = buildExportPayload(SAMPLE_SUBS, SAMPLE_PREFS)
    expect(() => JSON.parse(JSON.stringify(payload))).not.toThrow()
  })

  it('does not mutate the source subscriptions array', () => {
    const original = [...SAMPLE_SUBS]
    buildExportPayload(SAMPLE_SUBS, SAMPLE_PREFS)
    expect(SAMPLE_SUBS).toEqual(original)
  })

  it('exportedAt is a valid ISO timestamp', () => {
    const payload = buildExportPayload(SAMPLE_SUBS, SAMPLE_PREFS)
    expect(() => new Date(payload.exportedAt)).not.toThrow()
    expect(new Date(payload.exportedAt).toISOString()).toBe(payload.exportedAt)
  })
})

// ── downloadJSON ──────────────────────────────────────────────────

describe('downloadJSON', () => {
  let createdUrl
  let appendedElement
  let clickCalled

  beforeEach(() => {
    createdUrl = null
    appendedElement = null
    clickCalled = false

    vi.stubGlobal('URL', {
      createObjectURL: vi.fn((blob) => {
        createdUrl = blob
        return 'blob:mock-url'
      }),
      revokeObjectURL: vi.fn(),
    })

    vi.spyOn(document.body, 'appendChild').mockImplementation((el) => {
      appendedElement = el
      return el
    })
    vi.spyOn(document.body, 'removeChild').mockImplementation(() => {})

    // Mock anchor click
    const originalCreate = document.createElement.bind(document)
    vi.spyOn(document, 'createElement').mockImplementation((tag) => {
      const el = originalCreate(tag)
      if (tag === 'a') {
        el.click = vi.fn(() => { clickCalled = true })
      }
      return el
    })

    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
    vi.useRealTimers()
  })

  it('creates a Blob with application/json type', () => {
    downloadJSON({ test: true })
    expect(createdUrl).toBeInstanceOf(Blob)
    expect(createdUrl.type).toBe('application/json')
  })

  it('triggers a download click', () => {
    downloadJSON({ test: true })
    expect(clickCalled).toBe(true)
  })

  it('uses provided filename when given', () => {
    downloadJSON({ test: true }, 'my-file.json')
    expect(appendedElement.download).toBe('my-file.json')
  })

  it('generates a dated filename when no filename is provided', () => {
    downloadJSON({ test: true })
    expect(appendedElement.download).toMatch(/^subtrack-export-\d{4}-\d{2}-\d{2}\.json$/)
  })

  it('revokes the object URL after a delay', () => {
    downloadJSON({ test: true })
    vi.runAllTimers()
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:mock-url')
  })
})
