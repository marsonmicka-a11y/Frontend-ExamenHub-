import { useEffect, useState, useMemo } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import StudentLayout from '../../components/StudentLayout'
import Loading from '../../components/Loading'
import AlertMessage from '../../components/AlertMessage'
import { getMyExam, submitExam } from '../../services/examService'

function TakeExam() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [exam, setExam] = useState(null)
  const [answers, setAnswers] = useState({})
  const [currentIndex, setCurrentIndex] = useState(0)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [showConfirm, setShowConfirm] = useState(false)

  useEffect(() => {
    getMyExam(id)
      .then((data) => {
        setExam(data)
        const init = {}
        ;(data.questions || []).forEach((q) => {
          init[q.id] = null
        })
        setAnswers(init)
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [id])

  const questions = exam?.questions || []
  const total = questions.length
  const current = questions[currentIndex]
  const answeredCount = useMemo(
    () => Object.values(answers).filter((v) => v != null).length,
    [answers]
  )
  const progressPct = total > 0 ? Math.round((answeredCount / total) * 100) : 0

  const handleSelect = (questionId, choiceId) => {
    setAnswers((prev) => ({ ...prev, [questionId]: choiceId }))
  }

  const goNext = () => {
    if (currentIndex < total - 1) setCurrentIndex((i) => i + 1)
  }

  const goPrev = () => {
    if (currentIndex > 0) setCurrentIndex((i) => i - 1)
  }

  const doSubmit = async () => {
    setShowConfirm(false)
    setSubmitting(true)
    setError('')
    try {
      const payload = Object.entries(answers)
        .filter(([, choiceId]) => choiceId != null)
        .map(([questionId, choiceId]) => ({
          questionId: Number(questionId),
          choiceId: Number(choiceId),
        }))
      const result = await submitExam(id, payload)
      sessionStorage.setItem(`result-${id}`, JSON.stringify(result))
      navigate(`/student/exams/${id}/result`)
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <StudentLayout>
        <Loading fullPage message="Chargement de l'examen..." />
      </StudentLayout>
    )
  }

  if (error && !exam) {
    return (
      <StudentLayout>
        <AlertMessage type="danger" message={error} />
        <Link to="/student/exams" className="btn btn-primary">
          Retour
        </Link>
      </StudentLayout>
    )
  }

  return (
    <StudentLayout>
      <div className="mb-3">
        <Link to="/student/exams" className="btn btn-sm btn-outline-secondary">
          ← Quitter
        </Link>
      </div>

      <div className="page-card mb-4">
        <div className="card-body">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <div>
              <h2 className="h4 fw-bold mb-0">{exam?.name}</h2>
              <p className="text-muted small mb-0">{exam?.courseName}</p>
            </div>
            <div className="text-end">
              <span className="badge bg-primary fs-6">
                Question {currentIndex + 1} / {total}
              </span>
            </div>
          </div>

          <div className="d-flex justify-content-between small text-muted mb-1">
            <span>
              {answeredCount} répondue{answeredCount !== 1 ? 's' : ''} sur {total}
            </span>
            <span>{progressPct}%</span>
          </div>
          <div className="exam-progress-bar mb-3">
            <div className="bar" style={{ width: `${progressPct}%` }} />
          </div>

          <div className="d-flex flex-wrap gap-1">
            {questions.map((q, idx) => (
              <button
                key={q.id}
                type="button"
                className={`question-nav-dot ${
                  answers[q.id] != null ? 'answered' : ''
                } ${idx === currentIndex ? 'current' : ''}`}
                onClick={() => setCurrentIndex(idx)}
                title={`Question ${idx + 1}`}
              >
                {idx + 1}
              </button>
            ))}
          </div>
        </div>
      </div>

      <AlertMessage type="danger" message={error} onClose={() => setError('')} />

      {current && (
        <div className="card question-card mb-4">
          <div className="card-body p-4">
            <div className="d-flex justify-content-between align-items-start mb-3">
              <h5 className="fw-semibold mb-0">
                Question {currentIndex + 1}
              </h5>
              <span className="badge bg-secondary">{current.points} pt</span>
            </div>
            <p className="fs-5 mb-4">{current.statement}</p>
            <div className="d-flex flex-column gap-2">
              {current.choices.map((c) => {
                const selected = answers[current.id] === c.id
                return (
                  <label
                    key={c.id}
                    className={`p-3 rounded border d-flex align-items-center gap-3 ${
                      selected ? 'choice-selected' : ''
                    }`}
                    style={{ cursor: 'pointer' }}
                  >
                    <input
                      className="form-check-input m-0"
                      type="radio"
                      name={`q-${current.id}`}
                      checked={selected}
                      onChange={() => handleSelect(current.id, c.id)}
                    />
                    <span>{c.text}</span>
                  </label>
                )
              })}
            </div>
          </div>
        </div>
      )}

      <div className="d-flex flex-wrap justify-content-between gap-2">
        <button
          type="button"
          className="btn btn-outline-secondary"
          onClick={goPrev}
          disabled={currentIndex === 0}
        >
          ← Précédent
        </button>
        <div className="d-flex gap-2">
          {currentIndex < total - 1 ? (
            <button type="button" className="btn btn-primary" onClick={goNext}>
              Suivant →
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-success btn-lg"
              onClick={() => setShowConfirm(true)}
              disabled={submitting}
            >
              Terminer l'examen
            </button>
          )}
        </div>
      </div>

      {showConfirm && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.45)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow">
              <div className="modal-header border-0">
                <h5 className="modal-title fw-semibold">Confirmer la soumission</h5>
                <button type="button" className="btn-close" onClick={() => setShowConfirm(false)} />
              </div>
              <div className="modal-body">
                <p>
                  Vous ne pourrez plus modifier vos réponses après la soumission.
                  Voulez-vous vraiment envoyer votre copie ?
                </p>
                <div className="alert alert-info mb-0">
                  Réponses sélectionnées : <strong>{answeredCount}</strong> / {total}
                  {answeredCount < total && (
                    <span className="d-block small mt-1">
                      Les questions non répondues vaudront 0 point.
                    </span>
                  )}
                </div>
              </div>
              <div className="modal-footer border-0">
                <button type="button" className="btn btn-light" onClick={() => setShowConfirm(false)}>
                  Annuler
                </button>
                <button
                  type="button"
                  className="btn btn-success"
                  onClick={doSubmit}
                  disabled={submitting}
                >
                  {submitting ? 'Soumission...' : 'Confirmer et soumettre'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </StudentLayout>
  )
}

export default TakeExam
