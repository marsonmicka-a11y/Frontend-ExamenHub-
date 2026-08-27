import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import StudentLayout from '../../components/StudentLayout'
import Loading from '../../components/Loading'
import AlertMessage from '../../components/AlertMessage'
import EmptyState from '../../components/EmptyState'
import { getMyExams } from '../../services/examService'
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

function StudentExams() {
  const [exams, setExams] = useState([])
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([getMyExams(), getMyResults()])
      .then(([ex, res]) => {
        setExams(ex)
        setResults(res)
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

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
          <h2 className="page-title h3 mb-1">Mes examens</h2>
          <p className="page-subtitle">Examens disponibles pour vous</p>
        </div>
      </div>

      {!loading && (
        <div className="row g-3 mb-4">
          <div className="col-6 col-md-4">
            <div className="card stat-card">
              <div className="card-body py-3">
                <p className="text-muted small mb-1 text-uppercase fw-semibold">Disponibles</p>
                <p className="stat-value mb-0 text-primary">{exams.length}</p>
              </div>
            </div>
          </div>
          <div className="col-6 col-md-4">
            <div className="card stat-card">
              <div className="card-body py-3">
                <p className="text-muted small mb-1 text-uppercase fw-semibold">Terminés</p>
                <p className="stat-value mb-0 text-success">{results.length}</p>
              </div>
            </div>
          </div>
          <div className="col-12 col-md-4">
            <div className="card stat-card">
              <div className="card-body py-3">
                <p className="text-muted small mb-1 text-uppercase fw-semibold">Moyenne</p>
                <p className="stat-value mb-0" style={{ color: '#6d28d9' }}>
                  {average !== null ? `${average} / 20` : '—'}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      <AlertMessage type="danger" message={error} onClose={() => setError('')} />

      {loading ? (
        <Loading fullPage />
      ) : exams.length === 0 ? (
        <EmptyState
          icon="📝"
          title="Aucun examen disponible"
          description="Il n'y a pas d'examen ouvert pour le moment. Consultez votre historique pour les résultats passés."
          actionLabel="Voir l'historique"
          onAction={() => (window.location.href = '/student/history')}
        />
      ) : (
        <div className="row g-3">
          {exams.map((ex) => (
            <div className="col-md-6 col-lg-4" key={ex.id}>
              <div className="card exam-card">
                <div className="card-body d-flex flex-column">
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <h5 className="card-title fw-semibold mb-0">{ex.name}</h5>
                    <span className="badge badge-soft-success">{ex.status}</span>
                  </div>
                  <p className="text-muted small mb-1">
                    Cours : <strong className="text-dark">{ex.courseName}</strong>
                  </p>
                  <p className="small text-muted mb-3">
                    {formatDate(ex.startDate)} — {formatDate(ex.endDate)}
                  </p>
                  <div className="mt-auto">
                    <Link to={`/student/exams/${ex.id}`} className="btn btn-primary w-100">
                      Commencer l'examen
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && results.length > 0 && (
        <div className="mt-5">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="fw-semibold mb-0">Derniers résultats</h5>
            <Link to="/student/history" className="btn btn-sm btn-outline-primary">
              Voir tout
            </Link>
          </div>
          <div className="page-card">
            <div className="table-responsive">
              <table className="table table-modern table-hover">
                <thead>
                  <tr>
                    <th>Examen</th>
                    <th>Note</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {results.slice(0, 3).map((r) => (
                    <tr key={r.id}>
                      <td className="fw-semibold">{r.examName}</td>
                      <td>
                        <strong>
                          {r.score}/{r.maxScore}
                        </strong>
                      </td>
                      <td className="text-muted small">{formatDate(r.submittedAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </StudentLayout>
  )
}

export default StudentExams
