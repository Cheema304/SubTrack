/**
 * AnalyticsPage — Route: /analytics
 * Shows spending breakdown, distribution charts, ranked subscriptions, and category table.
 * Uses local React state for view mode (monthly/annual) and category filter.
 */

import { useState } from 'react'
import { useSubscriptions } from '../context/SubscriptionContext'
import { PageHeader } from '../components/ui/PageHeader'
import { SummaryCard } from '../components/ui/SummaryCard'
import { SectionHeader } from '../components/ui/SectionHeader'
import { LoadingState } from '../components/feedback/LoadingState'
import { ErrorState } from '../components/feedback/ErrorState'
import { EmptyState } from '../components/feedback/EmptyState'
import { CategoryBarChart } from '../features/analytics/CategoryBarChart'
import { CategoryDonutChart } from '../features/analytics/CategoryDonutChart'
import { TopSubscriptionsTable } from '../features/analytics/TopSubscriptionsTable'
import { CategoryBreakdownTable } from '../features/analytics/CategoryBreakdownTable'
import { BarChart2 } from 'lucide-react'
import {
  totalMonthlySpend,
  totalAnnualSpend,
  activeCount,
  averageMonthlySpendPerSubscription,
  highestMonthlySubscription,
  spendByCategoryWithPercentages,
} from '../utils/subscriptionCalculations'
import { formatCurrency } from '../utils/currency'
import './AnalyticsPage.css'

export default function AnalyticsPage() {
  const { subscriptions, loading, error, retryLoad } = useSubscriptions()

  // Local state for view toggle and category filter
  const [viewMode, setViewMode] = useState('monthly') // 'monthly' | 'annual'
  const [selectedCategory, setSelectedCategory] = useState(null)

  if (loading) {
    return <LoadingState message="Loading analytics…" />
  }

  if (error) {
    return (
      <ErrorState
        title="Could not load subscription data"
        message={error}
        onRetry={retryLoad}
      />
    )
  }

  const hasActive = activeCount(subscriptions) > 0
  const monthly = totalMonthlySpend(subscriptions)
  const annual = totalAnnualSpend(subscriptions)
  const avg = averageMonthlySpendPerSubscription(subscriptions)
  const highest = highestMonthlySubscription(subscriptions)
  const categoryData = spendByCategoryWithPercentages(subscriptions)

  const handleCategorySelect = (cat) => {
    setSelectedCategory((prev) => (prev === cat ? null : cat))
  }

  const handleResetFilter = () => setSelectedCategory(null)

  return (
    <div className="analytics">
      <PageHeader
        title="Spending Analytics"
        description="Understand how your recurring expenses are distributed."
      />

      {/* Summary metrics */}
      <section className="analytics__metrics" aria-label="Analytics summary">
        <SummaryCard
          label="Est. monthly spend"
          value={formatCurrency(monthly)}
          subLabel="Active subscriptions (est.)"
        />
        <SummaryCard
          label="Est. annual spend"
          value={formatCurrency(annual)}
          subLabel="Active subscriptions (est.)"
        />
        <SummaryCard
          label="Avg. per subscription"
          value={hasActive ? formatCurrency(avg) : '—'}
          subLabel="Monthly equivalent"
        />
        <SummaryCard
          label="Highest monthly cost"
          value={highest ? formatCurrency(highest.monthly) : '—'}
          subLabel={highest ? highest.name : 'No active subscriptions'}
          accent={!!highest}
        />
      </section>

      {!hasActive ? (
        <div className="analytics__empty">
          <EmptyState
            icon={<BarChart2 size={30} strokeWidth={1.5} />}
            title="No active subscriptions"
            message="Add or activate subscriptions to see spending analytics."
          />
        </div>
      ) : (
        <div className="analytics__content">

          {/* View toggle + filter controls */}
          <div className="analytics__controls" role="group" aria-label="Analytics controls">
            <div className="analytics__view-toggle" role="group" aria-label="View mode">
              <button
                type="button"
                className={`analytics__toggle-btn ${viewMode === 'monthly' ? 'analytics__toggle-btn--active' : ''}`}
                onClick={() => setViewMode('monthly')}
                aria-pressed={viewMode === 'monthly'}
              >
                Monthly
              </button>
              <button
                type="button"
                className={`analytics__toggle-btn ${viewMode === 'annual' ? 'analytics__toggle-btn--active' : ''}`}
                onClick={() => setViewMode('annual')}
                aria-pressed={viewMode === 'annual'}
              >
                Annual
              </button>
            </div>

            {selectedCategory && (
              <div className="analytics__filter-info" role="status" aria-live="polite">
                <span className="analytics__filter-label">
                  Filtered: <strong>{selectedCategory}</strong>
                </span>
                <button
                  type="button"
                  className="analytics__filter-clear"
                  onClick={handleResetFilter}
                  aria-label="Clear category filter"
                >
                  Clear filter
                </button>
              </div>
            )}
          </div>

          {/* Bar chart + donut chart row */}
          <div className="analytics__chart-row">
            <section className="analytics__panel" aria-labelledby="bar-chart-heading">
              <SectionHeader
                title={`${viewMode === 'annual' ? 'Annual' : 'Monthly'} spending by category`}
                as="h2"
              />
              <CategoryBarChart
                data={categoryData}
                viewMode={viewMode}
                selectedCategory={selectedCategory}
              />
            </section>

            <section className="analytics__panel" aria-labelledby="donut-heading">
              <SectionHeader title="Expenditure distribution" as="h2" />
              <CategoryDonutChart data={categoryData} viewMode={viewMode} />
            </section>
          </div>

          {/* Top subscriptions table */}
          <section className="analytics__panel" aria-labelledby="top-subs-heading">
            <SectionHeader
              title="Subscriptions by cost"
              as="h2"
              action={
                selectedCategory ? (
                  <span className="analytics__section-filter">
                    Showing: {selectedCategory}
                  </span>
                ) : null
              }
            />
            <p className="analytics__table-note">
              Ranked by estimated monthly equivalent. All amounts are estimates based on billing
              frequency.
            </p>
            <TopSubscriptionsTable
              subscriptions={subscriptions}
              selectedCategory={selectedCategory}
            />
          </section>

          {/* Category breakdown data table */}
          <section className="analytics__panel" aria-labelledby="breakdown-heading">
            <SectionHeader
              title="Category breakdown"
              as="h2"
              action={
                selectedCategory ? (
                  <button
                    type="button"
                    className="analytics__filter-clear analytics__filter-clear--inline"
                    onClick={handleResetFilter}
                  >
                    Clear filter
                  </button>
                ) : null
              }
            />
            <p className="analytics__table-note">
              Select a row to filter the charts and subscription table above.
            </p>
            <CategoryBreakdownTable
              data={categoryData}
              viewMode={viewMode}
              onCategorySelect={handleCategorySelect}
              selectedCategory={selectedCategory}
            />
          </section>
        </div>
      )}
    </div>
  )
}
