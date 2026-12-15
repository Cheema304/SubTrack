/**
 * AddSubscriptionPage — Route: /subscriptions/new
 * Manu (CIHE250963)
 */

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSubscriptions } from '../context/SubscriptionContext'
import { PageHeader } from '../components/ui/PageHeader'
import { SubscriptionForm } from '../features/subscriptions/SubscriptionForm'

export default function AddSubscriptionPage() {
  const navigate = useNavigate()
  const { addSubscription } = useSubscriptions()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)

  async function handleSubmit(values) {
    setIsSubmitting(true)
    setSubmitError(null)
    try {
      addSubscription(values)
      navigate('/subscriptions', { state: { toast: `${values.name} added successfully.` } })
    } catch (err) {
      setSubmitError(err.message || 'Could not add subscription. Please try again.')
      setIsSubmitting(false)
    }
  }

  return (
    <div>
      <PageHeader
        title="Add subscription"
        description="Add a new recurring subscription to track its costs and renewal date."
      />
      <SubscriptionForm
        isEditing={false}
        onSubmit={handleSubmit}
        onCancel={() => navigate('/subscriptions')}
        isSubmitting={isSubmitting}
        submitError={submitError}
      />
    </div>
  )
}
