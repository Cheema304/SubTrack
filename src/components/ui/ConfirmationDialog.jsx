import { useEffect, useRef } from 'react'
import { Button } from './Button'
import './ConfirmationDialog.css'

/**
 * ConfirmationDialog — accessible modal confirmation dialog.
 *
 * Props:
 *   isOpen        — boolean
 *   title         — string
 *   description   — string
 *   confirmLabel  — string  (default: 'Confirm')
 *   cancelLabel   — string  (default: 'Cancel')
 *   destructive   — boolean; styles the confirm button as destructive
 *   onConfirm     — function
 *   onCancel      — function
 *   isLoading     — boolean; disables buttons while pending
 */
export function ConfirmationDialog({
  isOpen,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = false,
  onConfirm,
  onCancel,
  isLoading = false,
}) {
  const dialogRef = useRef(null)
  const cancelBtnRef = useRef(null)

  // Open / close the native <dialog>
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (isOpen) {
      dialog.showModal()
      cancelBtnRef.current?.focus()
    } else {
      dialog.close()
    }
  }, [isOpen])

  // Escape key is handled natively by <dialog>; also call onCancel
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    const handleCancel = (e) => {
      e.preventDefault()
      onCancel?.()
    }
    dialog.addEventListener('cancel', handleCancel)
    return () => dialog.removeEventListener('cancel', handleCancel)
  }, [onCancel])

  if (!isOpen && !dialogRef.current?.open) return null

  return (
    <dialog
      ref={dialogRef}
      className="confirmation-dialog"
      aria-labelledby="dialog-title"
      aria-describedby="dialog-description"
    >
      <div className="confirmation-dialog__content">
        <h2 id="dialog-title" className="confirmation-dialog__title">
          {title}
        </h2>
        {description && (
          <p id="dialog-description" className="confirmation-dialog__description">
            {description}
          </p>
        )}
        <div className="confirmation-dialog__actions">
          <Button
            ref={cancelBtnRef}
            variant="secondary"
            onClick={onCancel}
            disabled={isLoading}
          >
            {cancelLabel}
          </Button>
          <Button
            variant={destructive ? 'destructive' : 'primary'}
            onClick={onConfirm}
            isLoading={isLoading}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </dialog>
  )
}
