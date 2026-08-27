import { NavLink, useNavigate } from 'react-router-dom'
import { logout } from '../services/authService'

function Sidebar() {
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const linkClass = ({ isActive }) =>
    `nav-link ${isActive ? 'active' : ''}`

  return (
    <div className="sidebar d-flex flex-column p-2">
      <div className="px-3 py-3 border-bottom border-secondary">
        <h5 className="mb-0 text-white">Exam Online</h5>
        <small className="text-white-50">Administration</small>
      </div>
      <nav className="nav flex-column mt-2 flex-grow-1">
        <NavLink to="/admin/dashboard" className={linkClass} end>
          Dashboard
        </NavLink>
        <NavLink to="/admin/students" className={linkClass}>
          Étudiants
        </NavLink>
        <NavLink to="/admin/courses" className={linkClass}>
          Cours
        </NavLink>
        <NavLink to="/admin/exams" className={linkClass}>
          Examens
        </NavLink>
      </nav>
      <div className="p-2 border-top border-secondary">
        <button
          type="button"
          className="btn btn-outline-light btn-sm w-100"
          onClick={handleLogout}
        >
          Déconnexion
        </button>
      </div>
    </div>
  )
}

export default Sidebar
