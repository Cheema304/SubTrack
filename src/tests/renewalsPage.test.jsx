/**
 * Tests for RenewalsPage — filtering, search, sorting, mark-as-renewed.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'

// ── Helpers ────────────────────────────────────────────────────────

function offsetDate(days) {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

const ACTIVE_SUBS = [
  {
    id: 'sub-1', name: 'Netflix', category: 'Entertainment', price: 16.99,
    billingFrequency: 'monthly', nextRenewalDate: offsetDate(0), status: 'active',
    website: '', notes: '', createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'sub-2', name: 'Spotify', category: 'Entertainment', price: 11.99,
    billingFrequency: 'monthly', nextRenewalDate: offsetDate(5), status: 'active',
    website: '', notes: '', createdAt: '2026-01-02T00:00:00.000Z', updatedAt: '2026-01-02T00:00:00.000Z',
  },
  {
    id: 'sub-3', name: 'GitHub', category: 'Productivity', price: 10.00,
    billingFrequency: 'monthly', nextRenewalDate: offsetDate(-3), status: 'active',
    website: '', notes: '', createdAt: '2026-01-03T00:00:00.000Z', updatedAt: '2026-01-03T00:00:00.000Z',
  },
  {
    id: 'sub-4', name: 'Adobe', category: 'Productivity', price: 89.99,
    billingFrequency: 'monthly', nextRenewalDate: offsetDate(45), status: 'active',
    website: '', notes: '', createdAt: '2026-01-06T00:00:00.000Z', updatedAt: '2026-01-06T00:00:00.000Z',
  },
]

const ALL_SUBS = [
  ...ACTIVE_SUBS,
  {
    id: 'sub-5', name: 'Gym', category: 'Health and Fitness', price: 55.00,
    billingFrequency: 'monthly', nextRenewalDate: offsetDate(2), status: 'paused',
    website: '', notes: '', createdAt: '2026-01-04T00:00:00.000Z', updatedAt: '2026-01-04T00:00:00.000Z',
  },
  {
    id: 'sub-6', name: 'Zoom', category: 'Communication', price: 21.99,
    billingFrequency: 'monthly', nextRenewalDate: offsetDate(1), status: 'cancelled',
    website: '', notes: '', createdAt: '2026-01-05T00:00:00.000Z', updatedAt: '2026-01-05T00:00:00.000Z',
  },
]

// Context mocks
vi.mock('../context/SubscriptionContext', () => ({
  useSubscriptions: vi.fn(),
}))

vi.mock('../context/PreferencesContext', () => ({
  usePreferences: vi.fn(),
}))

import { useSubscriptions } from '../context/SubscriptionContext'
import { usePreferences } from '../context/PreferencesContext'
import RenewalsPage from '../pages/RenewalsPage'

const mockUpdateSubscription = vi.fn()

function setupMocks(overrides = {}) {
  useSubscriptions.mockReturnValue({
    subscriptions: ALL_SUBS,
    loading: false,
    error: null,
    retryLoad: vi.fn(),
    updateSubscription: mockUpdateSubscription,
    ...overrides,
  })
  usePreferences.mockReturnValue({
    preferences: { defaultSort: 'renewal-asc', reminderWindowDays: 7 },
  })
}

function renderPage(subOverrides = {}) {
  setupMocks(subOverrides)
  return render(
    <MemoryRouter>
      <RenewalsPage />
    </MemoryRouter>
  )
}

// ── Tests ──────────────────────────────────────────────────────────

describe('RenewalsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders the page heading', () => {
    renderPage()
    expect(screen.getByRole('heading', { name: /upcoming renewals/i, level: 1 })).toBeInTheDocument()
  })

  it('shows renewal summary cards', () => {
    renderPage()
    // SummaryCard labels — use getAllByText because desktop+mobile may duplicate
    expect(screen.getAllByText('Overdue').length).toBeGreaterThanOrEqual(1)
    expect(screen.getAllByText('Due today').length).toBeGreaterThanOrEqual(1)
    expect(screen.getAllByText('Next 7 days').length).toBeGreaterThanOrEqual(1)
    expect(screen.getAllByText('Next 30 days').length).toBeGreaterThanOrEqual(1)
  })

  it('excludes paused subscriptions from the list', () => {
    renderPage()
    // Gym is paused — name should not appear anywhere on the page
    expect(screen.queryAllByText('Gym')).toHaveLength(0)
  })

  it('excludes cancelled subscriptions from the list', () => {
    renderPage()
    expect(screen.queryAllByText('Zoom')).toHaveLength(0)
  })

  it('shows active subscription names', () => {
    renderPage()
    // Desktop table + mobile list each render the name, so at least 1 occurrence
    expect(screen.getAllByText('Netflix').length).toBeGreaterThanOrEqual(1)
    expect(screen.getAllByText('Spotify').length).toBeGreaterThanOrEqual(1)
    expect(screen.getAllByText('GitHub').length).toBeGreaterThanOrEqual(1)
  })

  it('filters by search query (case-insensitive)', () => {
    renderPage()
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'spot' } })
    expect(screen.getAllByText('Spotify').length).toBeGreaterThanOrEqual(1)
    expect(screen.queryAllByText('Netflix')).toHaveLength(0)
  })

  it('shows clear filters button when search is active', () => {
    renderPage()
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'netflix' } })
    expect(screen.getByRole('button', { name: /clear filters/i })).toBeInTheDocument()
  })

  it('restores all results when clear filters is clicked', () => {
    renderPage()
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'netflix' } })
    fireEvent.click(screen.getByRole('button', { name: /clear filters/i }))
    expect(screen.getAllByText('Netflix').length).toBeGreaterThanOrEqual(1)
    expect(screen.getAllByText('Spotify').length).toBeGreaterThanOrEqual(1)
  })

  it('filters by timeframe — overdue only', () => {
    renderPage()
    fireEvent.change(screen.getByRole('combobox', { name: /timeframe/i }), { target: { value: 'overdue' } })
    expect(screen.getAllByText('GitHub').length).toBeGreaterThanOrEqual(1)
    expect(screen.queryAllByText('Netflix')).toHaveLength(0)
  })

  it('filters by category — Productivity only', () => {
    renderPage()
    fireEvent.change(screen.getByRole('combobox', { name: /category/i }), { target: { value: 'Productivity' } })
    expect(screen.getAllByText('GitHub').length).toBeGreaterThanOrEqual(1)
    expect(screen.queryAllByText('Netflix')).toHaveLength(0)
  })

  it('combined search and timeframe filter', () => {
    renderPage()
    fireEvent.change(screen.getByRole('combobox', { name: /timeframe/i }), { target: { value: 'overdue' } })
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'git' } })
    expect(screen.getAllByText('GitHub').length).toBeGreaterThanOrEqual(1)
    expect(screen.queryAllByText('Spotify')).toHaveLength(0)
  })

  it('displays result count', () => {
    renderPage()
    expect(screen.getByText(/showing/i)).toBeInTheDocument()
  })

  it('renders mark-as-renewed buttons for active subscriptions', () => {
    renderPage()
    const buttons = screen.getAllByRole('button', { name: /mark .* as renewed/i })
    expect(buttons.length).toBeGreaterThanOrEqual(1)
  })

  it('opens confirmation dialog when mark-as-renewed is clicked', () => {
    renderPage()
    const btn = screen.getByRole('button', { name: /mark netflix as renewed/i })
    fireEvent.click(btn)
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('does not update subscription when user cancels', () => {
    renderPage()
    fireEvent.click(screen.getByRole('button', { name: /mark netflix as renewed/i }))
    fireEvent.click(screen.getByRole('button', { name: /^cancel$/i }))
    expect(mockUpdateSubscription).not.toHaveBeenCalled()
  })

  it('calls updateSubscription with new renewal date after confirmation', async () => {
    renderPage()
    fireEvent.click(screen.getByRole('button', { name: /mark netflix as renewed/i }))
    fireEvent.click(screen.getByRole('button', { name: /^mark as renewed$/i }))
    await waitFor(() => {
      expect(mockUpdateSubscription).toHaveBeenCalledWith(
        'sub-1',
        expect.objectContaining({
          nextRenewalDate: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
        })
      )
    })
  })
})

describe('RenewalsPage loading state', () => {
  it('shows loading indicator', () => {
    setupMocks({ loading: true, subscriptions: [] })
    useSubscriptions.mockReturnValue({ subscriptions: [], loading: true, error: null, retryLoad: vi.fn(), updateSubscription: vi.fn() })
    usePreferences.mockReturnValue({ preferences: { defaultSort: 'renewal-asc', reminderWindowDays: 7 } })
    render(<MemoryRouter><RenewalsPage /></MemoryRouter>)
    expect(screen.getByRole('status')).toBeInTheDocument()
  })
})

describe('RenewalsPage error state', () => {
  it('shows error and retry button', () => {
    useSubscriptions.mockReturnValue({ subscriptions: [], loading: false, error: 'Network error', retryLoad: vi.fn(), updateSubscription: vi.fn() })
    usePreferences.mockReturnValue({ preferences: { defaultSort: 'renewal-asc', reminderWindowDays: 7 } })
    render(<MemoryRouter><RenewalsPage /></MemoryRouter>)
    expect(screen.getByRole('alert')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /try again/i })).toBeInTheDocument()
  })
})
