function AlertMessage({ type = 'danger', message, onClose }) {
  if (!message) return null

  const icons = {
    danger: '⚠',
    success: '✓',
    warning: '!',
    info: 'ℹ',
  }

  return (
    <div
      className={`alert alert-${type} alert-dismissible fade show d-flex align-items-start gap-2`}
      role="alert"
    >
      <span className="fw-bold" style={{ lineHeight: 1.4 }}>
        {icons[type] || ''}
      </span>
      <div className="flex-grow-1">{message}</div>
      {onClose && (
        <button
          type="button"
          className="btn-close"
          aria-label="Fermer"
          onClick={onClose}
        />
      )}
    </div>
  )
}

export default AlertMessage
