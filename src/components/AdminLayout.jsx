import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { logout, getStoredUser } from '../services/authService'

function AdminLayout({ children, title, subtitle }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const navigate = useNavigate()
  const user = getStoredUser()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const initials = user
    ? ((user.firstName?.[0] || '') + (user.lastName?.[0] || '') || user.email?.[0] || 'A').toUpperCase()
    : 'A'

  const linkClass = ({ isActive }) => `nav-link ${isActive ? 'active' : ''}`

  const closeSidebar = () => setSidebarOpen(false)

  return (
    <div className="admin-shell">
      {/* Backdrop mobile */}
      <div
        className={`sidebar-backdrop ${sidebarOpen ? 'show' : ''}`}
        onClick={closeSidebar}
        aria-hidden="true"
      />

      {/* Sidebar */}
      <aside className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="brand">
          <div className="brand-icon">EO</div>
          <div>
            <div className="fw-bold">Exam Online</div>
            <small className="text-white-50" style={{ fontSize: '0.7rem' }}>
              Administration
            </small>
          </div>
        </div>

        <nav className="nav flex-column mt-3 flex-grow-1">
          <NavLink to="/admin/dashboard" className={linkClass} onClick={closeSidebar} end>
            <span className="nav-icon"></span> Dashboard
          </NavLink>
          <NavLink to="/admin/students" className={linkClass} onClick={closeSidebar}>
            <span className="nav-icon">👤</span> Étudiants
          </NavLink>
          <NavLink to="/admin/courses" className={linkClass} onClick={closeSidebar}>
            <span className="nav-icon"></span> COURS
          </NavLink>
          <NavLink to="/admin/exams" className={linkClass} onClick={closeSidebar}>
            <span className="nav-icon"></span> EXAMENS
          </NavLink>
        </nav>

        <div className="admin-sidebar-footer">
          <div className="d-flex align-items-center gap-2 mb-2">
            <div className="user-avatar" style={{ width: 32, height: 32, fontSize: '0.75rem' }}>
              {initials}
            </div>
            <div className="overflow-hidden">
              <div className="text-white small text-truncate fw-semibold">
                {user?.firstName || user?.email || 'Admin'}
              </div>
              <div className="text-white-50" style={{ fontSize: '0.7rem' }}>
                {user?.role}
              </div>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-outline-light btn-sm w-100"
            onClick={handleLogout}
          >
            Déconnexion
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="admin-main">
        <header className="admin-topbar">
          <div className="d-flex align-items-center gap-2">
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm d-lg-none"
              onClick={() => setSidebarOpen(true)}
              aria-label="Ouvrir le menu"
            >
              ☰
            </button>
            <div>
              {title && <h1 className="page-title h5 mb-0">{title}</h1>}
              {subtitle && <p className="page-subtitle d-none d-sm-block">{subtitle}</p>}
            </div>
          </div>
          <div className="d-flex align-items-center gap-2">
            <div className="d-none d-md-block text-end me-1">
              <div className="small fw-semibold">
                {user?.firstName} {user?.lastName}
              </div>
              <div className="text-muted" style={{ fontSize: '0.7rem' }}>
                {user?.email}
              </div>
            </div>
            <div className="user-avatar">{initials}</div>
          </div>
        </header>

        <main className="admin-content">{children}</main>
      </div>
    </div>
  )
}

export default AdminLayout
