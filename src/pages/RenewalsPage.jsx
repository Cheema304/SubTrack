/**
 * RenewalsPage — Route: /renewals
 * Upcoming and overdue subscription renewal management.
 * Sonam Tobgay (CIHE251096)
 */

import { useState, useMemo, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { useSubscriptions } from '../context/SubscriptionContext'
import { usePreferences } from '../context/PreferencesContext'
import { PageHeader } from '../components/ui/PageHeader'
import { SummaryCard } from '../components/ui/SummaryCard'
import { SearchInput } from '../components/ui/SearchInput'
import { SelectField } from '../components/ui/SelectField'
import { Button } from '../components/ui/Button'
import { LoadingState } from '../components/feedback/LoadingState'
import { ErrorState } from '../components/feedback/ErrorState'
import { EmptyState } from '../components/feedback/EmptyState'
import { ConfirmationDialog } from '../components/ui/ConfirmationDialog'
import { ToastNotification } from '../components/feedback/ToastNotification'
import { StatusIndicator } from '../components/ui/StatusIndicator'
import {
  formatCurrency,
} from '../utils/currency'
import {
  daysUntilRenewal,
  formatDate,
  formatRelativeRenewal,
} from '../utils/dates'
import { CATEGORIES, BILLING_FREQUENCY_LABELS } from '../constants/subscription'
import { calculateNextRenewalDate } from '../utils/renewalCalculations'
import '../features/renewals/renewals.css'

// ── Filter/sort option sets ──────────────────────────────────────

const TIMEFRAME_OPTIONS = [
  { value: 'all', label: 'All renewals' },
  { value: 'overdue', label: 'Overdue' },
  { value: 'today', label: 'Due today' },
  { value: 'next7', label: 'Next 7 days' },
  { value: 'next30', label: 'Next 30 days' },
  { value: 'later', label: 'Later' },
]

const SORT_OPTIONS = [
  { value: 'date-asc', label: 'Date: earliest first' },
  { value: 'date-desc', label: 'Date: latest first' },
  { value: 'amount-desc', label: 'Amount: highest first' },
  { value: 'amount-asc', label: 'Amount: lowest first' },
  { value: 'name-asc', label: 'Name: A–Z' },
]

const CATEGORY_OPTIONS = [
  { value: 'all', label: 'All categories' },
  ...CATEGORIES.map((c) => ({ value: c, label: c })),
]

// ── Helpers ──────────────────────────────────────────────────────

function getRenewalGroup(days) {
  if (days === null) return 'unknown'
  if (days < 0) return 'overdue'
  if (days === 0) return 'today'
  if (days <= 7) return 'upcoming'
  return 'later'
}

function matchesTimeframe(sub, timeframe) {
  const days = daysUntilRenewal(sub.nextRenewalDate)
  if (days === null) return false
  switch (timeframe) {
    case 'all': return true
    case 'overdue': return days < 0
    case 'today': return days === 0
    case 'next7': return days >= 0 && days <= 7
    case 'next30': return days >= 0 && days <= 30
    case 'later': return days > 30
    default: return true
  }
}

function sortRenewals(list, sortKey) {
  const sorted = [...list]
  switch (sortKey) {
    case 'date-asc':
      return sorted.sort((a, b) => {
        const dA = daysUntilRenewal(a.nextRenewalDate) ?? Infinity
        const dB = daysUntilRenewal(b.nextRenewalDate) ?? Infinity
        return dA - dB
      })
    case 'date-desc':
      return sorted.sort((a, b) => {
        const dA = daysUntilRenewal(a.nextRenewalDate) ?? -Infinity
        const dB = daysUntilRenewal(b.nextRenewalDate) ?? -Infinity
        return dB - dA
      })
    case 'amount-desc':
      return sorted.sort((a, b) => b.price - a.price)
    case 'amount-asc':
      return sorted.sort((a, b) => a.price - b.price)
    case 'name-asc':
      return sorted.sort((a, b) => a.name.localeCompare(b.name))
    default:
      return sorted
  }
}

// ── Status label component ───────────────────────────────────────

function RenewalStatusLabel({ dateStr }) {
  const days = daysUntilRenewal(dateStr)
  const label = formatRelativeRenewal(dateStr)

  let cls = 'renewal-status'
  if (days === null) cls += ' renewal-status--future'
  else if (days < 0) cls += ' renewal-status--overdue'
  else if (days === 0) cls += ' renewal-status--today'
  else if (days <= 7) cls += ' renewal-status--soon'
  else cls += ' renewal-status--future'

  return (
    <span className={cls}>
      {label}
      {days < 0 && <span className="sr-only"> (action may be needed)</span>}
    </span>
  )
}

// ── Main page ────────────────────────────────────────────────────

export default function RenewalsPage() {
  const { subscriptions, loading, error, retryLoad, updateSubscription } = useSubscriptions()
  const { preferences } = usePreferences()

  // Local UI state
  const [search, setSearch] = useState('')
  const [timeframe, setTimeframe] = useState('all')
  const [category, setCategory] = useState('all')
  const [sort, setSort] = useState(preferences.defaultSort === 'renewal-asc' ? 'date-asc' : (preferences.defaultSort || 'date-asc'))
  const [pendingRenewal, setPendingRenewal] = useState(null) // subscription being renewed
  const [isRenewing, setIsRenewing] = useState(false)
  const [toast, setToast] = useState(null) // { message, type }

  // ── Derived data ────────────────────────────────────────────────

  // Active subscriptions only
  const activeOnly = useMemo(
    () => (Array.isArray(subscriptions) ? subscriptions.filter((s) => s.status === 'active') : []),
    [subscriptions]
  )

  // Summary counts
  const summaryOverdue = useMemo(
    () => activeOnly.filter((s) => (daysUntilRenewal(s.nextRenewalDate) ?? 0) < 0).length,
    [activeOnly]
  )
  const summaryToday = useMemo(
    () => activeOnly.filter((s) => daysUntilRenewal(s.nextRenewalDate) === 0).length,
    [activeOnly]
  )
  const summaryNext7 = useMemo(
    () => activeOnly.filter((s) => { const d = daysUntilRenewal(s.nextRenewalDate); return d !== null && d >= 0 && d <= 7 }).length,
    [activeOnly]
  )
  const summaryNext30 = useMemo(
    () => activeOnly.filter((s) => { const d = daysUntilRenewal(s.nextRenewalDate); return d !== null && d >= 0 && d <= 30 }).length,
    [activeOnly]
  )
  const amountDue7 = useMemo(
    () => activeOnly
      .filter((s) => { const d = daysUntilRenewal(s.nextRenewalDate); return d !== null && d >= 0 && d <= 7 })
      .reduce((sum, s) => sum + s.price, 0),
    [activeOnly]
  )

  // Filtered + sorted list
  const filtered = useMemo(() => {
    let list = activeOnly

    // Timeframe
    list = list.filter((s) => matchesTimeframe(s, timeframe))

    // Category
    if (category !== 'all') {
      list = list.filter((s) => s.category === category)
    }

    // Search
    const q = search.trim().toLowerCase()
    if (q) {
      list = list.filter((s) => s.name.toLowerCase().includes(q))
    }

    // Sort
    return sortRenewals(list, sort)
  }, [activeOnly, timeframe, category, search, sort])

  // Grouped (used when sort is date-based)
  const isDateSort = sort === 'date-asc' || sort === 'date-desc'
  const groups = useMemo(() => {
    if (!isDateSort) return null
    const g = { overdue: [], today: [], upcoming: [], later: [] }
    for (const sub of filtered) {
      const days = daysUntilRenewal(sub.nextRenewalDate)
      const grp = getRenewalGroup(days)
      if (grp === 'unknown') continue
      if (g[grp]) g[grp].push(sub)
    }
    return g
  }, [filtered, isDateSort])

  const hasFilters = search !== '' || timeframe !== 'all' || category !== 'all'

  // ── Actions ─────────────────────────────────────────────────────

  const clearFilters = useCallback(() => {
    setSearch('')
    setTimeframe('all')
    setCategory('all')
  }, [])

  const openRenewalConfirm = useCallback((sub) => {
    setPendingRenewal(sub)
  }, [])

  const cancelRenewal = useCallback(() => {
    if (!isRenewing) setPendingRenewal(null)
  }, [isRenewing])

  const confirmRenewal = useCallback(async () => {
    if (!pendingRenewal || isRenewing) return
    setIsRenewing(true)
    try {
      const nextDate = calculateNextRenewalDate(
        pendingRenewal.nextRenewalDate,
        pendingRenewal.billingFrequency
      )
      updateSubscription(pendingRenewal.id, { nextRenewalDate: nextDate })
      setToast({ message: `${pendingRenewal.name} marked as renewed. Next renewal: ${formatDate(nextDate)}.`, type: 'success' })
      setPendingRenewal(null)
    } catch (err) {
      setToast({ message: `Could not update renewal: ${err.message}`, type: 'error' })
    } finally {
      setIsRenewing(false)
    }
  }, [pendingRenewal, isRenewing, updateSubscription])

  // ── Computed confirmation description ───────────────────────────

  const confirmDescription = useMemo(() => {
    if (!pendingRenewal) return ''
    try {
      const nextDate = calculateNextRenewalDate(
        pendingRenewal.nextRenewalDate,
        pendingRenewal.billingFrequency
      )
      return `Next renewal: ${formatDate(pendingRenewal.nextRenewalDate)} → ${formatDate(nextDate)}`
    } catch {
      return 'Unable to calculate next renewal date.'
    }
  }, [pendingRenewal])

  // ── Render guards ────────────────────────────────────────────────

  if (loading) return <LoadingState message="Loading renewals…" />

  if (error) {
    return (
      <ErrorState
        title="Could not load subscription data"
        message={error}
        onRetry={retryLoad}
      />
    )
  }

  if (activeOnly.length === 0) {
    return (
      <div>
        <PageHeader
          title="Upcoming renewals"
          description="Review upcoming subscription payments and keep renewal dates up to date."
        />
        <EmptyState
          title="No active subscriptions"
          message="Add subscriptions to start tracking renewals."
          action={
            <Link to="/subscriptions/new" className="btn btn--primary btn--md">
              Add a subscription
            </Link>
          }
        />
      </div>
    )
  }

  // ── Render list ──────────────────────────────────────────────────

  const renderTable = (items) => {
    if (items.length === 0) return null
    return (
      <>
        {/* Desktop table */}
        <div className="renewal-table-wrap" role="region" aria-label="Renewal list">
          <table className="renewal-table">
            <thead>
              <tr>
                <th scope="col">Name</th>
                <th scope="col">Category</th>
                <th scope="col">Billing</th>
                <th scope="col">Next renewal</th>
                <th scope="col" className="renewal-table__th--right">Amount</th>
                <th scope="col">Status</th>
                <th scope="col" className="renewal-table__th--action">
                  <span className="sr-only">Action</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {items.map((sub) => (
                <tr key={sub.id}>
                  <td className="renewal-table__td--name">
                    <Link to={`/subscriptions/${sub.id}`} className="renewal-table__td--name-link">
                      {sub.name}
                    </Link>
                  </td>
                  <td className="renewal-table__td--secondary">{sub.category}</td>
                  <td className="renewal-table__td--secondary">
                    {BILLING_FREQUENCY_LABELS[sub.billingFrequency] ?? sub.billingFrequency}
                  </td>
                  <td>
                    <div>{formatDate(sub.nextRenewalDate)}</div>
                    <RenewalStatusLabel dateStr={sub.nextRenewalDate} />
                  </td>
                  <td className="renewal-table__td--right renewal-table__td--mono">
                    {formatCurrency(sub.price)}
                  </td>
                  <td>
                    <StatusIndicator status={sub.status} />
                  </td>
                  <td className="renewal-table__td--action">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => openRenewalConfirm(sub)}
                      aria-label={`Mark ${sub.name} as renewed`}
                    >
                      Mark as renewed
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile list */}
        <ul className="renewal-mobile-list" aria-label="Renewal list">
          {items.map((sub) => (
            <li key={sub.id} className="renewal-mobile-item">
              <div className="renewal-mobile-item__row">
                <span className="renewal-mobile-item__name">{sub.name}</span>
                <span className="renewal-mobile-item__amount">{formatCurrency(sub.price)}</span>
              </div>
              <div className="renewal-mobile-item__meta">
                {sub.category} · {BILLING_FREQUENCY_LABELS[sub.billingFrequency] ?? sub.billingFrequency}
              </div>
              <div className="renewal-mobile-item__footer">
                <div>
                  <div style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
                    {formatDate(sub.nextRenewalDate)}
                  </div>
                  <RenewalStatusLabel dateStr={sub.nextRenewalDate} />
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => openRenewalConfirm(sub)}
                  aria-label={`Mark ${sub.name} as renewed`}
                >
                  Mark as renewed
                </Button>
              </div>
            </li>
          ))}
        </ul>
      </>
    )
  }

  const renderGroups = () => {
    if (!groups) {
      // Non-date sort: single flat list
      if (filtered.length === 0) {
        return (
          <EmptyState
            title="No matching renewals"
            message="Try adjusting your search or filters."
            action={
              hasFilters ? (
                <Button variant="secondary" size="sm" onClick={clearFilters}>
                  Clear filters
                </Button>
              ) : null
            }
            inline
          />
        )
      }
      return renderTable(filtered)
    }

    const GROUP_META = [
      { key: 'overdue', label: 'Overdue', headingClass: 'renewal-group__heading--overdue' },
      { key: 'today', label: 'Due today', headingClass: 'renewal-group__heading--today' },
      { key: 'upcoming', label: 'Upcoming — next 7 days', headingClass: '' },
      { key: 'later', label: 'Later', headingClass: '' },
    ]

    const hasAny = GROUP_META.some(({ key }) => groups[key].length > 0)
    if (!hasAny) {
      return (
        <EmptyState
          title="No matching renewals"
          message="Try adjusting your search or filters."
          action={
            hasFilters ? (
              <Button variant="secondary" size="sm" onClick={clearFilters}>
                Clear filters
              </Button>
            ) : null
          }
          inline
        />
      )
    }

    return GROUP_META.map(({ key, label, headingClass }) => {
      if (groups[key].length === 0) return null
      return (
        <div key={key} className="renewal-group">
          <h2 className={`renewal-group__heading ${headingClass}`}>
            {label}
            <span className="sr-only">: {groups[key].length} subscription{groups[key].length !== 1 ? 's' : ''}</span>
          </h2>
          {renderTable(groups[key])}
        </div>
      )
    })
  }

  // ── JSX ──────────────────────────────────────────────────────────

  return (
    <div>
      <PageHeader
        title="Upcoming renewals"
        description="Review upcoming subscription payments and keep renewal dates up to date."
      />

      {/* Summary cards */}
      <section className="renewal-summary" aria-label="Renewal summary">
        <SummaryCard
          label="Overdue"
          value={summaryOverdue}
          accent={summaryOverdue > 0}
          subLabel={summaryOverdue > 0 ? 'Action may be needed' : 'None overdue'}
        />
        <SummaryCard label="Due today" value={summaryToday} />
        <SummaryCard
          label="Next 7 days"
          value={summaryNext7}
          subLabel={summaryNext7 > 0 ? `${formatCurrency(amountDue7)} due` : undefined}
        />
        <SummaryCard label="Next 30 days" value={summaryNext30} />
      </section>

      {/* Controls */}
      <div className="renewal-controls">
        <div className="renewal-controls__row">
          <div className="renewal-controls__search">
            <SearchInput
              id="renewal-search"
              label="Search subscriptions"
              placeholder="Search by name…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onClear={() => setSearch('')}
            />
          </div>
          <div className="renewal-controls__selects">
            <SelectField
              id="renewal-timeframe"
              label={<span className="sr-only">Timeframe</span>}
              className="renewal-controls__select"
              options={TIMEFRAME_OPTIONS}
              value={timeframe}
              onChange={(e) => setTimeframe(e.target.value)}
            />
            <SelectField
              id="renewal-category"
              label={<span className="sr-only">Category</span>}
              className="renewal-controls__select"
              options={CATEGORY_OPTIONS}
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            />
            <SelectField
              id="renewal-sort"
              label={<span className="sr-only">Sort by</span>}
              className="renewal-controls__select"
              options={SORT_OPTIONS}
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            />
          </div>
        </div>

        <div className="renewal-controls__footer">
          <p className="renewal-controls__count" aria-live="polite" aria-atomic="true">
            Showing <strong>{filtered.length}</strong> of <strong>{activeOnly.length}</strong> active subscription{activeOnly.length !== 1 ? 's' : ''}
          </p>
          {hasFilters && (
            <button type="button" className="renewal-controls__clear" onClick={clearFilters}>
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Renewal list */}
      {renderGroups()}

      {/* Quick link to analytics */}
      <div style={{ marginTop: 'var(--space-5)', paddingTop: 'var(--space-4)', borderTop: '1px solid var(--color-border)' }}>
        <Link
          to="/analytics"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: 'var(--font-size-sm)', color: 'var(--color-accent)', fontWeight: 500, textDecoration: 'none' }}
        >
          View spending analytics <ArrowRight size={13} strokeWidth={2} aria-hidden="true" />
        </Link>
      </div>

      {/* Mark-as-renewed confirmation dialog */}
      {pendingRenewal && (
        <ConfirmationDialog
          isOpen={!!pendingRenewal}
          title={`Mark ${pendingRenewal.name} as renewed?`}
          description={`This updates the renewal schedule in SubTrack only — it does not process any payment.\n\n${confirmDescription}`}
          confirmLabel="Mark as renewed"
          cancelLabel="Cancel"
          onConfirm={confirmRenewal}
          onCancel={cancelRenewal}
          isLoading={isRenewing}
        />
      )}

      {/* Toast feedback */}
      {toast && (
        <div
          style={{ position: 'fixed', bottom: 'var(--space-6)', right: 'var(--space-6)', zIndex: 'var(--z-toast)' }}
          aria-live="polite"
        >
          <ToastNotification
            message={toast.message}
            type={toast.type}
            onDismiss={() => setToast(null)}
          />
        </div>
      )}
    </div>
  )
}
