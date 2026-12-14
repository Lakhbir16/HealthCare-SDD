import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Activity, LogIn } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { authService } from '../services/authService'

const DEMO_ACCOUNTS = [
  { label: 'Front Desk', email: 'frontdesk@care.com', password: 'Password@123' },
  { label: 'Doctor', email: 'doctor@care.com', password: 'Password@123' },
  { label: 'Patient', email: 'patient@care.com', password: 'Password@123' },
  { label: 'Admin', email: 'admin@care.com', password: 'Password@123' },
]

export default function LoginPage() {
  const { loginUser } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('frontdesk@care.com')
  const [password, setPassword] = useState('Password@123')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const data = await authService.login({ email, password })
      loginUser(data)
      if (data.role === 'FrontDesk' || data.role === 'Admin') {
        navigate('/frontdesk/dashboard')
      } else {
        navigate('/portal')
      }
    } catch (err) {
      setError(err.message || 'Unable to sign in')
    } finally {
      setLoading(false)
    }
  }

  const fillDemoAccount = (account) => {
    setEmail(account.email)
    setPassword(account.password)
    setError('')
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '22px' }}>
          <div className="brand-icon">
            <Activity size={22} />
          </div>
          <div>
            <h1 style={{ fontSize: '22px', fontWeight: 700 }}>CareDesk Portal</h1>
            <p style={{ fontSize: '13px', color: '#64748b' }}>Sign in to your healthcare workspace</p>
          </div>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group" style={{ marginBottom: '14px' }}>
            <label>Email Address</label>
            <input
              type="email"
              required
              className="form-control"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="frontdesk@care.com"
            />
          </div>

          <div className="form-group" style={{ marginBottom: '20px' }}>
            <label>Password</label>
            <input
              type="password"
              required
              className="form-control"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
            <LogIn size={17} />
            <span>{loading ? 'Signing in...' : 'Sign In'}</span>
          </button>
        </form>

        <div style={{ marginTop: '24px', paddingTop: '18px', borderTop: '1px solid #e2e8f0' }}>
          <div style={{ fontSize: '12px', fontWeight: 600, color: '#64748b', textTransform: 'uppercase' }}>
            Quick Role Demo Accounts
          </div>
          <div className="demo-grid">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.label}
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => fillDemoAccount(acc)}
              >
                {acc.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
