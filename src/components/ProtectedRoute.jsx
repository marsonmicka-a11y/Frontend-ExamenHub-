import { Navigate } from 'react-router-dom'
import { getToken, getStoredUser } from '../services/authService'

function ProtectedRoute({ role, children }) {
  const token = getToken()
  const user = getStoredUser()

  if (!token || !user) {
    return <Navigate to="/login" replace />
  }

  if (role && user.role !== role) {
    // Redirect to the correct space based on role
    if (user.role === 'ADMIN') {
      return <Navigate to="/admin/dashboard" replace />
    }
    return <Navigate to="/student/exams" replace />
  }

  return children
}

export default ProtectedRoute
