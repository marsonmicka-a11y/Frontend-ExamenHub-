import { useEffect, useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import StudentLayout from '../../components/StudentLayout'
import Loading from '../../components/Loading'
import AlertMessage from '../../components/AlertMessage'
import EmptyState from '../../components/EmptyState'
import { getMyResults } from '../../services/resultService'

function formatDate(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function History() {
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')

  useEffect(() => {
    getMyResults()
      .then(setResults)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    if (!q) return results
    return results.filter((r) => (r.examName || '').toLowerCase().includes(q))
  }, [results, search])

  let average = null
  if (results.length > 0) {
    const totalScore = results.reduce((s, r) => s + r.score, 0)
    const totalMax = results.reduce((s, r) => s + r.maxScore, 0)
    average = totalMax > 0 ? ((totalScore / totalMax) * 20).toFixed(1) : null
  }

  return (
    <StudentLayout>
      <div className="d-flex flex-wrap justify-content-between align-items-end gap-2 mb-4">
        <div>
          <h2 className="page-title h3 mb-1">Historique</h2>
          <p className="page-subtitle">Tous vos résultats d'examens</p>
        </div>
        {average !== null && (
          <div className="page-card px-4 py-2">
            <span className="text-muted small me-2">Moyenne générale</span>
            <strong className="fs-5" style={{ color: '#6d28d9' }}>
              {average} / 20
            </strong>
          </div>
        )}
      </div>

      <AlertMessage type="danger" message={error} onClose={() => setError('')} />

      {!loading && results.length > 0 && (
        <div className="toolbar">
          <input
            type="search"
            className="form-control search-input"
            placeholder="Rechercher un examen..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      )}

      {loading ? (
        <Loading fullPage />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon="📋"
          title={results.length === 0 ? 'Aucun résultat' : 'Aucun résultat trouvé'}
          description={
            results.length === 0
              ? "Vous n'avez pas encore passé d'examen."
              : 'Modifiez votre recherche.'
          }
          actionLabel={results.length === 0 ? 'Voir les examens' : null}
          onAction={
            results.length === 0 ? () => (window.location.href = '/student/exams') : null
          }
        />
      ) : (
        <div className="page-card">
          <div className="table-responsive">
            <table className="table table-modern table-hover">
              <thead>
                <tr>
                  <th>Examen</th>
                  <th>Note</th>
                  <th>Statut</th>
                  <th>Date</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => {
                  const passed = r.score >= r.maxScore * 0.5
                  return (
                    <tr key={r.id}>
                      <td className="fw-semibold">{r.examName}</td>
                      <td>
                        <strong>
                          {r.score} / {r.maxScore}
                        </strong>
                      </td>
                      <td>
                        {passed ? (
                          <span className="badge badge-soft-success">Admis</span>
                        ) : (
                          <span className="badge badge-soft-danger">Non admis</span>
                        )}
                      </td>
                      <td className="text-muted small">{formatDate(r.submittedAt)}</td>
                      <td>
                        <Link
                          to={`/student/exams/${r.examId}/result`}
                          className="btn btn-sm btn-outline-primary"
                        >
                          Détail
                        </Link>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <div className="px-3 py-2 border-top text-muted small">
            {filtered.length} résultat{filtered.length > 1 ? 's' : ''}
          </div>
        </div>
      )}
    </StudentLayout>
  )
}

export default History
