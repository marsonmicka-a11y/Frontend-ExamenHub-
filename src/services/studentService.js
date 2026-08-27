import apiFetch from './api'
import {
  MOCK_STUDENTS,
  nextId,
  delay,
} from '../utils/mockData'

export async function getStudents() {
  await delay()
  return [...MOCK_STUDENTS]
  // return apiFetch('/students')
}

export async function createStudent(data) {
  await delay()
  const student = {
    id: nextId.student++,
    email: data.email,
    firstName: data.firstName || '',
    lastName: data.lastName || '',
    status: 'active',
    createdAt: new Date().toISOString().slice(0, 10),
  }
  MOCK_STUDENTS.push(student)
  return student
  // return apiFetch('/students', { method: 'POST', body: data })
}

export async function updateStudent(id, data) {
  await delay()
  const idx = MOCK_STUDENTS.findIndex((s) => s.id === Number(id))
  if (idx === -1) {
    const err = new Error('Étudiant introuvable')
    err.status = 404
    throw err
  }
  MOCK_STUDENTS[idx] = { ...MOCK_STUDENTS[idx], ...data }
  return MOCK_STUDENTS[idx]
  // return apiFetch(`/students/${id}`, { method: 'PUT', body: data })
}

export async function deactivateStudent(id) {
  await delay()
  const idx = MOCK_STUDENTS.findIndex((s) => s.id === Number(id))
  if (idx === -1) {
    const err = new Error('Étudiant introuvable')
    err.status = 404
    throw err
  }
  MOCK_STUDENTS[idx].status = 'disabled'
  return MOCK_STUDENTS[idx]
  // return apiFetch(`/students/${id}`, { method: 'DELETE' })
}

export async function activateStudent(id) {
  await delay()
  const idx = MOCK_STUDENTS.findIndex((s) => s.id === Number(id))
  if (idx === -1) {
    const err = new Error('Étudiant introuvable')
    err.status = 404
    throw err
  }
  MOCK_STUDENTS[idx].status = 'active'
  return MOCK_STUDENTS[idx]
}
