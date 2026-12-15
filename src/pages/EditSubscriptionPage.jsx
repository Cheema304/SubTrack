/**
 * EditSubscriptionPage — Route: /subscriptions/:id/edit
 * Manu (CIHE250963)
 */

import { useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { ChevronLeft } from 'lucide-react'
import { useSubscriptions } from '../context/SubscriptionContext'
import { PageHeader } from '../components/ui/PageHeader'
import { LoadingState } from '../components/feedback/LoadingState'
import { ErrorState } from '../components/feedback/ErrorState'
import { SubscriptionForm } from '../features/subscriptions/SubscriptionForm'

export default function EditSubscriptionPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { subscriptions, loading, error, retryLoad, updateSubscription } = useSubscriptions()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)

  if (loading) return <LoadingState message="Loading subscription…" />
  if (error) return <ErrorState title="Could not load data" message={error} onRetry={retryLoad} />

  const subscription = subscriptions.find((s) => s.id === id)
  if (!subscription) {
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

  const initialValues = {
    name: subscription.name,
    category: subscription.category,
    price: String(subscription.price),
    billingFrequency: subscription.billingFrequency,
    nextRenewalDate: subscription.nextRenewalDate,
    status: subscription.status,
    website: subscription.website || '',
    notes: subscription.notes || '',
  }

  async function handleSubmit(values) {
    setIsSubmitting(true)
    setSubmitError(null)
    try {
      updateSubscription(id, values)
      navigate(`/subscriptions/${id}`, { state: { toast: `${values.name} updated successfully.` } })
    } catch (err) {
      setSubmitError(err.message || 'Could not save changes. Please try again.')
      setIsSubmitting(false)
    }
  }

  return (
    <div>
      <Link to={`/subscriptions/${id}`} className="sub-details__back">
        <ChevronLeft size={15} strokeWidth={2} aria-hidden="true" /> Back to details
      </Link>
      <PageHeader
        title={`Edit ${subscription.name}`}
        description="Update the subscription details below."
      />
      <SubscriptionForm
        initialValues={initialValues}
        isEditing={true}
        onSubmit={handleSubmit}
        onCancel={() => navigate(`/subscriptions/${id}`)}
        isSubmitting={isSubmitting}
        submitError={submitError}
      />
    </div>
  )
}
