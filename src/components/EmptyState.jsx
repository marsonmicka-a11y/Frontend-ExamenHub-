function EmptyState({ icon = '', title, description, actionLabel, onAction }) {
  return (
    <div className="empty-state page-card">
      <div className="empty-icon">{icon}</div>
      <h5 className="fw-semibold text-dark mb-2">{title}</h5>
      {description && <p className="text-muted mb-3 mx-auto" style={{ maxWidth: 360 }}>{description}</p>}
      {actionLabel && onAction && (
        <button type="button" className="btn btn-primary btn-icon" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  )
}

export default EmptyState
