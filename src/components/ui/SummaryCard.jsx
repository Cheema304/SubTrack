import './SummaryCard.css'

/**
 * SummaryCard — displays a single key metric with label and optional sub-label.
 *
 * Props:
 *   label     — string; short descriptor above the value
 *   value     — string | number; the primary displayed figure
 *   subLabel  — string (optional); secondary descriptor below the value
 *   accent    — boolean; use accent colour for the value
 *   className — string
 */
export function SummaryCard({ label, value, subLabel, accent = false, className = '' }) {
  return (
    <div className={`summary-card ${className}`.trim()}>
      <p className="summary-card__label">{label}</p>
      <p className={`summary-card__value ${accent ? 'summary-card__value--accent' : ''}`}>
        {value}
      </p>
      {subLabel && <p className="summary-card__sub-label">{subLabel}</p>}
    </div>
  )
}
