import { Shield, Stethoscope, UserCheck } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

const ROLE_INFO = {
  Doctor: {
    icon: Stethoscope,
    title: 'Doctor Portal',
    description: 'Clinical review, patient consultations, diagnosis notes, and treatment planning.',
    items: [
      'View assigned patients and clinical intake summaries',
      'Review pre-authorization diagnostic requirements',
      'Additional doctor-specific tools will be added in upcoming phases',
    ],
  },
  Patient: {
    icon: UserCheck,
    title: 'Patient Portal',
    description: 'Personal health demographics, appointment schedule, and authorization tracking.',
    items: [
      'View personal demographic profile',
      'Track insurance pre-authorization status',
      'Additional patient self-service modules will be added in upcoming phases',
    ],
  },
  Admin: {
    icon: Shield,
    title: 'Admin Portal',
    description: 'System administration, role management, and clinic-wide operations oversight.',
    items: [
      'Full access to Front Desk workflows and analytics',
      'Role-based access control configuration',
      'Additional administrative audit and user management tools will be added in upcoming phases',
    ],
  },
}

export default function RolePortalPage() {
  const { user } = useAuth()
  const config = ROLE_INFO[user?.role] || ROLE_INFO.Patient
  const Icon = config.icon

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>{config.title}</h1>
          <p>{config.description}</p>
        </div>
      </div>

      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '18px' }}>
          <div className="stat-icon" style={{ backgroundColor: '#ccfbf1', color: '#0f766e' }}>
            <Icon size={24} />
          </div>
          <div>
            <h2 className="card-title">Signed in as {user?.fullName}</h2>
            <p style={{ fontSize: '14px', color: '#64748b' }}>
              Active Role: <strong>{user?.role}</strong> ({user?.email})
            </p>
          </div>
        </div>

        <ul style={{ paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px', color: '#334155' }}>
          {config.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    </div>
  )
}
