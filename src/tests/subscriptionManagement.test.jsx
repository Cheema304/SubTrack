/**
 * Tests for SubscriptionsPage, AddSubscriptionPage, EditSubscriptionPage, SubscriptionDetailsPage.
 * Manu (CIHE250963)
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'

// ── Context mocks (hoisted) ───────────────────────────────────────

vi.mock('../context/SubscriptionContext', () => ({
  useSubscriptions: vi.fn(),
}))

vi.mock('../context/PreferencesContext', () => ({
  usePreferences: vi.fn(),
}))

import { useSubscriptions } from '../context/SubscriptionContext'
import { usePreferences } from '../context/PreferencesContext'

// ── Helpers ───────────────────────────────────────────────────────

function offsetDate(days) {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

const MOCK_SUBS = [
  {
    id: 'sub-1', name: 'Netflix', category: 'Entertainment', price: 16.99,
    billingFrequency: 'monthly', nextRenewalDate: offsetDate(5), status: 'active',
    website: 'https://netflix.com', notes: 'Family plan',
    createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'sub-2', name: 'Spotify', category: 'Entertainment', price: 11.99,
    billingFrequency: 'monthly', nextRenewalDate: offsetDate(10), status: 'active',
    website: '', notes: '',
    createdAt: '2026-01-02T00:00:00.000Z', updatedAt: '2026-01-02T00:00:00.000Z',
  },
  {
    id: 'sub-3', name: 'GitHub', category: 'Productivity', price: 10.00,
    billingFrequency: 'monthly', nextRenewalDate: offsetDate(-2), status: 'paused',
    website: '', notes: '',
    createdAt: '2026-01-03T00:00:00.000Z', updatedAt: '2026-01-03T00:00:00.000Z',
  },
]

const mockAdd = vi.fn()
const mockUpdate = vi.fn()
const mockDelete = vi.fn()
const mockSetStatus = vi.fn()
const mockRetry = vi.fn()

function setupMocks({ subs = MOCK_SUBS, loading = false, error = null } = {}) {
  useSubscriptions.mockReturnValue({
    subscriptions: subs,
    loading,
    error,
    addSubscription: mockAdd,
    updateSubscription: mockUpdate,
    deleteSubscription: mockDelete,
    setSubscriptionStatus: mockSetStatus,
    retryLoad: mockRetry,
  })
  usePreferences.mockReturnValue({
    preferences: { defaultSort: 'renewal-asc', reminderWindowDays: 7 },
  })
}

// ── SubscriptionsPage ─────────────────────────────────────────────

import SubscriptionsPage from '../pages/SubscriptionsPage'

function renderSubscriptionsPage(opts = {}) {
  setupMocks(opts)
  return render(<MemoryRouter><SubscriptionsPage /></MemoryRouter>)
}

describe('SubscriptionsPage', () => {
  beforeEach(() => vi.clearAllMocks())

  it('renders page heading', () => {
    renderSubscriptionsPage()
    expect(screen.getByRole('heading', { name: /my subscriptions/i, level: 1 })).toBeInTheDocument()
  })

  it('shows summary cards', () => {
    renderSubscriptionsPage()
    // Use labels — these are the SummaryCard label props
    expect(screen.getByText('Total')).toBeInTheDocument()
    expect(screen.getAllByText('Active').length).toBeGreaterThanOrEqual(1)
    expect(screen.getAllByText('Paused').length).toBeGreaterThanOrEqual(1)
    expect(screen.getAllByText('Cancelled').length).toBeGreaterThanOrEqual(1)
  })

  it('shows loading state', () => {
    renderSubscriptionsPage({ loading: true, subs: [] })
    expect(screen.getByRole('status')).toBeInTheDocument()
  })

  it('shows error state with retry', () => {
    renderSubscriptionsPage({ error: 'Failed', subs: [] })
    expect(screen.getByRole('alert')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /try again/i })).toBeInTheDocument()
  })

  it('shows empty state when no subscriptions', () => {
    renderSubscriptionsPage({ subs: [] })
    expect(screen.getByText(/no subscriptions yet/i)).toBeInTheDocument()
  })

  it('renders subscription names', () => {
    renderSubscriptionsPage()
    expect(screen.getAllByText('Netflix').length).toBeGreaterThanOrEqual(1)
    expect(screen.getAllByText('Spotify').length).toBeGreaterThanOrEqual(1)
  })

  it('filters by search query', () => {
    renderSubscriptionsPage()
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'spot' } })
    expect(screen.getAllByText('Spotify').length).toBeGreaterThanOrEqual(1)
    expect(screen.queryAllByText('Netflix')).toHaveLength(0)
  })

  it('filters by status', () => {
    renderSubscriptionsPage()
    fireEvent.change(screen.getByRole('combobox', { name: /status/i }), { target: { value: 'paused' } })
    expect(screen.getAllByText('GitHub').length).toBeGreaterThanOrEqual(1)
    expect(screen.queryAllByText('Netflix')).toHaveLength(0)
  })

  it('filters by category', () => {
    renderSubscriptionsPage()
    fireEvent.change(screen.getByRole('combobox', { name: /category/i }), { target: { value: 'Productivity' } })
    expect(screen.getAllByText('GitHub').length).toBeGreaterThanOrEqual(1)
    expect(screen.queryAllByText('Netflix')).toHaveLength(0)
  })

  it('shows clear filters button when filters active', () => {
    renderSubscriptionsPage()
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'x' } })
    expect(screen.getByRole('button', { name: /clear filters/i })).toBeInTheDocument()
  })

  it('restores all results after clearing filters', () => {
    renderSubscriptionsPage()
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'netflix' } })
    fireEvent.click(screen.getByRole('button', { name: /clear filters/i }))
    expect(screen.getAllByText('Spotify').length).toBeGreaterThanOrEqual(1)
  })

  it('shows no-results empty state when filters return nothing', () => {
    renderSubscriptionsPage()
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'zzzzzzzzz' } })
    expect(screen.getByText(/no matching subscriptions/i)).toBeInTheDocument()
  })

  it('opens delete confirmation when delete button clicked', () => {
    renderSubscriptionsPage()
    const deleteBtn = screen.getAllByRole('button', { name: /delete netflix/i })[0]
    fireEvent.click(deleteBtn)
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('does NOT call deleteSubscription on cancel', () => {
    renderSubscriptionsPage()
    fireEvent.click(screen.getAllByRole('button', { name: /delete netflix/i })[0])
    fireEvent.click(screen.getByRole('button', { name: /^cancel$/i }))
    expect(mockDelete).not.toHaveBeenCalled()
  })

  it('calls deleteSubscription when confirmed', async () => {
    renderSubscriptionsPage()
    fireEvent.click(screen.getAllByRole('button', { name: /delete netflix/i })[0])
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: /^delete$/i }))
    await waitFor(() => expect(mockDelete).toHaveBeenCalledWith('sub-1'))
  })

  it('opens pause dialog for active subscription', () => {
    renderSubscriptionsPage()
    fireEvent.click(screen.getAllByRole('button', { name: /pause netflix/i })[0])
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('calls setSubscriptionStatus when pause is confirmed', async () => {
    const freshMockSetStatus = vi.fn()
    useSubscriptions.mockReturnValue({
      subscriptions: MOCK_SUBS, loading: false, error: null,
      addSubscription: mockAdd, updateSubscription: mockUpdate,
      deleteSubscription: mockDelete, setSubscriptionStatus: freshMockSetStatus,
      retryLoad: mockRetry,
    })
    render(<MemoryRouter><SubscriptionsPage /></MemoryRouter>)
    fireEvent.click(screen.getAllByRole('button', { name: /pause netflix/i })[0])
    await waitFor(() => expect(screen.getByRole('dialog')).toBeInTheDocument())
    const dialogButtons = within(screen.getByRole('dialog')).getAllByRole('button')
    const confirmBtn = dialogButtons.find((b) => !b.textContent.includes('Cancel'))
    fireEvent.click(confirmBtn)
    await waitFor(() => expect(freshMockSetStatus).toHaveBeenCalled())
    // Verify it was called with 'paused' status
    const callArgs = freshMockSetStatus.mock.calls[0]
    expect(callArgs[1]).toBe('paused')
  })

  it('calls setSubscriptionStatus with active on reactivate', async () => {
    renderSubscriptionsPage()
    fireEvent.click(screen.getAllByRole('button', { name: /reactivate github/i })[0])
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: /reactivate/i }))
    await waitFor(() => expect(mockSetStatus).toHaveBeenCalledWith('sub-3', 'active'))
  })

  it('displays result count', () => {
    renderSubscriptionsPage()
    expect(screen.getByText(/showing/i)).toBeInTheDocument()
  })

  it('links subscription name to details page', () => {
    renderSubscriptionsPage()
    const link = screen.getAllByRole('link', { name: 'Netflix' })[0]
    expect(link.getAttribute('href')).toBe('/subscriptions/sub-1')
  })
})

// ── AddSubscriptionPage ───────────────────────────────────────────

import AddSubscriptionPage from '../pages/AddSubscriptionPage'

function renderAddPage(opts = {}) {
  setupMocks(opts)
  return render(<MemoryRouter><AddSubscriptionPage /></MemoryRouter>)
}

describe('AddSubscriptionPage', () => {
  beforeEach(() => vi.clearAllMocks())

  it('renders page heading', () => {
    renderAddPage()
    expect(screen.getByRole('heading', { name: /add subscription/i })).toBeInTheDocument()
  })

  it('renders all required form fields', () => {
    renderAddPage()
    expect(screen.getByLabelText(/subscription name/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/billing amount/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/billing frequency/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/next renewal date/i)).toBeInTheDocument()
  })

  it('shows validation error for empty name on submit', async () => {
    renderAddPage()
    fireEvent.click(screen.getByRole('button', { name: /add subscription/i }))
    await waitFor(() => {
      expect(screen.getByText(/subscription name is required/i)).toBeInTheDocument()
    })
  })

  it('shows validation error for missing price on submit', async () => {
    renderAddPage()
    // Fill name but leave price empty
    fireEvent.change(screen.getByLabelText(/subscription name/i), { target: { value: 'Test' } })
    fireEvent.click(screen.getByRole('button', { name: /add subscription/i }))
    await waitFor(() => {
      expect(screen.getByText(/billing amount is required/i)).toBeInTheDocument()
    })
  })

  it('does not call addSubscription when form is invalid', async () => {
    renderAddPage()
    fireEvent.click(screen.getByRole('button', { name: /add subscription/i }))
    await waitFor(() => expect(mockAdd).not.toHaveBeenCalled())
  })

  it('shows cost preview when amount and frequency entered', () => {
    renderAddPage()
    fireEvent.change(screen.getByLabelText(/billing amount/i), { target: { value: '12' } })
    expect(screen.getByText(/monthly equivalent/i)).toBeInTheDocument()
  })
})

// ── EditSubscriptionPage ──────────────────────────────────────────

import EditSubscriptionPage from '../pages/EditSubscriptionPage'

function renderEditPage(id = 'sub-1', opts = {}) {
  setupMocks(opts)
  return render(
    <MemoryRouter initialEntries={[`/subscriptions/${id}/edit`]}>
      <Routes>
        <Route path="/subscriptions/:id/edit" element={<EditSubscriptionPage />} />
      </Routes>
    </MemoryRouter>
  )
}

describe('EditSubscriptionPage', () => {
  beforeEach(() => vi.clearAllMocks())

  it('populates existing field values', () => {
    renderEditPage()
    const nameInput = screen.getByLabelText(/subscription name/i)
    expect(nameInput.value).toBe('Netflix')
  })

  it('populates existing price', () => {
    renderEditPage()
    const priceInput = screen.getByLabelText(/billing amount/i)
    expect(priceInput.value).toBe('16.99')
  })

  it('shows not found when id does not exist', () => {
    renderEditPage('nonexistent-id')
    expect(screen.getByText(/subscription not found/i)).toBeInTheDocument()
  })

  it('renders loading state', () => {
    renderEditPage('sub-1', { loading: true })
    expect(screen.getByRole('status')).toBeInTheDocument()
  })

  it('renders error state', () => {
    renderEditPage('sub-1', { error: 'Failed', subs: [] })
    expect(screen.getByRole('alert')).toBeInTheDocument()
  })
})

// ── SubscriptionDetailsPage ───────────────────────────────────────

import SubscriptionDetailsPage from '../pages/SubscriptionDetailsPage'

function renderDetailsPage(id = 'sub-1', opts = {}) {
  setupMocks(opts)
  return render(
    <MemoryRouter initialEntries={[`/subscriptions/${id}`]}>
      <Routes>
        <Route path="/subscriptions/:id" element={<SubscriptionDetailsPage />} />
      </Routes>
    </MemoryRouter>
  )
}

describe('SubscriptionDetailsPage', () => {
  beforeEach(() => vi.clearAllMocks())

  it('shows subscription name as heading', () => {
    renderDetailsPage()
    expect(screen.getByRole('heading', { name: 'Netflix' })).toBeInTheDocument()
  })

  it('shows billing amount', () => {
    renderDetailsPage()
    expect(screen.getAllByText(/\$16\.99/i).length).toBeGreaterThanOrEqual(1)
  })

  it('shows category', () => {
    renderDetailsPage()
    expect(screen.getAllByText('Entertainment').length).toBeGreaterThanOrEqual(1)
  })

  it('shows renewal date', () => {
    renderDetailsPage()
    expect(screen.getByText(/next renewal date/i)).toBeInTheDocument()
  })

  it('shows not found for invalid id', () => {
    renderDetailsPage('bad-id')
    expect(screen.getByText(/subscription not found/i)).toBeInTheDocument()
  })

  it('shows loading state', () => {
    renderDetailsPage('sub-1', { loading: true })
    expect(screen.getByRole('status')).toBeInTheDocument()
  })

  it('shows edit button', () => {
    renderDetailsPage()
    expect(screen.getByRole('button', { name: /edit netflix/i })).toBeInTheDocument()
  })

  it('shows delete button', () => {
    renderDetailsPage()
    expect(screen.getByRole('button', { name: /delete netflix/i })).toBeInTheDocument()
  })

  it('shows pause button for active subscription', () => {
    renderDetailsPage()
    expect(screen.getByRole('button', { name: /pause netflix/i })).toBeInTheDocument()
  })

  it('shows reactivate button for paused subscription', () => {
    renderDetailsPage('sub-3')
    expect(screen.getByRole('button', { name: /reactivate github/i })).toBeInTheDocument()
  })

  it('opens delete dialog on delete click', () => {
    renderDetailsPage()
    fireEvent.click(screen.getByRole('button', { name: /delete netflix/i }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('does NOT call deleteSubscription when cancel clicked', () => {
    renderDetailsPage()
    fireEvent.click(screen.getByRole('button', { name: /delete netflix/i }))
    fireEvent.click(screen.getByRole('button', { name: /^cancel$/i }))
    expect(mockDelete).not.toHaveBeenCalled()
  })

  it('shows website link when available', () => {
    renderDetailsPage()
    const link = screen.getByRole('link', { name: /netflix\.com/i })
    expect(link.getAttribute('href')).toBe('https://netflix.com')
    expect(link.getAttribute('rel')).toContain('noopener')
  })

  it('shows notes when available', () => {
    renderDetailsPage()
    expect(screen.getByText('Family plan')).toBeInTheDocument()
  })

  it('shows paused status warning for paused subscription', () => {
    renderDetailsPage('sub-3')
    expect(screen.getByRole('status')).toBeInTheDocument()
  })
})
