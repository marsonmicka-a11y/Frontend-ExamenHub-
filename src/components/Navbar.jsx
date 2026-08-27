import { useNavigate } from 'react-router-dom'
import { logout, getStoredUser } from '../services/authService'

function Navbar() {
  const navigate = useNavigate()
  const user = getStoredUser()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark shadow-sm">
      <div className="container-fluid">
        <span className="navbar-brand fw-bold mb-0">Exam Online</span>
        <div className="d-flex align-items-center gap-3">
          {user && (
            <>
              <span className="text-light small">
                {user.firstName || user.email}
                <span className="badge bg-secondary ms-2">{user.role}</span>
              </span>
              <button
                type="button"
                className="btn btn-outline-light btn-sm"
                onClick={handleLogout}
              >
                Déconnexion
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}

export default Navbar
