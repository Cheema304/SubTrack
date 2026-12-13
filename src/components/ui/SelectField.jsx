import './InputField.css'
import './SelectField.css'

/**
 * SelectField — accessible labelled select control.
 *
 * Props:
 *   id        — string (required)
 *   label     — string
 *   helpText  — string
 *   error     — string
 *   required  — boolean
 *   disabled  — boolean
 *   className — additional class on wrapper
 *   options   — Array<{ value: string, label: string }>
 *   All other native <select> attributes are forwarded.
 */
export function SelectField({
  id,
  label,
  helpText,
  error,
  required = false,
  disabled = false,
  className = '',
  options = [],
  children,
  ...rest
}) {
  const errorId = error ? `${id}-error` : undefined
  const helpId = helpText ? `${id}-help` : undefined
  const describedBy = [errorId, helpId].filter(Boolean).join(' ') || undefined

  return (
    <div className={`field ${error ? 'field--error' : ''} ${className}`.trim()}>
      {label && (
        <label htmlFor={id} className="field__label">
          {label}
          {required && (
            <span className="field__required" aria-hidden="true">
              {' '}*
            </span>
          )}
        </label>
      )}
      <div className="select-wrapper">
        <select
          id={id}
          className="field__select"
          disabled={disabled}
          required={required}
          aria-required={required}
          aria-invalid={!!error}
          aria-describedby={describedBy}
          {...rest}
        >
          {options.length > 0
            ? options.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))
            : children}
        </select>
        <span className="select-wrapper__chevron" aria-hidden="true">
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
            <path
              d="M2 4L6 8L10 4"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </div>
      {helpText && !error && (
        <p id={helpId} className="field__help">
          {helpText}
        </p>
      )}
      {error && (
        <p id={errorId} className="field__error" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
