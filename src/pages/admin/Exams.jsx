import { useEffect, useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import AdminLayout from '../../components/AdminLayout'
import Loading from '../../components/Loading'
import AlertMessage from '../../components/AlertMessage'
import EmptyState from '../../components/EmptyState'
import { getExams, createExam, updateExam, deleteExam } from '../../services/examService'
import { getCourses } from '../../services/courseService'

const emptyForm = { name: '', courseId: '', startDate: '', endDate: '' }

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

function statusBadge(status) {
  const map = {
    Disponible: 'badge-soft-success',
    'À venir': 'badge-soft-info',
    Terminé: 'badge-soft-secondary',
  }
  return <span className={`badge ${map[status] || 'badge-soft-secondary'}`}>{status}</span>
}

function Exams() {
  const [exams, setExams] = useState([])
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const load = () => {
    setLoading(true)
    Promise.all([getExams(), getCourses()])
      .then(([ex, co]) => {
        setExams(ex)
        setCourses(co)
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const filtered = useMemo(() => {
    return exams.filter((ex) => {
      const q = search.toLowerCase()
      const matchSearch =
        !q ||
        ex.name.toLowerCase().includes(q) ||
        (ex.courseName || '').toLowerCase().includes(q)
      const matchStatus = statusFilter === 'all' || ex.status === statusFilter
      return matchSearch && matchStatus
    })
  }, [exams, search, statusFilter])

  const openCreate = () => {
    setEditing(null)
    setForm(emptyForm)
    setShowModal(true)
  }

  const openEdit = (ex) => {
    setEditing(ex)
    setForm({
      name: ex.name,
      courseId: String(ex.courseId),
      startDate: ex.startDate ? ex.startDate.slice(0, 16) : '',
      endDate: ex.endDate ? ex.endDate.slice(0, 16) : '',
    })
    setShowModal(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      const payload = {
        name: form.name,
        courseId: Number(form.courseId),
        startDate: form.startDate,
        endDate: form.endDate,
      }
      if (editing) {
        await updateExam(editing.id, payload)
        setSuccess('Examen modifié')
      } else {
        await createExam(payload)
        setSuccess('Examen créé')
      }
      setShowModal(false)
      load()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (ex) => {
    if (!window.confirm(`Supprimer l'examen « ${ex.name} » ?`)) return
    try {
      await deleteExam(ex.id)
      setSuccess('Examen supprimé')
      load()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <AdminLayout title="Examens" subtitle="Créer et gérer les examens QCM">
      <AlertMessage type="danger" message={error} onClose={() => setError('')} />
      <AlertMessage type="success" message={success} onClose={() => setSuccess('')} />

      <div className="toolbar">
        <input
          type="search"
          className="form-control search-input"
          placeholder="Rechercher..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="form-select"
          style={{ maxWidth: 160 }}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="all">Tous les statuts</option>
          <option value="Disponible">Disponible</option>
          <option value="À venir">À venir</option>
          <option value="Terminé">Terminé</option>
        </select>
        <div className="ms-auto">
          <button type="button" className="btn btn-primary btn-icon" onClick={openCreate}>
            + Créer un examen
          </button>
        </div>
      </div>

      {loading ? (
        <Loading />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon="📝"
          title={exams.length === 0 ? 'Aucun examen' : 'Aucun résultat'}
          description={
            exams.length === 0
              ? 'Créez un examen et ajoutez-y des questions.'
              : 'Modifiez vos filtres.'
          }
          actionLabel={exams.length === 0 ? '+ Créer un examen' : null}
          onAction={exams.length === 0 ? openCreate : null}
        />
      ) : (
        <div className="row g-3">
          {filtered.map((ex) => (
            <div className="col-md-6 col-xl-4" key={ex.id}>
              <div className="card exam-card">
                <div className="card-body d-flex flex-column">
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <h5 className="card-title fw-semibold mb-0">{ex.name}</h5>
                    {statusBadge(ex.status)}
                  </div>
                  <p className="text-muted small mb-1">
                    Cours : <strong className="text-dark">{ex.courseName}</strong>
                  </p>
                  <p className="small text-muted mb-1">Début : {formatDate(ex.startDate)}</p>
                  <p className="small text-muted mb-2">Fin : {formatDate(ex.endDate)}</p>
                  {ex.hasAttempts && (
                    <span className="badge badge-soft-warning align-self-start mb-2">
                      Verrouillé (tentatives)
                    </span>
                  )}
                  <div className="d-flex flex-wrap gap-1 mt-auto">
                    <Link
                      to={`/admin/exams/${ex.id}/questions`}
                      className="btn btn-sm btn-primary"
                    >
                      Questions
                    </Link>
                    <Link
                      to={`/admin/exams/${ex.id}/results`}
                      className="btn btn-sm btn-outline-info"
                    >
                      Résultats
                    </Link>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-secondary"
                      onClick={() => openEdit(ex)}
                      disabled={ex.hasAttempts}
                      title={ex.hasAttempts ? 'Verrouillé' : ''}
                    >
                      Modifier
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => handleDelete(ex)}
                      disabled={ex.hasAttempts}
                    >
                      Supprimer
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.45)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow">
              <form onSubmit={handleSave}>
                <div className="modal-header border-0 pb-0">
                  <h5 className="modal-title fw-semibold">
                    {editing ? "Modifier l'examen" : 'Créer un examen'}
                  </h5>
                  <button type="button" className="btn-close" onClick={() => setShowModal(false)} />
                </div>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label fw-semibold">Nom</label>
                    <input
                      type="text"
                      className="form-control"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-semibold">Cours</label>
                    <select
                      className="form-select"
                      value={form.courseId}
                      onChange={(e) => setForm({ ...form, courseId: e.target.value })}
                      required
                    >
                      <option value="">— Choisir —</option>
                      {courses.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label className="form-label fw-semibold">Date de début</label>
                      <input
                        type="datetime-local"
                        className="form-control"
                        value={form.startDate}
                        onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                        required
                      />
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label fw-semibold">Date de fin</label>
                      <input
                        type="datetime-local"
                        className="form-control"
                        value={form.endDate}
                        onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                        required
                      />
                    </div>
                  </div>
                </div>
                <div className="modal-footer border-0 pt-0">
                  <button type="button" className="btn btn-light" onClick={() => setShowModal(false)}>
                    Annuler
                  </button>
                  <button type="submit" className="btn btn-primary" disabled={saving}>
                    {saving ? 'Enregistrement...' : 'Enregistrer'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  )
}

export default Exams
