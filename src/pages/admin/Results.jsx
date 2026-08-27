import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import AdminLayout from '../../components/AdminLayout'
import Loading from '../../components/Loading'
import AlertMessage from '../../components/AlertMessage'
import EmptyState from '../../components/EmptyState'
import { getExam } from '../../services/examService'
import { getExamResults } from '../../services/resultService'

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

function Results() {
  const { id: examId } = useParams()
  const [exam, setExam] = useState(null)
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    setLoading(true)
    Promise.all([getExam(examId), getExamResults(examId)])
      .then(([ex, res]) => {
        setExam(ex)
        setResults(res)
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [examId])

  const admitted = results.filter((r) => r.score >= r.maxScore * 0.5).length

  return (
    <AdminLayout
      title={`Résultats — ${exam?.name || '...'}`}
      subtitle="Notes des étudiants pour cet examen"
    >
      <Link to="/admin/exams" className="btn btn-sm btn-outline-secondary mb-3">
        ← Retour aux examens
      </Link>

      <AlertMessage type="danger" message={error} onClose={() => setError('')} />

      {loading ? (
        <Loading />
      ) : results.length === 0 ? (
        <EmptyState
          icon="📊"
          title="Aucun résultat"
          description="Aucun étudiant n'a encore passé cet examen."
        />
      ) : (
        <>
          <div className="row g-3 mb-4">
            <div className="col-6 col-md-3">
              <div className="card stat-card">
                <div className="card-body py-3">
                  <p className="text-muted small mb-1 text-uppercase fw-semibold">Tentatives</p>
                  <p className="stat-value mb-0 text-primary">{results.length}</p>
                </div>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="card stat-card">
                <div className="card-body py-3">
                  <p className="text-muted small mb-1 text-uppercase fw-semibold">Admis</p>
                  <p className="stat-value mb-0 text-success">{admitted}</p>
                </div>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="card stat-card">
                <div className="card-body py-3">
                  <p className="text-muted small mb-1 text-uppercase fw-semibold">Non admis</p>
                  <p className="stat-value mb-0 text-danger">{results.length - admitted}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="page-card">
            <div className="table-responsive">
              <table className="table table-modern table-hover">
                <thead>
                  <tr>
                    <th>Étudiant</th>
                    <th>Examen</th>
                    <th>Note</th>
                    <th>Statut</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((r) => {
                    const passed = r.score >= r.maxScore * 0.5
                    return (
                      <tr key={r.id}>
                        <td className="fw-semibold">{r.studentName}</td>
                        <td className="text-muted">{r.examName}</td>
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
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </AdminLayout>
  )
}

export default Results
