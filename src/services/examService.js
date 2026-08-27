import apiFetch from './api'
import {
  MOCK_EXAMS,
  MOCK_COURSES,
  MOCK_QUESTIONS,
  nextId,
  delay,
} from '../utils/mockData'

function getExamStatus(exam) {
  const now = new Date()
  const start = new Date(exam.startDate)
  const end = new Date(exam.endDate)
  if (now < start) return 'À venir'
  if (now > end) return 'Terminé'
  return 'Disponible'
}

export async function getExams() {
  await delay()
  return MOCK_EXAMS.map((e) => ({
    ...e,
    status: getExamStatus(e),
  }))
  // return apiFetch('/exams')
}

export async function getExam(id) {
  await delay()
  const exam = MOCK_EXAMS.find((e) => e.id === Number(id))
  if (!exam) {
    const err = new Error('Examen introuvable')
    err.status = 404
    throw err
  }
  return { ...exam, status: getExamStatus(exam) }
  // return apiFetch(`/exams/${id}`)
}

export async function createExam(data) {
  await delay()
  const course = MOCK_COURSES.find((c) => c.id === Number(data.courseId))
  const exam = {
    id: nextId.exam++,
    name: data.name,
    courseId: Number(data.courseId),
    courseName: course ? course.name : '',
    startDate: data.startDate,
    endDate: data.endDate,
    hasAttempts: false,
  }
  MOCK_EXAMS.push(exam)
  MOCK_QUESTIONS[exam.id] = []
  return exam
  // return apiFetch('/exams', { method: 'POST', body: data })
}

export async function updateExam(id, data) {
  await delay()
  const idx = MOCK_EXAMS.findIndex((e) => e.id === Number(id))
  if (idx === -1) {
    const err = new Error('Examen introuvable')
    err.status = 404
    throw err
  }
  if (MOCK_EXAMS[idx].hasAttempts) {
    const err = new Error('Impossible de modifier un examen qui a déjà des tentatives')
    err.status = 409
    throw err
  }
  const course = data.courseId
    ? MOCK_COURSES.find((c) => c.id === Number(data.courseId))
    : null
  MOCK_EXAMS[idx] = {
    ...MOCK_EXAMS[idx],
    ...data,
    courseId: data.courseId ? Number(data.courseId) : MOCK_EXAMS[idx].courseId,
    courseName: course ? course.name : MOCK_EXAMS[idx].courseName,
  }
  return MOCK_EXAMS[idx]
  // return apiFetch(`/exams/${id}`, { method: 'PUT', body: data })
}

export async function deleteExam(id) {
  await delay()
  const idx = MOCK_EXAMS.findIndex((e) => e.id === Number(id))
  if (idx === -1) {
    const err = new Error('Examen introuvable')
    err.status = 404
    throw err
  }
  if (MOCK_EXAMS[idx].hasAttempts) {
    const err = new Error('Impossible de supprimer un examen qui a des tentatives')
    err.status = 409
    throw err
  }
  MOCK_EXAMS.splice(idx, 1)
  delete MOCK_QUESTIONS[id]
  return { message: 'Examen supprimé' }
  // return apiFetch(`/exams/${id}`, { method: 'DELETE' })
}

/** Student: list available exams (not yet taken, within window) */
export async function getMyExams() {
  await delay()
  // Filter: available window + not already submitted by current student
  // For mock we return exams that are currently available
  const now = new Date()
  return MOCK_EXAMS.filter((e) => {
    const start = new Date(e.startDate)
    const end = new Date(e.endDate)
    return now >= start && now <= end
  }).map((e) => ({
    ...e,
    status: getExamStatus(e),
  }))
  // return apiFetch('/my/exams')
}

/** Student: get exam questions (without isCorrect) */
export async function getMyExam(id) {
  await delay()
  const exam = MOCK_EXAMS.find((e) => e.id === Number(id))
  if (!exam) {
    const err = new Error('Examen introuvable')
    err.status = 404
    throw err
  }
  const now = new Date()
  if (now < new Date(exam.startDate) || now > new Date(exam.endDate)) {
    const err = new Error("Cet examen n'est pas disponible actuellement")
    err.status = 403
    throw err
  }
  const questions = (MOCK_QUESTIONS[exam.id] || []).map((q) => ({
    id: q.id,
    statement: q.statement,
    points: q.points,
    choices: q.choices.map((c) => ({ id: c.id, text: c.text })),
  }))
  return {
    ...exam,
    status: getExamStatus(exam),
    questions,
  }
  // return apiFetch(`/my/exams/${id}`)
}

/** Student: submit answers */
export async function submitExam(id, answers) {
  await delay(500)
  const exam = MOCK_EXAMS.find((e) => e.id === Number(id))
  if (!exam) {
    const err = new Error('Examen introuvable')
    err.status = 404
    throw err
  }
  const now = new Date()
  if (now < new Date(exam.startDate) || now > new Date(exam.endDate)) {
    const err = new Error("La fenêtre de soumission est fermée")
    err.status = 403
    throw err
  }
  // Mark as having attempts
  exam.hasAttempts = true

  const questions = MOCK_QUESTIONS[exam.id] || []
  let score = 0
  let maxScore = 0
  const details = questions.map((q) => {
    maxScore += q.points
    const answer = answers.find((a) => a.questionId === q.id)
    const correctChoice = q.choices.find((c) => c.isCorrect)
    const isCorrect = answer && answer.choiceId === correctChoice?.id
    const points = isCorrect ? q.points : 0
    score += points
    return {
      questionId: q.id,
      statement: q.statement,
      choiceId: answer?.choiceId || null,
      correctChoiceId: correctChoice?.id,
      correct: !!isCorrect,
      points,
      maxPoints: q.points,
      choices: q.choices.map((c) => ({
        id: c.id,
        text: c.text,
        isCorrect: c.isCorrect,
        selected: answer?.choiceId === c.id,
      })),
    }
  })

  const result = {
    id: nextId.result++,
    examId: exam.id,
    examName: exam.name,
    score,
    maxScore,
    submittedAt: new Date().toISOString(),
    details,
    correctCount: details.filter((d) => d.correct).length,
    incorrectCount: details.filter((d) => !d.correct).length,
  }
  return result
  // return apiFetch(`/my/exams/${id}/submit`, { method: 'POST', body: { answers } })
}
