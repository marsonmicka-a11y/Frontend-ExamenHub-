import { NavLink, useNavigate } from 'react-router-dom'
import { logout, getStoredUser } from '../services/authService'

function StudentLayout({ children }) {
  const navigate = useNavigate()
  const user = getStoredUser()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const initials = user
    ? ((user.firstName?.[0] || '') + (user.lastName?.[0] || '') || user.email?.[0] || 'E').toUpperCase()
    : 'E'

  const linkClass = ({ isActive }) => `nav-link ${isActive ? 'active' : ''}`

  return (
    <div className="student-shell">
      <nav className="navbar navbar-expand-lg student-navbar navbar-dark">
        <div className="container">
          <NavLink className="navbar-brand fw-bold d-flex align-items-center gap-2" to="/student/exams">
            <span
              className="d-inline-flex align-items-center justify-content-center rounded-3 bg-primary"
              style={{ width: 32, height: 32, fontSize: '0.75rem' }}
            >
              EO
            </span>
            Exam Online
          </NavLink>

          <button
            className="navbar-toggler border-0"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#studentNav"
            aria-controls="studentNav"
            aria-expanded="false"
            aria-label="Menu"
          >
            <span className="navbar-toggler-icon" />
          </button>

          <div className="collapse navbar-collapse" id="studentNav">
            <ul className="navbar-nav me-auto mb-2 mb-lg-0 gap-1">
              <li className="nav-item">
                <NavLink to="/student/exams" className={linkClass} end>
                  Examens
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink to="/student/history" className={linkClass}>
                  Historique
                </NavLink>
              </li>
            </ul>
            <div className="d-flex align-items-center gap-2">
              <div className="user-avatar" style={{ width: 32, height: 32, fontSize: '0.75rem' }}>
                {initials}
              </div>
              <span className="text-white-50 small d-none d-sm-inline">
                {user?.firstName || user?.email}
              </span>
              <button
                type="button"
                className="btn btn-outline-light btn-sm"
                onClick={handleLogout}
              >
                Déconnexion
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="student-content">
        <div className="container">{children}</div>
      </div>
    </div>
  )
}

export default StudentLayout
