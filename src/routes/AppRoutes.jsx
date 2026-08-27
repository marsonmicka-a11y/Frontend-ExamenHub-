import { Routes, Route, Navigate } from 'react-router-dom'
import ProtectedRoute from '../components/ProtectedRoute'
import Login from '../pages/Login'
import Dashboard from '../pages/admin/Dashboard'
import Students from '../pages/admin/Students'
import Courses from '../pages/admin/Courses'
import Exams from '../pages/admin/Exams'
import Questions from '../pages/admin/Questions'
import Results from '../pages/admin/Results'
import StudentExams from '../pages/student/Exams'
import TakeExam from '../pages/student/TakeExam'
import Result from '../pages/student/Result'
import History from '../pages/student/History'

function NotFound() {
  return (
    <div className="container py-5 text-center">
      <h1 className="display-4">404</h1>
      <p className="lead">Page introuvable</p>
      <a href="/login" className="btn btn-primary">
        Retour à la connexion
      </a>
    </div>
  )
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<Navigate to="/login" replace />} />

      {/* Admin */}
      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute role="ADMIN">
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/students"
        element={
          <ProtectedRoute role="ADMIN">
            <Students />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/courses"
        element={
          <ProtectedRoute role="ADMIN">
            <Courses />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/exams"
        element={
          <ProtectedRoute role="ADMIN">
            <Exams />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/exams/:id/questions"
        element={
          <ProtectedRoute role="ADMIN">
            <Questions />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/exams/:id/results"
        element={
          <ProtectedRoute role="ADMIN">
            <Results />
          </ProtectedRoute>
        }
      />

      {/* Student */}
      <Route
        path="/student/exams"
        element={
          <ProtectedRoute role="STUDENT">
            <StudentExams />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/exams/:id"
        element={
          <ProtectedRoute role="STUDENT">
            <TakeExam />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/exams/:id/result"
        element={
          <ProtectedRoute role="STUDENT">
            <Result />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/history"
        element={
          <ProtectedRoute role="STUDENT">
            <History />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}

export default AppRoutes
