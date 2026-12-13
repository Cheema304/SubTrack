import './InputField.css'

/**
 * TextareaField — accessible labelled textarea.
 *
 * Props:
 *   id        — string (required)
 *   label     — string
 *   helpText  — string
 *   error     — string
 *   required  — boolean
 *   disabled  — boolean
 *   rows      — number  (default: 4)
 *   className — additional class on wrapper
 *   All other native <textarea> attributes are forwarded.
 */
export function TextareaField({
  id,
  label,
  helpText,
  error,
  required = false,
  disabled = false,
  rows = 4,
  className = '',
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
      <textarea
        id={id}
        className="field__textarea"
        disabled={disabled}
        required={required}
        rows={rows}
        aria-required={required}
        aria-invalid={!!error}
        aria-describedby={describedBy}
        {...rest}
      />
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
