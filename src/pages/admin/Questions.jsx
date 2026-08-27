import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import AdminLayout from '../../components/AdminLayout'
import Loading from '../../components/Loading'
import AlertMessage from '../../components/AlertMessage'
import EmptyState from '../../components/EmptyState'
import { getExam } from '../../services/examService'
import {
  getQuestions,
  createQuestion,
  updateQuestion,
  deleteQuestion,
} from '../../services/questionService'

function emptyChoices() {
  return [
    { text: '', isCorrect: true },
    { text: '', isCorrect: false },
  ]
}

function Questions() {
  const { id: examId } = useParams()
  const [exam, setExam] = useState(null)
  const [questions, setQuestions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ statement: '', points: 1, choices: emptyChoices() })
  const [saving, setSaving] = useState(false)

  const locked = exam?.hasAttempts

  const load = () => {
    setLoading(true)
    Promise.all([getExam(examId), getQuestions(examId)])
      .then(([ex, qs]) => {
        setExam(ex)
        setQuestions(qs)
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [examId])

  const openCreate = () => {
    setEditing(null)
    setForm({ statement: '', points: 1, choices: emptyChoices() })
    setShowModal(true)
  }

  const openEdit = (q) => {
    setEditing(q)
    setForm({
      statement: q.statement,
      points: q.points,
      choices: q.choices.map((c) => ({ text: c.text, isCorrect: c.isCorrect, id: c.id })),
    })
    setShowModal(true)
  }

  const addChoice = () => {
    if (form.choices.length >= 6) return
    setForm({ ...form, choices: [...form.choices, { text: '', isCorrect: false }] })
  }

  const removeChoice = (idx) => {
    if (form.choices.length <= 2) return
    const choices = form.choices.filter((_, i) => i !== idx)
    if (!choices.some((c) => c.isCorrect)) choices[0].isCorrect = true
    setForm({ ...form, choices })
  }

  const setCorrect = (idx) => {
    setForm({
      ...form,
      choices: form.choices.map((c, i) => ({ ...c, isCorrect: i === idx })),
    })
  }

  const updateChoiceText = (idx, text) => {
    const choices = [...form.choices]
    choices[idx] = { ...choices[idx], text }
    setForm({ ...form, choices })
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      if (editing) {
        await updateQuestion(editing.id, form)
        setSuccess('Question modifiée')
      } else {
        await createQuestion(examId, form)
        setSuccess('Question créée')
      }
      setShowModal(false)
      load()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (q) => {
    if (!window.confirm('Supprimer cette question ?')) return
    try {
      await deleteQuestion(q.id)
      setSuccess('Question supprimée')
      load()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <AdminLayout
      title={`Questions — ${exam?.name || '...'}`}
      subtitle={locked ? 'Examen verrouillé (tentatives existantes)' : 'Éditeur de questionnaire'}
    >
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <Link to="/admin/exams" className="btn btn-sm btn-outline-secondary">
          ← Retour aux examens
        </Link>
        <button
          type="button"
          className="btn btn-primary btn-icon"
          onClick={openCreate}
          disabled={locked}
        >
          + Ajouter une question
        </button>
      </div>

      {locked && (
        <div className="alert alert-warning d-flex align-items-center gap-2">
          <span>⚠</span>
          <span>
            Cet examen a déjà reçu des tentatives. Les questions ne peuvent plus être modifiées ni
            supprimées.
          </span>
        </div>
      )}

      <AlertMessage type="danger" message={error} onClose={() => setError('')} />
      <AlertMessage type="success" message={success} onClose={() => setSuccess('')} />

      {loading ? (
        <Loading />
      ) : questions.length === 0 ? (
        <EmptyState
          icon="❓"
          title="Aucune question"
          description="Ajoutez des questions à cet examen (2 à 6 choix, une seule bonne réponse)."
          actionLabel={locked ? null : '+ Ajouter une question'}
          onAction={locked ? null : openCreate}
        />
      ) : (
        <div className="d-flex flex-column gap-3">
          {questions.map((q, idx) => (
            <div key={q.id} className="card question-card">
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-2">
                  <h6 className="mb-0 fw-semibold">
                    Question {idx + 1}{' '}
                    <span className="badge bg-secondary ms-1">{q.points} pt</span>
                  </h6>
                  {!locked && (
                    <div className="d-flex gap-1">
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-primary"
                        onClick={() => openEdit(q)}
                      >
                        Modifier
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => handleDelete(q)}
                      >
                        Supprimer
                      </button>
                    </div>
                  )}
                </div>
                <p className="mb-3">{q.statement}</p>
                <div className="d-flex flex-column gap-1">
                  {q.choices.map((c) => (
                    <div
                      key={c.id}
                      className={`p-2 rounded border ${c.isCorrect ? 'choice-correct' : ''}`}
                    >
                      <span className="me-2">{c.isCorrect ? '●' : '○'}</span>
                      {c.text}
                      {c.isCorrect && (
                        <span className="badge bg-success ms-2">Correct</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.45)' }}>
          <div className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
            <div className="modal-content border-0 shadow">
              <form onSubmit={handleSave}>
                <div className="modal-header border-0 pb-0">
                  <h5 className="modal-title fw-semibold">
                    {editing ? 'Modifier la question' : 'Ajouter une question'}
                  </h5>
                  <button type="button" className="btn-close" onClick={() => setShowModal(false)} />
                </div>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label fw-semibold">Énoncé</label>
                    <textarea
                      className="form-control"
                      rows="2"
                      value={form.statement}
                      onChange={(e) => setForm({ ...form, statement: e.target.value })}
                      required
                    />
                  </div>
                  <div className="mb-3" style={{ maxWidth: 120 }}>
                    <label className="form-label fw-semibold">Points</label>
                    <input
                      type="number"
                      className="form-control"
                      min="1"
                      max="20"
                      value={form.points}
                      onChange={(e) => setForm({ ...form, points: Number(e.target.value) })}
                      required
                    />
                  </div>
                  <label className="form-label fw-semibold">
                    Choix (2 à 6) — cochez la bonne réponse
                  </label>
                  {form.choices.map((c, idx) => (
                    <div key={idx} className="input-group mb-2">
                      <div className="input-group-text">
                        <input
                          type="radio"
                          name="correctChoice"
                          checked={c.isCorrect}
                          onChange={() => setCorrect(idx)}
                          title="Bonne réponse"
                        />
                      </div>
                      <input
                        type="text"
                        className="form-control"
                        placeholder={`Choix ${idx + 1}`}
                        value={c.text}
                        onChange={(e) => updateChoiceText(idx, e.target.value)}
                        required
                      />
                      <button
                        type="button"
                        className="btn btn-outline-danger"
                        onClick={() => removeChoice(idx)}
                        disabled={form.choices.length <= 2}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-secondary"
                    onClick={addChoice}
                    disabled={form.choices.length >= 6}
                  >
                    + Ajouter un choix
                  </button>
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

export default Questions
