import { useEffect, useState, useMemo } from 'react'
import AdminLayout from '../../components/AdminLayout'
import Loading from '../../components/Loading'
import AlertMessage from '../../components/AlertMessage'
import EmptyState from '../../components/EmptyState'
import {
  getCourses,
  createCourse,
  updateCourse,
  deleteCourse,
} from '../../services/courseService'
import { getExams } from '../../services/examService'

const emptyForm = { name: '', description: '' }

function Courses() {
  const [courses, setCourses] = useState([])
  const [exams, setExams] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [search, setSearch] = useState('')

  const load = () => {
    setLoading(true)
    Promise.all([getCourses(), getExams()])
      .then(([c, e]) => {
        setCourses(c)
        setExams(e)
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    if (!q) return courses
    return courses.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        (c.description || '').toLowerCase().includes(q)
    )
  }, [courses, search])

  const examCount = (courseId) => exams.filter((e) => e.courseId === courseId).length

  const openCreate = () => {
    setEditing(null)
    setForm(emptyForm)
    setShowModal(true)
  }

  const openEdit = (c) => {
    setEditing(c)
    setForm({ name: c.name, description: c.description || '' })
    setShowModal(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      if (editing) {
        await updateCourse(editing.id, form)
        setSuccess('Cours modifié')
      } else {
        await createCourse(form)
        setSuccess('Cours créé')
      }
      setShowModal(false)
      load()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (c) => {
    if (!window.confirm(`Supprimer le cours « ${c.name} » ?`)) return
    try {
      await deleteCourse(c.id)
      setSuccess('Cours supprimé')
      load()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <AdminLayout title="Cours" subtitle="Gérer les cours de la plateforme">
      <AlertMessage type="danger" message={error} onClose={() => setError('')} />
      <AlertMessage type="success" message={success} onClose={() => setSuccess('')} />

      <div className="toolbar">
        <input
          type="search"
          className="form-control search-input"
          placeholder="Rechercher un cours..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="ms-auto">
          <button type="button" className="btn btn-primary btn-icon" onClick={openCreate}>
            + Ajouter un cours
          </button>
        </div>
      </div>

      {loading ? (
        <Loading />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon="📚"
          title={courses.length === 0 ? 'Aucun cours' : 'Aucun résultat'}
          description={
            courses.length === 0
              ? 'Créez votre premier cours pour y rattacher des examens.'
              : 'Modifiez votre recherche.'
          }
          actionLabel={courses.length === 0 ? '+ Ajouter un cours' : null}
          onAction={courses.length === 0 ? openCreate : null}
        />
      ) : (
        <div className="row g-3">
          {filtered.map((c) => (
            <div className="col-md-6 col-xl-4" key={c.id}>
              <div className="card exam-card">
                <div className="card-body d-flex flex-column">
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <h5 className="card-title fw-semibold mb-0">{c.name}</h5>
                    <span className="badge badge-soft-info">
                      {examCount(c.id)} examen{examCount(c.id) !== 1 ? 's' : ''}
                    </span>
                  </div>
                  <p className="text-muted small flex-grow-1 mb-3">
                    {c.description || 'Aucune description'}
                  </p>
                  <div className="d-flex gap-1">
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-primary"
                      onClick={() => openEdit(c)}
                    >
                      Modifier
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => handleDelete(c)}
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
                    {editing ? 'Modifier le cours' : 'Ajouter un cours'}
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
                    <label className="form-label fw-semibold">Description</label>
                    <textarea
                      className="form-control"
                      rows="3"
                      value={form.description}
                      onChange={(e) => setForm({ ...form, description: e.target.value })}
                    />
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

export default Courses
