import './InputField.css'

/**
 * InputField — accessible labelled text input.
 *
 * Props:
 *   id          — string (required for label association)
 *   label       — string
 *   helpText    — string (optional hint below the input)
 *   error       — string (error message; also sets invalid state)
 *   required    — boolean
 *   disabled    — boolean
 *   className   — additional class on the wrapper
 *   All other native <input> attributes are forwarded.
 */
export function InputField({
  id,
  label,
  helpText,
  error,
  required = false,
  disabled = false,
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
      <input
        id={id}
        className="field__input"
        disabled={disabled}
        required={required}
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
