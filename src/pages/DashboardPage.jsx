/**
 * DashboardPage — Route: /
 * Provides an immediate overview of subscription expenditure and upcoming renewals.
 * All values are derived from shared subscription state — nothing is hard-coded.
 */

import { Link } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { useSubscriptions } from '../context/SubscriptionContext'
import { usePreferences } from '../context/PreferencesContext'
import { PageHeader } from '../components/ui/PageHeader'
import { SummaryCard } from '../components/ui/SummaryCard'
import { SectionHeader } from '../components/ui/SectionHeader'
import { Button } from '../components/ui/Button'
import { LoadingState } from '../components/feedback/LoadingState'
import { ErrorState } from '../components/feedback/ErrorState'
import { EmptyState } from '../components/feedback/EmptyState'
import { SpendingByCategoryChart } from '../features/dashboard/SpendingByCategoryChart'
import { UpcomingRenewalsPreview } from '../features/dashboard/UpcomingRenewalsPreview'
import { RecentSubscriptions } from '../features/dashboard/RecentSubscriptions'
import {
  totalMonthlySpend,
  totalAnnualSpend,
  activeCount,
  upcomingRenewalCount,
  spendByCategoryWithPercentages,
} from '../utils/subscriptionCalculations'
import { formatCurrency } from '../utils/currency'
import './DashboardPage.css'

export default function DashboardPage() {
  const { subscriptions, loading, error, retryLoad } = useSubscriptions()
  const { preferences } = usePreferences()
  const { reminderWindowDays } = preferences

  if (loading) {
    return <LoadingState message="Loading your subscriptions…" />
  }

  if (error) {
    return (
      <ErrorState
        title="Could not load subscriptions"
        message={error}
        onRetry={retryLoad}
      />
    )
  }

  // Derived metrics — calculated fresh from state on every render
  const monthly = totalMonthlySpend(subscriptions)
  const annual = totalAnnualSpend(subscriptions)
  const numActive = activeCount(subscriptions)
  const upcomingCount = upcomingRenewalCount(subscriptions, reminderWindowDays)
  const categoryData = spendByCategoryWithPercentages(subscriptions)

  const hasSubscriptions = subscriptions.length > 0
  const hasActive = numActive > 0

  const addButton = (
    <Button
      as={Link}
      variant="primary"
      size="sm"
      onClick={() => {}}
      aria-label="Add a new subscription"
    >
      <Plus size={15} strokeWidth={2} aria-hidden="true" />
      Add subscription
    </Button>
  )

  return (
    <div className="dashboard">
      <PageHeader
        title="Overview"
        description="Keep track of your subscriptions and recurring expenses."
        actions={
          <Link to="/subscriptions/new" className="dashboard__add-btn btn btn--primary btn--sm">
            <Plus size={15} strokeWidth={2} aria-hidden="true" />
            Add subscription
          </Link>
        }
      />

      {/* Summary metrics */}
      <section className="dashboard__metrics" aria-label="Spending summary">
        <SummaryCard
          label="Est. monthly spend"
          value={formatCurrency(monthly)}
          subLabel="Active subscriptions only"
        />
        <SummaryCard
          label="Est. annual spend"
          value={formatCurrency(annual)}
          subLabel="Active subscriptions only"
        />
        <SummaryCard
          label="Active subscriptions"
          value={numActive}
        />
        <SummaryCard
          label={`Renewals in ${reminderWindowDays} days`}
          value={upcomingCount}
          accent={upcomingCount > 0}
        />
      </section>

      {!hasSubscriptions ? (
        <div className="dashboard__empty">
          <EmptyState
            title="No subscriptions yet"
            message="Add your first subscription to start tracking your recurring expenses."
            action={
              <Link to="/subscriptions/new" className="btn btn--primary btn--md">
                <Plus size={16} strokeWidth={2} aria-hidden="true" />
                Add your first subscription
              </Link>
            }
          />
        </div>
      ) : (
        <div className="dashboard__content">
          {/* Two-column section: category chart + upcoming renewals */}
          <div className="dashboard__two-col">
            <section className="dashboard__panel" aria-labelledby="category-heading">
              <SectionHeader
                title="Spending by category"
                as="h2"
                action={
                  hasActive ? (
                    <Link to="/analytics" className="dashboard__section-link">
                      View analytics
                    </Link>
                  ) : null
                }
              />
              {hasActive ? (
                <SpendingByCategoryChart data={categoryData} />
              ) : (
                <p className="dashboard__muted">
                  No active subscriptions to display. Paused and cancelled records are excluded
                  from spending charts.
                </p>
              )}
            </section>

            <section className="dashboard__panel" aria-labelledby="renewals-heading">
              <SectionHeader
                title="Upcoming renewals"
                as="h2"
                action={
                  <Link to="/renewals" className="dashboard__section-link">
                    View all
                  </Link>
                }
              />
              <UpcomingRenewalsPreview
                subscriptions={subscriptions}
                reminderWindowDays={reminderWindowDays}
              />
            </section>
          </div>

          {/* Recent subscriptions full-width section */}
          <section className="dashboard__panel" aria-labelledby="recent-heading">
            <SectionHeader
              title="Recently added"
              as="h2"
              action={
                <Link to="/subscriptions" className="dashboard__section-link">
                  View all
                </Link>
              }
            />
            <RecentSubscriptions subscriptions={subscriptions} />
          </section>
        </div>
      )}

      {/* Hidden from visual display — used by button above */}
      <span style={{ display: 'none' }}>{addButton}</span>
    </div>
  )
}
