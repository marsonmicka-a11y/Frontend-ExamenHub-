import apiFetch from './api'
import { MOCK_USERS } from '../utils/mockData'

/**
 * Login – currently uses mock data.
 * When the backend is ready, remove the mock branch and keep only the API call.
 */
export async function login(email, password) {
  // ---- MOCK (remove when backend is available) ----
  await delay(400)
  const user = MOCK_USERS.find(
    (u) => u.email === email && u.password === password
  )
  if (!user) {
    const err = new Error('Email ou mot de passe incorrect')
    err.status = 401
    throw err
  }
  if (user.status === 'disabled') {
    const err = new Error('Compte désactivé. Contactez l\'administrateur.')
    err.status = 403
    throw err
  }
  const { password: _, ...safeUser } = user
  const token = `mock-jwt-${user.id}-${user.role}`
  return { token, user: safeUser }
  // ---- END MOCK ----

  // Real API (uncomment when backend is ready):
  // return apiFetch('/auth/login', {
  //   method: 'POST',
  //   body: { email, password },
  // })
}

export function logout() {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem('user')
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function getToken() {
  return localStorage.getItem('token')
}

export function isAuthenticated() {
  return !!getToken() && !!getStoredUser()
}

function delay(ms) {
  return new Promise((r) => setTimeout(r, ms))
}
