/**
 * SettingsPage — Route: /settings
 * Application preferences, data export and data management.
 * Sonam Tobgay (CIHE251096)
 */

import { useState, useCallback } from 'react'
import { usePreferences } from '../context/PreferencesContext'
import { useSubscriptions } from '../context/SubscriptionContext'
import { PageHeader } from '../components/ui/PageHeader'
import { SelectField } from '../components/ui/SelectField'
import { Button } from '../components/ui/Button'
import { ConfirmationDialog } from '../components/ui/ConfirmationDialog'
import { ToastNotification } from '../components/feedback/ToastNotification'
import { exportData } from '../utils/dataExport'
import '../features/settings/settings.css'

// ── Option sets ──────────────────────────────────────────────────

const SORT_OPTIONS = [
  { value: 'renewal-asc', label: 'Renewal date: earliest first' },
  { value: 'renewal-desc', label: 'Renewal date: latest first' },
  { value: 'name-asc', label: 'Name: A–Z' },
  { value: 'amount-desc', label: 'Amount: highest first' },
  { value: 'amount-asc', label: 'Amount: lowest first' },
]

const REMINDER_OPTIONS = [
  { value: '3', label: '3 days' },
  { value: '7', label: '7 days' },
  { value: '14', label: '14 days' },
  { value: '30', label: '30 days' },
]

const VALID_SORTS = SORT_OPTIONS.map((o) => o.value)
const VALID_REMINDER_DAYS = [3, 7, 14, 30]

export default function SettingsPage() {
  const { preferences, updatePreferences, resetPreferences } = usePreferences()
  const { subscriptions, resetSubscriptions } = useSubscriptions()

  // Local draft state — changes are only written on Save
  const [draft, setDraft] = useState({
    defaultSort: preferences.defaultSort,
    reminderWindowDays: preferences.reminderWindowDays,
  })
  const [saveStatus, setSaveStatus] = useState(null) // 'saved' | null
  const [toast, setToast] = useState(null)

  // Dialog visibility
  const [showResetDataConfirm, setShowResetDataConfirm] = useState(false)
  const [showResetPrefsConfirm, setShowResetPrefsConfirm] = useState(false)
  const [isResettingData, setIsResettingData] = useState(false)

  // ── Preference form ──────────────────────────────────────────────

  const handleDraftChange = (field, value) => {
    setSaveStatus(null)
    setDraft((prev) => ({ ...prev, [field]: value }))
  }

  const handleSavePreferences = useCallback(() => {
    // Validate before writing to shared state
    if (!VALID_SORTS.includes(draft.defaultSort)) {
      setToast({ message: 'Invalid sort preference. Please select a valid option.', type: 'error' })
      return
    }
    const days = Number(draft.reminderWindowDays)
    if (!VALID_REMINDER_DAYS.includes(days)) {
      setToast({ message: 'Invalid reminder window. Please select a valid option.', type: 'error' })
      return
    }
    updatePreferences({ defaultSort: draft.defaultSort, reminderWindowDays: days })
    setSaveStatus('saved')
    setToast({ message: 'Preferences saved.', type: 'success' })
  }, [draft, updatePreferences])

  // ── Reset preferences ────────────────────────────────────────────

  const handleResetPreferences = useCallback(() => {
    resetPreferences()
    setDraft({ defaultSort: 'renewal-asc', reminderWindowDays: 7 })
    setSaveStatus(null)
    setShowResetPrefsConfirm(false)
    setToast({ message: 'Preferences restored to defaults.', type: 'success' })
  }, [resetPreferences])

  // ── Reset demo data ──────────────────────────────────────────────

  const handleResetData = useCallback(async () => {
    setIsResettingData(true)
    try {
      await resetSubscriptions()
      setShowResetDataConfirm(false)
      setToast({ message: 'Demo data restored successfully.', type: 'success' })
    } catch {
      setToast({ message: 'Could not restore demo data. Please try again.', type: 'error' })
    } finally {
      setIsResettingData(false)
    }
  }, [resetSubscriptions])

  // ── Export ───────────────────────────────────────────────────────

  const handleExport = useCallback(() => {
    try {
      exportData(subscriptions, preferences)
      setToast({ message: 'Export started. Check your downloads folder.', type: 'success' })
    } catch {
      setToast({ message: 'Export failed. Please try again.', type: 'error' })
    }
  }, [subscriptions, preferences])

  // ── Render ───────────────────────────────────────────────────────

  return (
    <div className="settings">
      <PageHeader
        title="Settings"
        description="Configure application preferences and manage your subscription data."
      />

      {/* ── Application preferences ─────────────────────────────── */}
      <section className="settings__section" aria-labelledby="prefs-heading">
        <h2 id="prefs-heading" className="settings__section-title">
          Application preferences
        </h2>
        <p className="settings__section-desc">
          These settings control how SubTrack displays and sorts your subscription information.
          Changes take effect after saving.
        </p>

        <form
          className="settings__form"
          onSubmit={(e) => { e.preventDefault(); handleSavePreferences() }}
          aria-label="Application preferences"
          noValidate
        >
          {/* Default sort */}
          <div className="settings__field-group">
            <SelectField
              id="pref-default-sort"
              label="Default subscription sort"
              helpText="Applied as the default sort order on the Renewals page."
              options={SORT_OPTIONS}
              value={draft.defaultSort}
              onChange={(e) => handleDraftChange('defaultSort', e.target.value)}
            />
          </div>

          {/* Reminder window */}
          <div className="settings__field-group">
            <SelectField
              id="pref-reminder"
              label="Renewal reminder window"
              helpText="Controls how many days ahead upcoming renewals appear in the dashboard and renewals page summary."
              options={REMINDER_OPTIONS}
              value={String(draft.reminderWindowDays)}
              onChange={(e) => handleDraftChange('reminderWindowDays', e.target.value)}
            />
          </div>

          {/* Currency note */}
          <p className="settings__currency-note">
            <strong>Currency:</strong> All amounts in SubTrack are stored and displayed in Australian dollars (AUD). This is a demonstration application — no real currency conversion is performed.
          </p>

          <div className="settings__form-actions">
            <Button type="submit" variant="primary" size="md">
              Save preferences
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="md"
              onClick={() => setShowResetPrefsConfirm(true)}
            >
              Restore defaults
            </Button>
            {saveStatus === 'saved' && (
              <span className="settings__save-status" role="status" aria-live="polite">
                Saved
              </span>
            )}
          </div>
        </form>
      </section>

      <hr className="settings__divider" />

      {/* ── Data management ──────────────────────────────────────── */}
      <section className="settings__section" aria-labelledby="data-heading">
        <h2 id="data-heading" className="settings__section-title">
          Data management
        </h2>
        <p className="settings__section-desc">
          Export your current data or restore the original demonstration records.
        </p>

        {/* Export */}
        <div className="settings__action-row">
          <div className="settings__action-info">
            <p className="settings__action-title">Export data</p>
            <p className="settings__action-desc">
              Download your current subscriptions and preferences as a JSON file. The export
              reflects your most recent changes, not the original demonstration data.
            </p>
          </div>
          <div className="settings__action-btn">
            <Button
              variant="secondary"
              size="md"
              onClick={handleExport}
              aria-label="Export subscription data as JSON"
            >
              Export data
            </Button>
          </div>
        </div>

        {/* Restore demo data */}
        <div className="settings__action-row">
          <div className="settings__action-info">
            <p className="settings__action-title">Restore demo data</p>
            <p className="settings__action-desc">
              Replace your current subscriptions with the original demonstration records. This
              cannot be undone.
            </p>
          </div>
          <div className="settings__action-btn">
            <Button
              variant="destructive"
              size="md"
              onClick={() => setShowResetDataConfirm(true)}
              aria-label="Restore original demonstration data"
            >
              Restore demo data
            </Button>
          </div>
        </div>
      </section>

      {/* ── Reset preferences confirmation ───────────────────────── */}
      <ConfirmationDialog
        isOpen={showResetPrefsConfirm}
        title="Restore default preferences?"
        description="This will reset all preferences to their original defaults. Your subscription data will not be affected."
        confirmLabel="Restore defaults"
        cancelLabel="Cancel"
        onConfirm={handleResetPreferences}
        onCancel={() => setShowResetPrefsConfirm(false)}
      />

      {/* ── Reset data confirmation ──────────────────────────────── */}
      <ConfirmationDialog
        isOpen={showResetDataConfirm}
        title="Restore demo data?"
        description="This replaces your current subscriptions with the original demonstration records. Added records may be removed, edited records may be replaced, and renewal date changes may be lost. This action cannot be undone."
        confirmLabel="Restore demo data"
        cancelLabel="Cancel"
        destructive
        onConfirm={handleResetData}
        onCancel={() => !isResettingData && setShowResetDataConfirm(false)}
        isLoading={isResettingData}
      />

      {/* Toast feedback */}
      {toast && (
        <div className="settings__toast">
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
