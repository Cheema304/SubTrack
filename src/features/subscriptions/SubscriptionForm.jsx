/**
 * SubscriptionForm — reusable form for creating and editing subscription records.
 * Used by both AddSubscriptionPage and EditSubscriptionPage.
 *
 * Props:
 *   initialValues  — object; existing values when editing (optional)
 *   isEditing      — boolean; relaxes date validation for existing records
 *   onSubmit       — async function(values); called with cleaned values
 *   onCancel       — function(); navigates away without saving
 *   isSubmitting   — boolean; disables form while saving
 *   submitError    — string|null; error from the shared state operation
 */

import { useState, useEffect } from 'react'
import { InputField } from '../../components/ui/InputField'
import { SelectField } from '../../components/ui/SelectField'
import { Button } from '../../components/ui/Button'
import {
  CATEGORY_OPTIONS,
  BILLING_FREQUENCY_OPTIONS,
  STATUS_OPTIONS,
} from '../../constants/subscription'
import { validateSubscription } from './subscriptionValidation'
import { annualCost, monthlyEquivalentCost } from '../../utils/subscriptionCalculations'
import { formatCurrency } from '../../utils/currency'
import { todayDateString } from '../../utils/dates'
import './subscriptions.css'

const DEFAULT_VALUES = {
  name: '',
  category: 'Entertainment',
  price: '',
  billingFrequency: 'monthly',
  nextRenewalDate: '',
  status: 'active',
  website: '',
  notes: '',
}

export function SubscriptionForm({
  initialValues,
  isEditing = false,
  onSubmit,
  onCancel,
  isSubmitting = false,
  submitError = null,
}) {
  const [values, setValues] = useState({ ...DEFAULT_VALUES, ...initialValues })
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})

  // Keep values in sync if initialValues load asynchronously (edit page)
  useEffect(() => {
    if (initialValues) {
      setValues({ ...DEFAULT_VALUES, ...initialValues })
    }
  }, [initialValues])

  // ── Field helpers ────────────────────────────────────────────────

  function handleChange(field, value) {
    setValues((prev) => ({ ...prev, [field]: value }))
    // Clear error on change once the field has been touched
    if (touched[field]) {
      setErrors((prev) => {
        const next = { ...prev }
        delete next[field]
        return next
      })
    }
  }

  function handleBlur(field) {
    setTouched((prev) => ({ ...prev, [field]: true }))
  }

  // ── Cost preview ─────────────────────────────────────────────────

  const previewSub = {
    price: parseFloat(values.price) || 0,
    billingFrequency: values.billingFrequency || 'monthly',
  }
  const previewMonthly = monthlyEquivalentCost(previewSub)
  const previewAnnual = annualCost(previewSub)
  const showPreview = previewSub.price > 0

  // ── Submit ───────────────────────────────────────────────────────

  async function handleSubmit(e) {
    e.preventDefault()

    // Mark all fields as touched
    const allTouched = Object.keys(DEFAULT_VALUES).reduce((acc, k) => ({ ...acc, [k]: true }), {})
    setTouched(allTouched)

    const { isValid, errors: validationErrors } = validateSubscription(values, { isEditing })
    if (!isValid) {
      setErrors(validationErrors)
      // Focus first invalid field
      const firstKey = Object.keys(validationErrors)[0]
      const el = document.getElementById(`sub-form-${firstKey}`)
      el?.focus()
      return
    }

    setErrors({})

    const cleaned = {
      ...values,
      name: values.name.trim(),
      price: parseFloat(values.price),
      website: typeof values.website === 'string' ? values.website.trim() : '',
      notes: typeof values.notes === 'string' ? values.notes.trim() : '',
    }

    await onSubmit(cleaned)
  }

  // ── Render ───────────────────────────────────────────────────────

  return (
    <form
      className="sub-form"
      onSubmit={handleSubmit}
      noValidate
      aria-label={isEditing ? 'Edit subscription' : 'Add subscription'}
    >
      {submitError && (
        <p className="sub-form__error-banner" role="alert">
          {submitError}
        </p>
      )}

      <div className="sub-form__grid">
        {/* Name */}
        <div className="sub-form__full">
          <InputField
            id="sub-form-name"
            label="Subscription name"
            required
            value={values.name}
            onChange={(e) => handleChange('name', e.target.value)}
            onBlur={() => handleBlur('name')}
            error={touched.name ? errors.name : undefined}
            placeholder="e.g. Netflix"
            maxLength={100}
          />
        </div>

        {/* Category */}
        <SelectField
          id="sub-form-category"
          label="Category"
          required
          options={CATEGORY_OPTIONS}
          value={values.category}
          onChange={(e) => handleChange('category', e.target.value)}
          onBlur={() => handleBlur('category')}
          error={touched.category ? errors.category : undefined}
        />

        {/* Status */}
        <SelectField
          id="sub-form-status"
          label="Status"
          required
          options={STATUS_OPTIONS}
          value={values.status}
          onChange={(e) => handleChange('status', e.target.value)}
          onBlur={() => handleBlur('status')}
          error={touched.status ? errors.status : undefined}
        />

        {/* Price */}
        <InputField
          id="sub-form-price"
          label="Billing amount (AUD)"
          required
          type="number"
          min="0.01"
          step="0.01"
          value={values.price}
          onChange={(e) => handleChange('price', e.target.value)}
          onBlur={() => handleBlur('price')}
          error={touched.price ? errors.price : undefined}
          placeholder="0.00"
        />

        {/* Billing frequency */}
        <SelectField
          id="sub-form-billingFrequency"
          label="Billing frequency"
          required
          options={BILLING_FREQUENCY_OPTIONS}
          value={values.billingFrequency}
          onChange={(e) => handleChange('billingFrequency', e.target.value)}
          onBlur={() => handleBlur('billingFrequency')}
          error={touched.billingFrequency ? errors.billingFrequency : undefined}
        />

        {/* Renewal date */}
        <InputField
          id="sub-form-nextRenewalDate"
          label="Next renewal date"
          required
          type="date"
          value={values.nextRenewalDate}
          min={!isEditing ? todayDateString() : undefined}
          onChange={(e) => handleChange('nextRenewalDate', e.target.value)}
          onBlur={() => handleBlur('nextRenewalDate')}
          error={touched.nextRenewalDate ? errors.nextRenewalDate : undefined}
          helpText={isEditing ? 'Past dates are allowed for existing overdue subscriptions.' : undefined}
        />

        {/* Cost preview */}
        {showPreview && (
          <div className="sub-form__preview sub-form__full" aria-live="polite" aria-atomic="true">
            <div className="sub-form__preview-item">
              <span className="sub-form__preview-label">Monthly equivalent (est.)</span>
              <span className="sub-form__preview-value">{formatCurrency(previewMonthly)}</span>
            </div>
            <div className="sub-form__preview-item">
              <span className="sub-form__preview-label">Annual equivalent (est.)</span>
              <span className="sub-form__preview-value">{formatCurrency(previewAnnual)}</span>
            </div>
          </div>
        )}

        {/* Website */}
        <InputField
          id="sub-form-website"
          label="Website URL"
          type="url"
          value={values.website}
          onChange={(e) => handleChange('website', e.target.value)}
          onBlur={() => handleBlur('website')}
          error={touched.website ? errors.website : undefined}
          placeholder="https://example.com"
          helpText="Optional"
        />

        {/* Notes */}
        <div className="sub-form__full">
          <InputField
            id="sub-form-notes"
            label="Notes"
            value={values.notes}
            onChange={(e) => handleChange('notes', e.target.value)}
            onBlur={() => handleBlur('notes')}
            error={touched.notes ? errors.notes : undefined}
            placeholder="Optional notes about this subscription"
            helpText={`${(values.notes || '').length}/500 characters`}
            maxLength={500}
          />
        </div>
      </div>

      <div className="sub-form__actions">
        <Button
          type="submit"
          variant="primary"
          size="md"
          isLoading={isSubmitting}
          disabled={isSubmitting}
        >
          {isEditing ? 'Save changes' : 'Add subscription'}
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="md"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
      </div>
    </form>
  )
}
