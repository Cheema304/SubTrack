/**
 * SubscriptionsPage — Route: /subscriptions
 * Manu (CIHE250963)
 */

import { useState, useMemo, useCallback, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Plus, Edit2, Trash2, PauseCircle, PlayCircle, XCircle, Eye } from 'lucide-react'
import { useSubscriptions } from '../context/SubscriptionContext'
import { usePreferences } from '../context/PreferencesContext'
import { PageHeader } from '../components/ui/PageHeader'
import { SummaryCard } from '../components/ui/SummaryCard'
import { SearchInput } from '../components/ui/SearchInput'
import { SelectField } from '../components/ui/SelectField'
import { Button } from '../components/ui/Button'
import { IconButton } from '../components/ui/IconButton'
import { StatusIndicator } from '../components/ui/StatusIndicator'
import { ConfirmationDialog } from '../components/ui/ConfirmationDialog'
import { ToastNotification } from '../components/feedback/ToastNotification'
import { LoadingState } from '../components/feedback/LoadingState'
import { ErrorState } from '../components/feedback/ErrorState'
import { EmptyState } from '../components/feedback/EmptyState'
import { formatCurrency } from '../utils/currency'
import { formatDate, formatRelativeRenewal } from '../utils/dates'
import { monthlyEquivalentCost } from '../utils/subscriptionCalculations'
import {
  CATEGORIES,
  STATUSES,
  BILLING_FREQUENCIES,
  BILLING_FREQUENCY_LABELS,
  STATUS_LABELS,
} from '../constants/subscription'
import { applyFilters, applySortKey, prefSortToSortKey } from '../features/subscriptions/subscriptionFilters'
import '../features/subscriptions/subscriptions.css'

// ── Filter/sort option sets ──────────────────────────────────────

const CATEGORY_FILTER_OPTIONS = [
  { value: '', label: 'All categories' },
  ...CATEGORIES.map((c) => ({ value: c, label: c })),
]

const STATUS_FILTER_OPTIONS = [
  { value: '', label: 'All statuses' },
  ...STATUSES.map((s) => ({ value: s, label: STATUS_LABELS[s] })),
]

const FREQUENCY_FILTER_OPTIONS = [
  { value: '', label: 'All frequencies' },
  ...BILLING_FREQUENCIES.map((f) => ({ value: f, label: BILLING_FREQUENCY_LABELS[f] })),
]

const SORT_OPTIONS = [
  { value: 'renewal-asc', label: 'Renewal date: earliest first' },
  { value: 'renewal-desc', label: 'Renewal date: latest first' },
  { value: 'name-asc', label: 'Name: A–Z' },
  { value: 'name-desc', label: 'Name: Z–A' },
  { value: 'monthly-desc', label: 'Monthly cost: highest first' },
  { value: 'monthly-asc', label: 'Monthly cost: lowest first' },
  { value: 'recent', label: 'Recently added' },
]

// ── Status action configuration ──────────────────────────────────

function getStatusActions(status) {
  const actions = []
  if (status === 'active') {
    actions.push({ key: 'pause', label: 'Pause', icon: PauseCircle })
    actions.push({ key: 'cancel', label: 'Cancel', icon: XCircle })
  }
  if (status === 'paused') {
    actions.push({ key: 'reactivate', label: 'Reactivate', icon: PlayCircle })
    actions.push({ key: 'cancel', label: 'Cancel', icon: XCircle })
  }
  if (status === 'cancelled') {
    actions.push({ key: 'reactivate', label: 'Reactivate', icon: PlayCircle })
  }
  return actions
}

export default function SubscriptionsPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { subscriptions, loading, error, retryLoad, deleteSubscription, setSubscriptionStatus } = useSubscriptions()
  const { preferences } = usePreferences()

  // Local UI state
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [status, setStatus] = useState('')
  const [frequency, setFrequency] = useState('')
  const [sort, setSort] = useState(() => prefSortToSortKey(preferences.defaultSort))

  const [pendingAction, setPendingAction] = useState(null) // { type, sub }
  const [isActing, setIsActing] = useState(false)
  const [toast, setToast] = useState(null)

  // Pick up toast from navigation state (e.g. after add/delete)
  useEffect(() => {
    if (location.state?.toast) {
      setToast({ message: location.state.toast, type: 'success' })
      window.history.replaceState({}, '')
    }
  }, [location.state])

  // Update default sort when preferences change
  useEffect(() => {
    setSort(prefSortToSortKey(preferences.defaultSort))
  }, [preferences.defaultSort])

  // ── Summary counts ───────────────────────────────────────────────

  const totalCount = subscriptions.length
  const activeCount = useMemo(() => subscriptions.filter((s) => s.status === 'active').length, [subscriptions])
  const pausedCount = useMemo(() => subscriptions.filter((s) => s.status === 'paused').length, [subscriptions])
  const cancelledCount = useMemo(() => subscriptions.filter((s) => s.status === 'cancelled').length, [subscriptions])

  // ── Filtered + sorted list ───────────────────────────────────────

  const filtered = useMemo(() => {
    const afterFilters = applyFilters(subscriptions, { search, category, status, frequency })
    return applySortKey(afterFilters, sort)
  }, [subscriptions, search, category, status, frequency, sort])

  const hasFilters = !!(search || category || status || frequency)

  const clearFilters = useCallback(() => {
    setSearch('')
    setCategory('')
    setStatus('')
    setFrequency('')
  }, [])

  // ── Actions ──────────────────────────────────────────────────────

  async function handleConfirmAction() {
    if (!pendingAction || isActing) return
    setIsActing(true)
    const { type, sub } = pendingAction
    try {
      if (type === 'delete') {
        deleteSubscription(sub.id)
        setToast({ message: `${sub.name} deleted.`, type: 'success' })
      } else {
        const statusMap = { reactivate: 'active', pause: 'paused', cancel: 'cancelled' }
        const newStatus = statusMap[type]
        setSubscriptionStatus(sub.id, newStatus)
        const verbs = { active: 'reactivated', paused: 'paused', cancelled: 'cancelled' }
        setToast({ message: `${sub.name} ${verbs[newStatus]}.`, type: 'success' })
      }
      setPendingAction(null)
    } catch {
      setToast({ message: 'Could not complete action. Please try again.', type: 'error' })
    } finally {
      setIsActing(false)
    }
  }

  // ── Dialog config ────────────────────────────────────────────────

  const dialogConfig = pendingAction && {
    delete: {
      title: `Delete ${pendingAction.sub.name}?`,
      description: 'This permanently removes the subscription from SubTrack. This action cannot be undone.',
      confirmLabel: 'Delete',
      destructive: true,
    },
    pause: {
      title: `Pause ${pendingAction.sub.name}?`,
      description: 'This subscription will be excluded from active expenditure and upcoming renewals. You can reactivate it at any time.',
      confirmLabel: 'Pause',
      destructive: false,
    },
    cancel: {
      title: `Cancel ${pendingAction.sub.name}?`,
      description: 'This marks the subscription as cancelled in SubTrack only. It does not cancel the actual service.',
      confirmLabel: 'Mark as cancelled',
      destructive: true,
    },
    reactivate: {
      title: `Reactivate ${pendingAction.sub.name}?`,
      description: 'This restores the subscription to active status and includes it in expenditure calculations.',
      confirmLabel: 'Reactivate',
      destructive: false,
    },
  }[pendingAction?.type]

  // ── Render guards ────────────────────────────────────────────────

  if (loading) return <LoadingState message="Loading subscriptions…" />
  if (error) return <ErrorState title="Could not load subscriptions" message={error} onRetry={retryLoad} />

  // ── Row rendering ────────────────────────────────────────────────

  const renderTable = (items) => (
    <div className="sub-table-wrap" role="region" aria-label="Subscriptions list">
      <table className="sub-table">
        <thead>
          <tr>
            <th scope="col">Name</th>
            <th scope="col">Category</th>
            <th scope="col">Amount</th>
            <th scope="col">Billing</th>
            <th scope="col" className="sub-table__th--right">Monthly est.</th>
            <th scope="col">Next renewal</th>
            <th scope="col">Status</th>
            <th scope="col"><span className="sr-only">Actions</span></th>
          </tr>
        </thead>
        <tbody>
          {items.map((sub) => {
            const statusActions = getStatusActions(sub.status)
            return (
              <tr key={sub.id}>
                <td>
                  <Link to={`/subscriptions/${sub.id}`} className="sub-table__name-link">
                    {sub.name}
                  </Link>
                </td>
                <td className="sub-table__td--secondary">{sub.category}</td>
                <td className="sub-table__td--mono">{formatCurrency(sub.price)}</td>
                <td className="sub-table__td--secondary">
                  {BILLING_FREQUENCY_LABELS[sub.billingFrequency] ?? sub.billingFrequency}
                </td>
                <td className="sub-table__td--right sub-table__td--mono">
                  {formatCurrency(monthlyEquivalentCost(sub))}
                </td>
                <td>
                  <div style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text)' }}>
                    {formatDate(sub.nextRenewalDate)}
                  </div>
                  <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)' }}>
                    {formatRelativeRenewal(sub.nextRenewalDate)}
                  </div>
                </td>
                <td><StatusIndicator status={sub.status} /></td>
                <td className="sub-table__td--actions">
                  <div className="sub-actions">
                    <IconButton
                      label={`View ${sub.name}`}
                      size="sm"
                      onClick={() => navigate(`/subscriptions/${sub.id}`)}
                    >
                      <Eye size={14} strokeWidth={2} />
                    </IconButton>
                    <IconButton
                      label={`Edit ${sub.name}`}
                      size="sm"
                      onClick={() => navigate(`/subscriptions/${sub.id}/edit`)}
                    >
                      <Edit2 size={14} strokeWidth={2} />
                    </IconButton>
                    {statusActions.map(({ key, label, icon: Icon }) => (
                      <IconButton
                        key={key}
                        label={`${label} ${sub.name}`}
                        size="sm"
                        variant={key === 'cancel' ? 'destructive' : 'ghost'}
                        onClick={() => setPendingAction({ type: key, sub })}
                      >
                        <Icon size={14} strokeWidth={2} />
                      </IconButton>
                    ))}
                    <IconButton
                      label={`Delete ${sub.name}`}
                      size="sm"
                      variant="destructive"
                      onClick={() => setPendingAction({ type: 'delete', sub })}
                    >
                      <Trash2 size={14} strokeWidth={2} />
                    </IconButton>
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )

  const renderMobileList = (items) => (
    <ul className="sub-mobile-list" aria-label="Subscriptions list">
      {items.map((sub) => {
        const statusActions = getStatusActions(sub.status)
        return (
          <li key={sub.id} className="sub-mobile-item">
            <div className="sub-mobile-item__row">
              <Link to={`/subscriptions/${sub.id}`} className="sub-mobile-item__name">
                {sub.name}
              </Link>
              <span className="sub-mobile-item__amount">{formatCurrency(sub.price)}</span>
            </div>
            <div className="sub-mobile-item__meta">
              {sub.category} · {BILLING_FREQUENCY_LABELS[sub.billingFrequency]} · {formatCurrency(monthlyEquivalentCost(sub))}/mo est.
            </div>
            <div className="sub-mobile-item__footer">
              <div>
                <div style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
                  {formatDate(sub.nextRenewalDate)}
                </div>
                <StatusIndicator status={sub.status} />
              </div>
              <div className="sub-actions">
                <IconButton label={`Edit ${sub.name}`} size="sm" onClick={() => navigate(`/subscriptions/${sub.id}/edit`)}>
                  <Edit2 size={14} strokeWidth={2} />
                </IconButton>
                {statusActions.map(({ key, label, icon: Icon }) => (
                  <IconButton
                    key={key}
                    label={`${label} ${sub.name}`}
                    size="sm"
                    variant={key === 'cancel' ? 'destructive' : 'ghost'}
                    onClick={() => setPendingAction({ type: key, sub })}
                  >
                    <Icon size={14} strokeWidth={2} />
                  </IconButton>
                ))}
                <IconButton label={`Delete ${sub.name}`} size="sm" variant="destructive" onClick={() => setPendingAction({ type: 'delete', sub })}>
                  <Trash2 size={14} strokeWidth={2} />
                </IconButton>
              </div>
            </div>
          </li>
        )
      })}
    </ul>
  )

  // ── Main render ──────────────────────────────────────────────────

  return (
    <div>
      <PageHeader
        title="My subscriptions"
        description="Manage all your recurring subscriptions in one place."
        actions={
          <Link to="/subscriptions/new" className="btn btn--primary btn--md">
            <Plus size={15} strokeWidth={2} aria-hidden="true" /> Add subscription
          </Link>
        }
      />

      {/* Summary strip */}
      <section className="sub-summary" aria-label="Subscription summary">
        <SummaryCard label="Total" value={totalCount} />
        <SummaryCard label="Active" value={activeCount} />
        <SummaryCard label="Paused" value={pausedCount} />
        <SummaryCard label="Cancelled" value={cancelledCount} />
      </section>

      {subscriptions.length === 0 ? (
        <EmptyState
          title="No subscriptions yet"
          message="Add your first subscription to start tracking your recurring expenses."
          action={
            <Link to="/subscriptions/new" className="btn btn--primary btn--md">
              <Plus size={16} strokeWidth={2} aria-hidden="true" /> Add subscription
            </Link>
          }
        />
      ) : (
        <>
          {/* Controls */}
          <div className="sub-controls">
            <div className="sub-controls__row">
              <div className="sub-controls__search">
                <SearchInput
                  id="sub-search"
                  label="Search subscriptions"
                  placeholder="Search by name…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onClear={() => setSearch('')}
                />
              </div>
              <div className="sub-controls__selects">
                <SelectField
                  id="sub-filter-category"
                  label={<span className="sr-only">Category</span>}
                  className="sub-controls__select"
                  options={CATEGORY_FILTER_OPTIONS}
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                />
                <SelectField
                  id="sub-filter-status"
                  label={<span className="sr-only">Status</span>}
                  className="sub-controls__select"
                  options={STATUS_FILTER_OPTIONS}
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                />
                <SelectField
                  id="sub-filter-frequency"
                  label={<span className="sr-only">Billing frequency</span>}
                  className="sub-controls__select"
                  options={FREQUENCY_FILTER_OPTIONS}
                  value={frequency}
                  onChange={(e) => setFrequency(e.target.value)}
                />
                <SelectField
                  id="sub-sort"
                  label={<span className="sr-only">Sort by</span>}
                  className="sub-controls__select"
                  options={SORT_OPTIONS}
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                />
              </div>
            </div>
            <div className="sub-controls__footer">
              <p className="sub-controls__count" aria-live="polite" aria-atomic="true">
                Showing <strong>{filtered.length}</strong> of <strong>{subscriptions.length}</strong> subscription{subscriptions.length !== 1 ? 's' : ''}
              </p>
              {hasFilters && (
                <button type="button" className="sub-controls__clear" onClick={clearFilters}>
                  Clear filters
                </button>
              )}
            </div>
          </div>

          {/* Results */}
          {filtered.length === 0 ? (
            <EmptyState
              title="No matching subscriptions"
              message="Try adjusting your search or filters."
              action={
                <Button variant="secondary" size="sm" onClick={clearFilters}>
                  Clear filters
                </Button>
              }
              inline
            />
          ) : (
            <>
              {renderTable(filtered)}
              {renderMobileList(filtered)}
            </>
          )}
        </>
      )}

      {/* Confirmation dialog */}
      {pendingAction && dialogConfig && (
        <ConfirmationDialog
          isOpen={!!pendingAction}
          title={dialogConfig.title}
          description={dialogConfig.description}
          confirmLabel={dialogConfig.confirmLabel}
          cancelLabel="Cancel"
          destructive={dialogConfig.destructive}
          onConfirm={handleConfirmAction}
          onCancel={() => !isActing && setPendingAction(null)}
          isLoading={isActing}
        />
      )}

      {/* Toast */}
      {toast && (
        <div style={{ position: 'fixed', bottom: 'var(--space-6)', right: 'var(--space-6)', zIndex: 'var(--z-toast)' }}>
          <ToastNotification message={toast.message} type={toast.type} onDismiss={() => setToast(null)} />
        </div>
      )}
    </div>
  )
}
