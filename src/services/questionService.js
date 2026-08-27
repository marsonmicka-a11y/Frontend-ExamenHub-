import apiFetch from './api'
import {
  MOCK_QUESTIONS,
  MOCK_EXAMS,
  nextId,
  delay,
} from '../utils/mockData'

export async function getQuestions(examId) {
  await delay()
  return [...(MOCK_QUESTIONS[examId] || [])]
  // return apiFetch(`/exams/${examId}/questions`)
}

export async function createQuestion(examId, data) {
  await delay()
  const exam = MOCK_EXAMS.find((e) => e.id === Number(examId))
  if (!exam) {
    const err = new Error('Examen introuvable')
    err.status = 404
    throw err
  }
  if (exam.hasAttempts) {
    const err = new Error('Les questions ne peuvent plus être modifiées (tentatives existantes)')
    err.status = 409
    throw err
  }
  if (!data.choices || data.choices.length < 2 || data.choices.length > 6) {
    const err = new Error('Une question doit avoir entre 2 et 6 choix')
    err.status = 400
    throw err
  }
  const correctCount = data.choices.filter((c) => c.isCorrect).length
  if (correctCount !== 1) {
    const err = new Error('Exactement un choix doit être correct')
    err.status = 400
    throw err
  }
  if (!MOCK_QUESTIONS[examId]) MOCK_QUESTIONS[examId] = []
  const question = {
    id: nextId.question++,
    examId: Number(examId),
    statement: data.statement,
    points: data.points || 1,
    choices: data.choices.map((c) => ({
      id: nextId.choice++,
      text: c.text,
      isCorrect: !!c.isCorrect,
    })),
  }
  MOCK_QUESTIONS[examId].push(question)
  return question
  // return apiFetch(`/exams/${examId}/questions`, { method: 'POST', body: data })
}

export async function updateQuestion(id, data) {
  await delay()
  let found = null
  let examId = null
  for (const [eid, list] of Object.entries(MOCK_QUESTIONS)) {
    const q = list.find((q) => q.id === Number(id))
    if (q) {
      found = q
      examId = Number(eid)
      break
    }
  }
  if (!found) {
    const err = new Error('Question introuvable')
    err.status = 404
    throw err
  }
  const exam = MOCK_EXAMS.find((e) => e.id === examId)
  if (exam?.hasAttempts) {
    const err = new Error('Les questions ne peuvent plus être modifiées (tentatives existantes)')
    err.status = 409
    throw err
  }
  if (data.choices) {
    if (data.choices.length < 2 || data.choices.length > 6) {
      const err = new Error('Une question doit avoir entre 2 et 6 choix')
      err.status = 400
      throw err
    }
    const correctCount = data.choices.filter((c) => c.isCorrect).length
    if (correctCount !== 1) {
      const err = new Error('Exactement un choix doit être correct')
      err.status = 400
      throw err
    }
  }
  Object.assign(found, {
    statement: data.statement ?? found.statement,
    points: data.points ?? found.points,
    choices: data.choices
      ? data.choices.map((c) => ({
          id: c.id || nextId.choice++,
          text: c.text,
          isCorrect: !!c.isCorrect,
        }))
      : found.choices,
  })
  return found
  // return apiFetch(`/questions/${id}`, { method: 'PUT', body: data })
}

export async function deleteQuestion(id) {
  await delay()
  for (const [eid, list] of Object.entries(MOCK_QUESTIONS)) {
    const idx = list.findIndex((q) => q.id === Number(id))
    if (idx !== -1) {
      const exam = MOCK_EXAMS.find((e) => e.id === Number(eid))
      if (exam?.hasAttempts) {
        const err = new Error('Les questions ne peuvent plus être supprimées (tentatives existantes)')
        err.status = 409
        throw err
      }
      list.splice(idx, 1)
      return { message: 'Question supprimée' }
    }
  }
  const err = new Error('Question introuvable')
  err.status = 404
  throw err
  // return apiFetch(`/questions/${id}`, { method: 'DELETE' })
}
