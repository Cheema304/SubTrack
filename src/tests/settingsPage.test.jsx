/**
 * Tests for SettingsPage — preferences, export, reset.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'

// vi.mock is hoisted — factories cannot reference variables defined below
vi.mock('../context/PreferencesContext', () => ({
  usePreferences: vi.fn(),
}))

vi.mock('../context/SubscriptionContext', () => ({
  useSubscriptions: vi.fn(),
}))

vi.mock('../utils/dataExport', () => ({
  exportData: vi.fn(),
}))

// Import AFTER mocks are declared
import { usePreferences } from '../context/PreferencesContext'
import { useSubscriptions } from '../context/SubscriptionContext'
import { exportData } from '../utils/dataExport'
import SettingsPage from '../pages/SettingsPage'

const SAMPLE_PREFS = { currency: 'AUD', defaultSort: 'renewal-asc', reminderWindowDays: 7 }
const SAMPLE_SUBS = [{ id: 'sub-1', name: 'Netflix' }]

function setupMocks({ prefOverrides = {}, subOverrides = {} } = {}) {
  const mockUpdatePreferences = vi.fn()
  const mockResetPreferences = vi.fn()
  const mockResetSubscriptions = vi.fn()

  usePreferences.mockReturnValue({
    preferences: { ...SAMPLE_PREFS, ...prefOverrides },
    updatePreferences: mockUpdatePreferences,
    resetPreferences: mockResetPreferences,
  })
  useSubscriptions.mockReturnValue({
    subscriptions: SAMPLE_SUBS,
    resetSubscriptions: mockResetSubscriptions,
    ...subOverrides,
  })

  return { mockUpdatePreferences, mockResetPreferences, mockResetSubscriptions }
}

function renderSettings(opts = {}) {
  const mocks = setupMocks(opts)
  render(<MemoryRouter><SettingsPage /></MemoryRouter>)
  return mocks
}

describe('SettingsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders the page heading', () => {
    renderSettings()
    expect(screen.getByRole('heading', { name: /settings/i, level: 1 })).toBeInTheDocument()
  })

  it('displays existing default sort preference', () => {
    renderSettings()
    const sortSelect = screen.getByRole('combobox', { name: /default subscription sort/i })
    expect(sortSelect.value).toBe('renewal-asc')
  })

  it('displays existing reminder window preference', () => {
    renderSettings()
    const reminderSelect = screen.getByRole('combobox', { name: /renewal reminder window/i })
    expect(reminderSelect.value).toBe('7')
  })

  it('calls updatePreferences with current values on save', () => {
    const { mockUpdatePreferences } = renderSettings()
    fireEvent.click(screen.getByRole('button', { name: /save preferences/i }))
    expect(mockUpdatePreferences).toHaveBeenCalledWith({
      defaultSort: 'renewal-asc',
      reminderWindowDays: 7,
    })
  })

  it('shows saved status after saving', async () => {
    renderSettings()
    fireEvent.click(screen.getByRole('button', { name: /save preferences/i }))
    await waitFor(() => {
      // "Saved" status text appears
      expect(screen.getByText('Saved')).toBeInTheDocument()
    })
  })

  it('changing sort preference updates draft', () => {
    renderSettings()
    const sortSelect = screen.getByRole('combobox', { name: /default subscription sort/i })
    fireEvent.change(sortSelect, { target: { value: 'name-asc' } })
    expect(sortSelect.value).toBe('name-asc')
  })

  it('saves updated reminder window to preferences', () => {
    const { mockUpdatePreferences } = renderSettings()
    fireEvent.change(screen.getByRole('combobox', { name: /renewal reminder window/i }), { target: { value: '14' } })
    fireEvent.click(screen.getByRole('button', { name: /save preferences/i }))
    expect(mockUpdatePreferences).toHaveBeenCalledWith(expect.objectContaining({ reminderWindowDays: 14 }))
  })

  // ── Reset preferences ──────────────────────────────────────────

  it('opens reset-preferences dialog on clicking restore defaults', () => {
    renderSettings()
    fireEvent.click(screen.getByRole('button', { name: /restore defaults/i }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('cancels reset-preferences without calling resetPreferences', () => {
    const { mockResetPreferences } = renderSettings()
    fireEvent.click(screen.getByRole('button', { name: /restore defaults/i }))
    fireEvent.click(screen.getByRole('button', { name: /^cancel$/i }))
    expect(mockResetPreferences).not.toHaveBeenCalled()
  })

  it('calls resetPreferences when confirmed', () => {
    const { mockResetPreferences } = renderSettings()
    fireEvent.click(screen.getByRole('button', { name: /restore defaults/i }))
    const dialog = screen.getByRole('dialog')
    fireEvent.click(within(dialog).getByRole('button', { name: /restore defaults/i }))
    expect(mockResetPreferences).toHaveBeenCalledTimes(1)
  })

  it('does NOT call resetSubscriptions when resetting preferences', () => {
    const { mockResetPreferences, mockResetSubscriptions } = renderSettings()
    fireEvent.click(screen.getByRole('button', { name: /restore defaults/i }))
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: /restore defaults/i }))
    expect(mockResetPreferences).toHaveBeenCalled()
    expect(mockResetSubscriptions).not.toHaveBeenCalled()
  })

  // ── Restore demo data ──────────────────────────────────────────

  it('opens restore-demo-data dialog', () => {
    renderSettings()
    fireEvent.click(screen.getByRole('button', { name: /restore original demonstration data/i }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('cancels demo data reset without calling resetSubscriptions', () => {
    const { mockResetSubscriptions } = renderSettings()
    fireEvent.click(screen.getByRole('button', { name: /restore original demonstration data/i }))
    fireEvent.click(screen.getByRole('button', { name: /^cancel$/i }))
    expect(mockResetSubscriptions).not.toHaveBeenCalled()
  })

  it('calls resetSubscriptions when demo data reset confirmed', async () => {
    const { mockResetSubscriptions } = renderSettings()
    mockResetSubscriptions.mockResolvedValue()
    fireEvent.click(screen.getByRole('button', { name: /restore original demonstration data/i }))
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: /restore demo data/i }))
    await waitFor(() => expect(mockResetSubscriptions).toHaveBeenCalledTimes(1))
  })

  it('does NOT call resetPreferences when resetting data', async () => {
    const { mockResetSubscriptions, mockResetPreferences } = renderSettings()
    mockResetSubscriptions.mockResolvedValue()
    fireEvent.click(screen.getByRole('button', { name: /restore original demonstration data/i }))
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: /restore demo data/i }))
    await waitFor(() => expect(mockResetSubscriptions).toHaveBeenCalled())
    expect(mockResetPreferences).not.toHaveBeenCalled()
  })

  // ── Export ─────────────────────────────────────────────────────

  it('calls exportData when export button is clicked', () => {
    renderSettings()
    fireEvent.click(screen.getByRole('button', { name: /export subscription data/i }))
    expect(exportData).toHaveBeenCalledTimes(1)
  })

  it('passes current subscriptions and preferences to export', () => {
    renderSettings()
    fireEvent.click(screen.getByRole('button', { name: /export subscription data/i }))
    expect(exportData).toHaveBeenCalledWith(
      expect.arrayContaining([expect.objectContaining({ name: 'Netflix' })]),
      expect.objectContaining({ currency: 'AUD' })
    )
  })

  it('shows currency information note', () => {
    renderSettings()
    expect(screen.getByText(/australian dollars/i)).toBeInTheDocument()
  })
})
