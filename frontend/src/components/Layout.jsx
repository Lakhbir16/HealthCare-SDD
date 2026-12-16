import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  Activity,
  ClipboardCheck,
  LayoutDashboard,
  LogOut,
  Shield,
  Stethoscope,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const NAV_BY_ROLE = {
  FrontDesk: [
    { to: '/frontdesk/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/frontdesk/register', label: 'Patient Registration', icon: UserPlus },
    { to: '/frontdesk/demographics', label: 'Patient Demographics', icon: Users },
    { to: '/frontdesk/pre-authorization', label: 'Pre-Authorization', icon: ClipboardCheck },
  ],
  Admin: [
    { to: '/frontdesk/dashboard', label: 'Front Desk Dashboard', icon: LayoutDashboard },
    { to: '/frontdesk/register', label: 'Patient Registration', icon: UserPlus },
    { to: '/frontdesk/demographics', label: 'Patient Demographics', icon: Users },
    { to: '/frontdesk/pre-authorization', label: 'Pre-Authorization', icon: ClipboardCheck },
    { to: '/portal', label: 'Admin Portal', icon: Shield },
  ],
  Doctor: [{ to: '/portal', label: 'Doctor Portal', icon: Stethoscope }],
  Patient: [{ to: '/portal', label: 'Patient Portal', icon: UserCheck }],
}

export default function Layout() {
  const { user, logoutUser } = useAuth()
  const navigate = useNavigate()
  const navItems = NAV_BY_ROLE[user?.role] || []

  const handleLogout = () => {
    logoutUser()
    navigate('/login')
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <Activity size={22} />
          </div>
          <div className="brand-text">
            <h2>CareDesk</h2>
            <span>Healthcare Suite</span>
          </div>
        </div>

        <nav className="nav-list">
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            )
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="user-box">
            <div className="user-meta">
              <div className="name">{user?.fullName}</div>
              <div className="role">{user?.role}</div>
            </div>
            <button
              type="button"
              className="btn-icon"
              onClick={handleLogout}
              title="Sign Out"
              aria-label="Sign out"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-title">Healthcare Operations Portal</div>
          <div className="topbar-right">
            <span className="badge badge-teal">{user?.role}</span>
            <span style={{ fontSize: '14px', color: '#475569' }}>{user?.email}</span>
          </div>
        </header>
        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
