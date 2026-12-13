import { Search, X } from 'lucide-react'
import './SearchInput.css'

/**
 * SearchInput — labelled search field with optional clear button.
 *
 * Props:
 *   id          — string
 *   label       — string (visually hidden by default)
 *   placeholder — string
 *   value       — string
 *   onChange    — function(event)
 *   onClear     — function(); if provided, shows a clear button when value is non-empty
 *   className   — string
 */
export function SearchInput({
  id = 'search',
  label = 'Search',
  placeholder = 'Search…',
  value = '',
  onChange,
  onClear,
  className = '',
  ...rest
}) {
  return (
    <div className={`search-input ${className}`.trim()}>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <span className="search-input__icon" aria-hidden="true">
        <Search size={15} strokeWidth={2} />
      </span>
      <input
        id={id}
        type="search"
        className="search-input__field"
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        autoComplete="off"
        {...rest}
      />
      {onClear && value && (
        <button
          type="button"
          className="search-input__clear"
          onClick={onClear}
          aria-label="Clear search"
        >
          <X size={13} strokeWidth={2} />
        </button>
      )}
    </div>
  )
}
