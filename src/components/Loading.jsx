function Loading({ message = 'Chargement...', fullPage = false }) {
  const content = (
    <div className="d-flex flex-column align-items-center justify-content-center py-5">
      <div className="spinner-border text-primary" role="status" style={{ width: '2.5rem', height: '2.5rem' }}>
        <span className="visually-hidden">Chargement...</span>
      </div>
      {message && <p className="mt-3 text-muted mb-0">{message}</p>}
    </div>
  )

  if (fullPage) {
    return (
      <div className="d-flex align-items-center justify-content-center" style={{ minHeight: '50vh' }}>
        {content}
      </div>
    )
  }

  return content
}

export default Loading
