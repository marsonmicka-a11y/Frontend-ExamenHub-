import apiFetch from './api'
import { MOCK_RESULTS, delay } from '../utils/mockData'

export async function getExamResults(examId) {
  await delay()
  return MOCK_RESULTS.filter((r) => r.examId === Number(examId))
  // return apiFetch(`/exams/${examId}/results`)
}

export async function getMyResults() {
  await delay()
  // In real app, backend filters by authenticated student
  // For mock we return all (simulating the logged-in student)
  return MOCK_RESULTS.map((r) => ({
    id: r.id,
    examId: r.examId,
    examName: r.examName,
    score: r.score,
    maxScore: r.maxScore,
    submittedAt: r.submittedAt,
  }))
  // return apiFetch('/my/results')
}

export async function getDashboardStats() {
  await delay()
  return {
    students: 3,
    courses: 3,
    exams: 3,
    results: MOCK_RESULTS.length,
  }
  // return apiFetch('/admin/stats')  // or derive from existing endpoints
}
