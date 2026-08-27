import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import StudentLayout from '../../components/StudentLayout'
import Loading from '../../components/Loading'

function Result() {
  const { id } = useParams()
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const raw = sessionStorage.getItem(`result-${id}`)
    if (raw) {
      try {
        setResult(JSON.parse(raw))
      } catch {
        setResult(null)
      }
    }
    setLoading(false)
  }, [id])

  if (loading) {
    return (
      <StudentLayout>
        <Loading fullPage />
      </StudentLayout>
    )
  }

  if (!result) {
    return (
      <StudentLayout>
        <div className="text-center py-5">
          <p className="text-muted">Aucun résultat disponible. Passez d'abord l'examen.</p>
          <Link to="/student/exams" className="btn btn-primary">
            Voir les examens
          </Link>
        </div>
      </StudentLayout>
    )
  }

  const pct = result.maxScore > 0 ? Math.round((result.score / result.maxScore) * 100) : 0
  const passed = pct >= 50

  return (
    <StudentLayout>
      <h2 className="page-title h3 mb-4">Résultat — {result.examName}</h2>

      <div className="page-card mb-4">
        <div className="card-body text-center py-5">
          <p className="text-muted mb-2 text-uppercase small fw-semibold">Votre note</p>
          <p className={`result-score mb-2 ${passed ? 'text-success' : 'text-danger'}`}>
            {result.score} / {result.maxScore}
          </p>
          <p className="fs-4 text-muted mb-3">{pct}%</p>
          {passed ? (
            <span className="badge bg-success fs-6 px-3 py-2">Admis</span>
          ) : (
            <span className="badge bg-danger fs-6 px-3 py-2">Non admis</span>
          )}
          <div className="d-flex justify-content-center gap-4 mt-4">
            <div className="text-success">
              <span className="fw-bold fs-5">✓ {result.correctCount}</span>
              <div className="small">bonne(s)</div>
            </div>
            <div className="text-danger">
              <span className="fw-bold fs-5">✗ {result.incorrectCount}</span>
              <div className="small">mauvaise(s)</div>
            </div>
          </div>
        </div>
      </div>

      <h4 className="fw-semibold mb-3">Correction complète</h4>
      <div className="d-flex flex-column gap-3 mb-4">
        {(result.details || []).map((d, idx) => (
          <div
            key={d.questionId}
            className={`card shadow-sm border-0 border-start border-4 ${
              d.correct ? 'border-success' : 'border-danger'
            }`}
          >
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-2">
                <h6 className="mb-0 fw-semibold">
                  Question {idx + 1}{' '}
                  {d.correct ? (
                    <span className="badge badge-soft-success ms-1">Correct</span>
                  ) : (
                    <span className="badge badge-soft-danger ms-1">Incorrect</span>
                  )}
                </h6>
                <span className="badge bg-secondary">
                  {d.points} / {d.maxPoints} pt
                </span>
              </div>
              <p className="mb-3">{d.statement}</p>
              <div className="d-flex flex-column gap-1">
                {(d.choices || []).map((c) => {
                  let cls = 'p-2 rounded border'
                  if (c.isCorrect) cls += ' choice-correct'
                  else if (c.selected && !c.isCorrect) cls += ' choice-incorrect'
                  return (
                    <div key={c.id} className={cls}>
                      {c.selected && <strong>→ </strong>}
                      {c.text}
                      {c.isCorrect && (
                        <span className="badge bg-success ms-2">Bonne réponse</span>
                      )}
                      {c.selected && !c.isCorrect && (
                        <span className="badge bg-danger ms-2">Votre choix</span>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="d-flex flex-wrap gap-2">
        <Link to="/student/exams" className="btn btn-primary">
          Retour aux examens
        </Link>
        <Link to="/student/history" className="btn btn-outline-secondary">
          Voir l'historique
        </Link>
      </div>
    </StudentLayout>
  )
}

export default Result
