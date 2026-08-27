import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { login } from '../services/authService'
import AlertMessage from '../components/AlertMessage'

function Login() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [touched, setTouched] = useState({})

  const emailError =
    touched.email && !email.trim()
      ? "L'email est requis"
      : touched.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
        ? 'Email invalide'
        : ''
  const passwordError = touched.password && !password ? 'Le mot de passe est requis' : ''

  const handleSubmit = async (e) => {
    e.preventDefault()
    setTouched({ email: true, password: true })
    setError('')

    if (!email.trim() || !password) {
      setError("Veuillez renseigner l'email et le mot de passe")
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Format d'email invalide")
      return
    }

    setLoading(true)
    try {
      const { token, user } = await login(email.trim(), password)
      localStorage.setItem('token', token)
      localStorage.setItem('user', JSON.stringify(user))
      if (user.role === 'ADMIN') {
        navigate('/admin/dashboard')
      } else {
        navigate('/student/exams')
      }
    } catch (err) {
      setError(err.message || 'Erreur de connexion')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <div className="card login-card shadow-lg">
        <div className="card-body">
          <div className="text-center mb-4">
            <div className="login-brand">EO</div>
            <h1 className="h3 fw-bold text-dark mb-1">Exam Online</h1>
            <p className="text-muted mb-0">Connexion a votre compte</p>
          </div>

          <AlertMessage type="danger" message={error} onClose={() => setError('')} />

          <form onSubmit={handleSubmit} noValidate>
            <div className="mb-3">
              <label htmlFor="email" className="form-label fw-semibold">Email</label>
              <input
                type="email"
                id="email"
                className={`form-control form-control-lg ${emailError ? 'is-invalid' : ''}`}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onBlur={() => setTouched((t) => ({ ...t, email: true }))}
                placeholder="votre@email.com"
                autoComplete="username"
                disabled={loading}
              />
              {emailError && <div className="invalid-feedback">{emailError}</div>}
            </div>

            <div className="mb-4">
              <label htmlFor="password" className="form-label fw-semibold">Mot de passe</label>
              <div className="input-group input-group-lg">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  className={`form-control ${passwordError ? 'is-invalid' : ''}`}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onBlur={() => setTouched((t) => ({ ...t, password: true }))}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  disabled={loading}
                />
                <button
                  type="button"
                  className="btn btn-outline-secondary password-toggle"
                  onClick={() => setShowPassword((v) => !v)}
                  tabIndex={-1}
                  aria-label={showPassword ? 'Masquer' : 'Afficher'}
                >
                  {showPassword ? 'Masquer' : 'Voir'}
                </button>
              </div>
              {passwordError && <div className="text-danger small mt-1">{passwordError}</div>}
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg w-100 fw-semibold"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" role="status" />
                  Connexion...
                </>
              ) : (
                'Se connecter'
              )}
            </button>
          </form>

          <div className="mt-4 p-3 rounded-3 bg-light border small text-muted">
            <div className="fw-semibold text-dark mb-1">Comptes de demonstration</div>
            <div>Admin : <code>admin@exam.online</code> / <code>admin123</code></div>
            <div>Etudiant : <code>jean@gmail.com</code> / <code>etudiant123</code></div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Login
