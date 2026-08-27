import { useEffect, useState, useMemo } from 'react'
import AdminLayout from '../../components/AdminLayout'
import Loading from '../../components/Loading'
import AlertMessage from '../../components/AlertMessage'
import EmptyState from '../../components/EmptyState'
import {
  getStudents,
  createStudent,
  updateStudent,
  deactivateStudent,
  activateStudent,
} from '../../services/studentService'

const emptyForm = { email: '', firstName: '', lastName: '', password: '' }

function Students() {
  const [students, setStudents] = useState([])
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
    getStudents()
      .then(setStudents)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const filtered = useMemo(() => {
    return students.filter((s) => {
      const q = search.toLowerCase()
      const matchSearch =
        !q ||
        s.email.toLowerCase().includes(q) ||
        (s.firstName || '').toLowerCase().includes(q) ||
        (s.lastName || '').toLowerCase().includes(q)
      const matchStatus = statusFilter === 'all' || s.status === statusFilter
      return matchSearch && matchStatus
    })
  }, [students, search, statusFilter])

  const openCreate = () => {
    setEditing(null)
    setForm(emptyForm)
    setShowModal(true)
  }

  const openEdit = (s) => {
    setEditing(s)
    setForm({
      email: s.email,
      firstName: s.firstName || '',
      lastName: s.lastName || '',
      password: '',
    })
    setShowModal(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      if (editing) {
        await updateStudent(editing.id, {
          email: form.email,
          firstName: form.firstName,
          lastName: form.lastName,
          ...(form.password ? { password: form.password } : {}),
        })
        setSuccess('Étudiant modifié avec succès')
      } else {
        if (!form.password) {
          setError('Le mot de passe est requis')
          setSaving(false)
          return
        }
        await createStudent(form)
        setSuccess('Étudiant créé avec succès')
      }
      setShowModal(false)
      load()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleToggleStatus = async (s) => {
    const action = s.status === 'active' ? 'désactiver' : 'réactiver'
    if (!window.confirm(`Voulez-vous vraiment ${action} le compte de ${s.email} ?`)) return
    try {
      if (s.status === 'active') {
        await deactivateStudent(s.id)
        setSuccess('Compte désactivé')
      } else {
        await activateStudent(s.id)
        setSuccess('Compte réactivé')
      }
      load()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <AdminLayout title="Étudiants" subtitle="Gérer les comptes étudiants">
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
          <option value="active">Actifs</option>
          <option value="disabled">Désactivés</option>
        </select>
        <div className="ms-auto">
          <button type="button" className="btn btn-primary btn-icon" onClick={openCreate}>
            + Ajouter un étudiant
          </button>
        </div>
      </div>

      {loading ? (
        <Loading />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon="👤"
          title={students.length === 0 ? 'Aucun étudiant' : 'Aucun résultat'}
          description={
            students.length === 0
              ? 'Commencez par créer un compte étudiant.'
              : 'Modifiez vos filtres de recherche.'
          }
          actionLabel={students.length === 0 ? '+ Ajouter un étudiant' : null}
          onAction={students.length === 0 ? openCreate : null}
        />
      ) : (
        <div className="page-card">
          <div className="table-responsive">
            <table className="table table-modern table-hover">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Étudiant</th>
                  <th>Email</th>
                  <th>Statut</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((s) => (
                  <tr key={s.id}>
                    <td className="text-muted">#{s.id}</td>
                    <td className="fw-semibold">
                      {s.firstName} {s.lastName}
                    </td>
                    <td>{s.email}</td>
                    <td>
                      {s.status === 'active' ? (
                        <span className="badge badge-soft-success">Actif</span>
                      ) : (
                        <span className="badge badge-soft-danger">Désactivé</span>
                      )}
                    </td>
                    <td className="text-muted small">{s.createdAt || '—'}</td>
                    <td>
                      <div className="d-flex flex-wrap gap-1">
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-primary"
                          onClick={() => openEdit(s)}
                        >
                          Modifier
                        </button>
                        <button
                          type="button"
                          className={`btn btn-sm ${
                            s.status === 'active' ? 'btn-outline-danger' : 'btn-outline-success'
                          }`}
                          onClick={() => handleToggleStatus(s)}
                        >
                          {s.status === 'active' ? 'Désactiver' : 'Réactiver'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-3 py-2 border-top text-muted small">
            {filtered.length} étudiant{filtered.length > 1 ? 's' : ''}
          </div>
        </div>
      )}

      {showModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.45)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow">
              <form onSubmit={handleSave}>
                <div className="modal-header border-0 pb-0">
                  <h5 className="modal-title fw-semibold">
                    {editing ? "Modifier l'étudiant" : 'Ajouter un étudiant'}
                  </h5>
                  <button type="button" className="btn-close" onClick={() => setShowModal(false)} />
                </div>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label fw-semibold">Email</label>
                    <input
                      type="email"
                      className="form-control"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      required
                    />
                  </div>
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label className="form-label fw-semibold">Prénom</label>
                      <input
                        type="text"
                        className="form-control"
                        value={form.firstName}
                        onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                      />
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label fw-semibold">Nom</label>
                      <input
                        type="text"
                        className="form-control"
                        value={form.lastName}
                        onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-semibold">
                      Mot de passe
                      {editing && (
                        <span className="text-muted fw-normal"> (laisser vide pour ne pas changer)</span>
                      )}
                    </label>
                    <input
                      type="password"
                      className="form-control"
                      value={form.password}
                      onChange={(e) => setForm({ ...form, password: e.target.value })}
                      required={!editing}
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

export default Students
