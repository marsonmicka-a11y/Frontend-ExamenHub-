import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import AdminLayout from '../../components/AdminLayout'
import Loading from '../../components/Loading'
import { getDashboardStats } from '../../services/resultService'
import { getExams } from '../../services/examService'
import { MOCK_RESULTS } from '../../utils/mockData'

function formatDate(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

function statusBadge(status) {
  const map = {
    Disponible: 'badge-soft-success',
    'En cours': 'badge-soft-success',
    'À venir': 'badge-soft-info',
    Terminé: 'badge-soft-secondary',
  }
  return (
    <span className={`badge ${map[status] || 'badge-soft-secondary'}`}>{status}</span>
  )
}

function Dashboard() {
  const [stats, setStats] = useState(null)
  const [exams, setExams] = useState([])
  const [recentResults, setRecentResults] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([getDashboardStats(), getExams()])
      .then(([s, ex]) => {
        setStats(s)
        setExams(ex.slice(0, 5))
        setRecentResults(MOCK_RESULTS.slice(0, 5))
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const cards = [
    { label: 'Étudiants', value: stats?.students ?? '—', icon: '👤', bg: 'rgba(49, 130, 206, 0.12)', color: '#2b6cb0', link: '/admin/students' },
    { label: 'Cours', value: stats?.courses ?? '—', icon: '📚', bg: 'rgba(16, 185, 129, 0.12)', color: '#047857', link: '/admin/courses' },
    { label: 'Examens', value: stats?.exams ?? '—', icon: '📝', bg: 'rgba(139, 92, 246, 0.12)', color: '#6d28d9', link: '/admin/exams' },
    { label: 'Résultats', value: stats?.results ?? '—', icon: '📊', bg: 'rgba(245, 158, 11, 0.12)', color: '#b45309', link: '/admin/exams' },
  ]

  return (
    <AdminLayout title="Tableau de bord" subtitle="Vue d'ensemble de la plateforme">
      {loading ? (
        <Loading fullPage />
      ) : (
        <>
          <div className="row g-3 mb-4">
            {cards.map((c) => (
              <div className="col-6 col-xl-3" key={c.label}>
                <Link to={c.link} className="text-decoration-none">
                  <div className="card stat-card h-100">
                    <div className="card-body d-flex justify-content-between align-items-center">
                      <div>
                        <p className="text-muted mb-1 small text-uppercase fw-semibold">{c.label}</p>
                        <p className="stat-value mb-0" style={{ color: c.color }}>{c.value}</p>
                      </div>
                      <div className="stat-icon" style={{ background: c.bg }}>{c.icon}</div>
                    </div>
                  </div>
                </Link>
              </div>
            ))}
          </div>

          <div className="row g-4">
            <div className="col-lg-6">
              <div className="page-card">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <h5 className="mb-0 fw-semibold">Examens récents</h5>
                    <Link to="/admin/exams" className="btn btn-sm btn-outline-primary">Voir tout</Link>
                  </div>
                  {exams.length === 0 ? (
                    <p className="text-muted mb-0">Aucun examen</p>
                  ) : (
                    <div className="table-responsive">
                      <table className="table table-modern table-hover">
                        <thead>
                          <tr>
                            <th>Nom</th>
                            <th>Cours</th>
                            <th>Statut</th>
                          </tr>
                        </thead>
                        <tbody>
                          {exams.map((ex) => (
                            <tr key={ex.id}>
                              <td className="fw-semibold">{ex.name}</td>
                              <td className="text-muted">{ex.courseName}</td>
                              <td>{statusBadge(ex.status)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="col-lg-6">
              <div className="page-card">
                <div className="card-body">
                  <h5 className="mb-3 fw-semibold">Derniers résultats</h5>
                  {recentResults.length === 0 ? (
                    <p className="text-muted mb-0">Aucun résultat</p>
                  ) : (
                    <div className="table-responsive">
                      <table className="table table-modern table-hover">
                        <thead>
                          <tr>
                            <th>Étudiant</th>
                            <th>Examen</th>
                            <th>Note</th>
                            <th>Date</th>
                          </tr>
                        </thead>
                        <tbody>
                          {recentResults.map((r) => (
                            <tr key={r.id}>
                              <td>{r.studentName}</td>
                              <td className="text-muted">{r.examName}</td>
                              <td><strong>{r.score}/{r.maxScore}</strong></td>
                              <td className="text-muted small">{formatDate(r.submittedAt)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </AdminLayout>
  )
}

export default Dashboard
