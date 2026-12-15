/**
 * SubscriptionDetailsPage — Route: /subscriptions/:id
 * Manu (CIHE250963)
 */

import { useState, useEffect } from 'react'
import { useParams, useNavigate, useLocation, Link } from 'react-router-dom'
import { Edit2, Trash2, ChevronLeft, ExternalLink, PauseCircle, PlayCircle, XCircle } from 'lucide-react'
import { useSubscriptions } from '../context/SubscriptionContext'
import { LoadingState } from '../components/feedback/LoadingState'
import { ErrorState } from '../components/feedback/ErrorState'
import { StatusIndicator } from '../components/ui/StatusIndicator'
import { Button } from '../components/ui/Button'
import { ConfirmationDialog } from '../components/ui/ConfirmationDialog'
import { ToastNotification } from '../components/feedback/ToastNotification'
import { formatCurrency } from '../utils/currency'
import { formatDate, formatISODate, formatRelativeRenewal, daysUntilRenewal } from '../utils/dates'
import { monthlyEquivalentCost, annualCost } from '../utils/subscriptionCalculations'
import { BILLING_FREQUENCY_LABELS } from '../constants/subscription'
import '../features/subscriptions/subscriptions.css'

export default function SubscriptionDetailsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { subscriptions, loading, error, retryLoad, deleteSubscription, setSubscriptionStatus } = useSubscriptions()

  const [dialog, setDialog] = useState(null) // 'delete' | 'pause' | 'cancel' | 'reactivate'
  const [isActing, setIsActing] = useState(false)
  const [toast, setToast] = useState(null)

  // Pick up toast passed via navigation state (from edit/add success)
  useEffect(() => {
    if (location.state?.toast) {
      setToast({ message: location.state.toast, type: 'success' })
      window.history.replaceState({}, '')
    }
  }, [location.state])

  if (loading) return <LoadingState message="Loading subscription…" />
  if (error) return <ErrorState title="Could not load data" message={error} onRetry={retryLoad} />

  const sub = subscriptions.find((s) => s.id === id)
  if (!sub) {
    return (
      <div>
        <Link to="/subscriptions" className="sub-details__back">
          <ChevronLeft size={15} strokeWidth={2} aria-hidden="true" /> My subscriptions
        </Link>
        <ErrorState
          title="Subscription not found"
          message="This subscription may have been deleted or the link is incorrect."
        />
      </div>
    )
  }

  const monthly = monthlyEquivalentCost(sub)
  const annual = annualCost(sub)
  const days = daysUntilRenewal(sub.nextRenewalDate)
  const isActive = sub.status === 'active'
  const isPaused = sub.status === 'paused'
  const isCancelled = sub.status === 'cancelled'

  // ── Action handlers ──────────────────────────────────────────────

  async function handleDelete() {
    setIsActing(true)
    try {
      deleteSubscription(sub.id)
      navigate('/subscriptions', { state: { toast: `${sub.name} deleted.` } })
    } catch {
      setToast({ message: 'Could not delete subscription. Please try again.', type: 'error' })
      setIsActing(false)
      setDialog(null)
    }
  }

  async function handleStatusChange(newStatus) {
    setIsActing(true)
    try {
      setSubscriptionStatus(sub.id, newStatus)
      const labels = { active: 'reactivated', paused: 'paused', cancelled: 'cancelled' }
      setToast({ message: `${sub.name} ${labels[newStatus]}.`, type: 'success' })
    } catch {
      setToast({ message: 'Could not update status. Please try again.', type: 'error' })
    } finally {
      setIsActing(false)
      setDialog(null)
    }
  }

  // ── Dialog config ────────────────────────────────────────────────

  const dialogConfig = {
    delete: {
      title: `Delete ${sub.name}?`,
      description: `This permanently removes the subscription from SubTrack. This action cannot be undone.`,
      confirmLabel: 'Delete',
      destructive: true,
      onConfirm: handleDelete,
    },
    pause: {
      title: `Pause ${sub.name}?`,
      description: `This subscription will be excluded from active expenditure and upcoming renewals. You can reactivate it at any time.`,
      confirmLabel: 'Pause',
      onConfirm: () => handleStatusChange('paused'),
    },
    cancel: {
      title: `Cancel ${sub.name}?`,
      description: `This marks the subscription as cancelled in SubTrack only. It does not cancel the actual service. You can reactivate it later.`,
      confirmLabel: 'Mark as cancelled',
      destructive: true,
      onConfirm: () => handleStatusChange('cancelled'),
    },
    reactivate: {
      title: `Reactivate ${sub.name}?`,
      description: `This restores the subscription to active status and includes it in expenditure calculations and upcoming renewals.`,
      confirmLabel: 'Reactivate',
      onConfirm: () => handleStatusChange('active'),
    },
  }

  const activeDialog = dialog ? dialogConfig[dialog] : null

  return (
    <div className="sub-details">
      {/* Back link */}
      <Link to="/subscriptions" className="sub-details__back">
        <ChevronLeft size={15} strokeWidth={2} aria-hidden="true" /> My subscriptions
      </Link>

      {/* Header */}
      <div className="sub-details__header">
        <div className="sub-details__title-block">
          <h1 className="sub-details__name">{sub.name}</h1>
          <StatusIndicator status={sub.status} />
        </div>
        <div className="sub-details__header-actions">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => navigate(`/subscriptions/${sub.id}/edit`)}
            aria-label={`Edit ${sub.name}`}
          >
            <Edit2 size={14} strokeWidth={2} aria-hidden="true" /> Edit
          </Button>
          {isActive && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setDialog('pause')}
              aria-label={`Pause ${sub.name}`}
            >
              <PauseCircle size={14} strokeWidth={2} aria-hidden="true" /> Pause
            </Button>
          )}
          {(isPaused || isCancelled) && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setDialog('reactivate')}
              aria-label={`Reactivate ${sub.name}`}
            >
              <PlayCircle size={14} strokeWidth={2} aria-hidden="true" /> Reactivate
            </Button>
          )}
          {!isCancelled && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setDialog('cancel')}
              aria-label={`Cancel ${sub.name}`}
            >
              <XCircle size={14} strokeWidth={2} aria-hidden="true" /> Cancel
            </Button>
          )}
          <Button
            variant="destructive"
            size="sm"
            onClick={() => setDialog('delete')}
            aria-label={`Delete ${sub.name}`}
          >
            <Trash2 size={14} strokeWidth={2} aria-hidden="true" /> Delete
          </Button>
        </div>
      </div>

      {/* Paused / cancelled warning */}
      {!isActive && (
        <p className="sub-details__status-warning" role="status">
          {isPaused
            ? 'This subscription is paused and excluded from active expenditure and upcoming renewals.'
            : 'This subscription is cancelled and excluded from active expenditure and upcoming renewals.'}
        </p>
      )}

      {/* Billing section */}
      <div className="sub-details__section">
        <h2 className="sub-details__section-title">Billing</h2>
        <div className="sub-details__grid">
          <div className="sub-details__field">
            <p className="sub-details__field-label">Billing amount</p>
            <p className="sub-details__field-value sub-details__field-value--large">
              {formatCurrency(sub.price)}
            </p>
            <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-muted)', marginTop: '2px' }}>
              {BILLING_FREQUENCY_LABELS[sub.billingFrequency] ?? sub.billingFrequency}
            </p>
          </div>
          <div className="sub-details__field">
            <p className="sub-details__field-label">Monthly equivalent (est.)</p>
            <p className="sub-details__field-value sub-details__field-value--large">{formatCurrency(monthly)}</p>
          </div>
          <div className="sub-details__field">
            <p className="sub-details__field-label">Annual equivalent (est.)</p>
            <p className="sub-details__field-value">{formatCurrency(annual)}</p>
          </div>
          <div className="sub-details__field">
            <p className="sub-details__field-label">Category</p>
            <p className="sub-details__field-value">{sub.category}</p>
          </div>
        </div>
      </div>

      {/* Renewal section */}
      <div className="sub-details__section">
        <h2 className="sub-details__section-title">Renewal</h2>
        <div className="sub-details__grid">
          <div className="sub-details__field">
            <p className="sub-details__field-label">Next renewal date</p>
            <p className="sub-details__field-value">{formatDate(sub.nextRenewalDate)}</p>
          </div>
          <div className="sub-details__field">
            <p className="sub-details__field-label">Status</p>
            <p className="sub-details__field-value">
              {days === null
                ? 'Unknown'
                : days < 0
                ? <span style={{ color: 'var(--color-error)', fontWeight: 500 }}>{formatRelativeRenewal(sub.nextRenewalDate)}</span>
                : formatRelativeRenewal(sub.nextRenewalDate)}
            </p>
          </div>
        </div>
      </div>

      {/* Additional section */}
      <div className="sub-details__section">
        <h2 className="sub-details__section-title">Details</h2>
        <div className="sub-details__grid">
          {sub.website && (
            <div className="sub-details__field">
              <p className="sub-details__field-label">Website</p>
              <a
                href={sub.website}
                target="_blank"
                rel="noopener noreferrer"
                className="sub-details__website-link sub-details__field-value"
              >
                {sub.website} <ExternalLink size={12} strokeWidth={2} aria-label="(opens in new tab)" />
              </a>
            </div>
          )}
          <div className="sub-details__field">
            <p className="sub-details__field-label">Added</p>
            <p className="sub-details__field-value">{formatISODate(sub.createdAt)}</p>
          </div>
          <div className="sub-details__field">
            <p className="sub-details__field-label">Last updated</p>
            <p className="sub-details__field-value">{formatISODate(sub.updatedAt)}</p>
          </div>
          {sub.notes && (
            <div className="sub-details__field" style={{ gridColumn: '1 / -1' }}>
              <p className="sub-details__field-label">Notes</p>
              <p className="sub-details__notes">{sub.notes}</p>
            </div>
          )}
        </div>
      </div>

      {/* Confirmation dialog */}
      {activeDialog && (
        <ConfirmationDialog
          isOpen={!!dialog}
          title={activeDialog.title}
          description={activeDialog.description}
          confirmLabel={activeDialog.confirmLabel}
          cancelLabel="Cancel"
          destructive={activeDialog.destructive}
          onConfirm={activeDialog.onConfirm}
          onCancel={() => !isActing && setDialog(null)}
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
