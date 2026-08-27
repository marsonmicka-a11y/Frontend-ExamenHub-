import apiFetch from './api'
import { MOCK_COURSES, MOCK_EXAMS, nextId, delay } from '../utils/mockData'

export async function getCourses() {
  await delay()
  return [...MOCK_COURSES]
  // return apiFetch('/courses')
}

export async function createCourse(data) {
  await delay()
  const course = {
    id: nextId.course++,
    name: data.name,
    description: data.description || '',
  }
  MOCK_COURSES.push(course)
  return course
  // return apiFetch('/courses', { method: 'POST', body: data })
}

export async function updateCourse(id, data) {
  await delay()
  const idx = MOCK_COURSES.findIndex((c) => c.id === Number(id))
  if (idx === -1) {
    const err = new Error('Cours introuvable')
    err.status = 404
    throw err
  }
  MOCK_COURSES[idx] = { ...MOCK_COURSES[idx], ...data }
  return MOCK_COURSES[idx]
  // return apiFetch(`/courses/${id}`, { method: 'PUT', body: data })
}

export async function deleteCourse(id) {
  await delay()
  const hasExams = MOCK_EXAMS.some((e) => e.courseId === Number(id))
  if (hasExams) {
    const err = new Error('Impossible de supprimer un cours qui possède des examens')
    err.status = 409
    throw err
  }
  const idx = MOCK_COURSES.findIndex((c) => c.id === Number(id))
  if (idx === -1) {
    const err = new Error('Cours introuvable')
    err.status = 404
    throw err
  }
  MOCK_COURSES.splice(idx, 1)
  return { message: 'Cours supprimé' }
  // return apiFetch(`/courses/${id}`, { method: 'DELETE' })
}
