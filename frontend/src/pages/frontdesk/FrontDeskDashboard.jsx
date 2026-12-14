import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Bot,
  ClipboardCheck,
  Clock,
  Sparkles,
  UserPlus,
  Users,
} from 'lucide-react'
import StatCard from '../../components/StatCard'
import { dashboardService } from '../../services/dashboardService'

function getStatusBadgeClass(status) {
  if (status === 'Approved') return 'badge-green'
  if (status === 'Denied') return 'badge-red'
  if (status === 'In Review') return 'badge-blue'
  return 'badge-amber'
}

export default function FrontDeskDashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    dashboardService
      .getFrontDeskDashboard()
      .then((res) => {
        if (active) setData(res)
      })
      .catch((err) => {
        if (active) setError(err.message || 'Failed to load dashboard')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  if (loading) {
    return <div className="card">Loading Front Desk dashboard...</div>
  }

  if (error) {
    return <div className="alert alert-error">{error}</div>
  }

  const maxDaily = Math.max(1, ...(data?.dailyRegistrations || []).map((d) => d.totalCount))

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Front Desk Dashboard</h1>
          <p>Overview of patient registrations, demographics, and pre-authorization activity</p>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <Link to="/frontdesk/register" className="btn btn-primary">
            <UserPlus size={16} />
            <span>Register Patient</span>
          </Link>
          <Link to="/frontdesk/pre-authorization" className="btn btn-accent">
            <ClipboardCheck size={16} />
            <span>New Pre-Authorization</span>
          </Link>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard
          title="Total Patients"
          value={data.totalPatients}
          subtitle={`${data.todayRegistrations} registered today`}
          icon={Users}
          iconBg="#dbeafe"
          iconColor="#1d4ed8"
        />
        <StatCard
          title="AI Registrations"
          value={data.aiRegistrations}
          subtitle={`${data.manualRegistrations} manual registrations`}
          icon={Sparkles}
          iconBg="#ccfbf1"
          iconColor="#0f766e"
        />
        <StatCard
          title="Pre-Authorizations"
          value={data.totalPreAuthorizations}
          subtitle={`${data.approvedPreAuthorizations} approved`}
          icon={ClipboardCheck}
          iconBg="#dcfce7"
          iconColor="#15803d"
        />
        <StatCard
          title="Pending Reviews"
          value={data.pendingPreAuthorizations}
          subtitle="Awaiting insurer decision"
          icon={Clock}
          iconBg="#fef3c7"
          iconColor="#b45309"
        />
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">7-Day Registration Statistics</h2>
            <div style={{ display: 'flex', gap: '12px', fontSize: '12px' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                <span style={{ width: 10, height: 10, borderRadius: 3, background: '#2563eb' }} />
                Manual
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                <span style={{ width: 10, height: 10, borderRadius: 3, background: '#0d9488' }} />
                AI
              </span>
            </div>
          </div>

          {data.dailyRegistrations.map((day) => {
            const manualWidth = (day.manualCount / maxDaily) * 100
            const aiWidth = (day.aiCount / maxDaily) * 100
            return (
              <div className="bar-row" key={day.date}>
                <div className="bar-label">{day.date}</div>
                <div className="bar-track">
                  <div className="bar-fill-manual" style={{ width: `${manualWidth}%` }} />
                  <div className="bar-fill-ai" style={{ width: `${aiWidth}%` }} />
                </div>
                <div className="bar-count">{day.totalCount}</div>
              </div>
            )
          })}
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Patient Demographics Breakdown</h2>
            <Link to="/frontdesk/demographics" className="btn btn-secondary btn-sm">
              Manage All
            </Link>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {data.genderBreakdown.map((item) => {
              const pct = data.totalPatients > 0 ? Math.round((item.count / data.totalPatients) * 100) : 0
              return (
                <div key={item.gender}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', marginBottom: '6px' }}>
                    <span style={{ fontWeight: 600 }}>{item.gender}</span>
                    <span style={{ color: '#64748b' }}>
                      {item.count} patients ({pct}%)
                    </span>
                  </div>
                  <div className="bar-track">
                    <div className="bar-fill-ai" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Recent Registered Patients</h2>
            <Link to="/frontdesk/demographics" className="btn btn-secondary btn-sm">
              View All
            </Link>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Age / Gender</th>
                  <th>Phone</th>
                  <th>Source</th>
                </tr>
              </thead>
              <tbody>
                {data.recentPatients.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{p.fullName}</div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>{p.patientCode}</div>
                    </td>
                    <td>
                      {p.age} yrs / {p.gender}
                    </td>
                    <td>{p.phone}</td>
                    <td>
                      <span className={`badge ${p.registrationSource === 'AI' ? 'badge-teal' : 'badge-blue'}`}>
                        {p.registrationSource === 'AI' && <Bot size={12} />}
                        {p.registrationSource}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Recent Pre-Authorizations</h2>
            <Link to="/frontdesk/pre-authorization" className="btn btn-secondary btn-sm">
              View All
            </Link>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Request</th>
                  <th>Patient</th>
                  <th>Procedure</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {data.recentPreAuthorizations.map((pa) => (
                  <tr key={pa.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{pa.requestNumber}</div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>{pa.insuranceProvider}</div>
                    </td>
                    <td>{pa.patientName}</td>
                    <td>
                      <div>{pa.procedureName}</div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>{pa.procedureCode}</div>
                    </td>
                    <td>
                      <span className={`badge ${getStatusBadgeClass(pa.status)}`}>{pa.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
