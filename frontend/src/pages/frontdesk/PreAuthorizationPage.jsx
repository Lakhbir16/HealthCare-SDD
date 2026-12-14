import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ClipboardCheck, Send } from 'lucide-react'
import { patientService } from '../../services/patientService'
import { preAuthService } from '../../services/preAuthService'

const INITIAL_FORM = {
  patientId: '',
  insuranceProvider: '',
  policyNumber: '',
  procedureCode: '',
  procedureName: '',
  diagnosis: '',
  urgency: 'Routine',
  estimatedCost: '',
  clinicalNotes: '',
}

function getStatusBadge(status) {
  if (status === 'Approved') return 'badge-green'
  if (status === 'Denied') return 'badge-red'
  if (status === 'In Review') return 'badge-blue'
  return 'badge-amber'
}

export default function PreAuthorizationPage() {
  const [searchParams] = useSearchParams()
  const [patients, setPatients] = useState([])
  const [requests, setRequests] = useState([])
  const [statusFilter, setStatusFilter] = useState('All')
  const [formData, setFormData] = useState(INITIAL_FORM)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const loadRequests = async (filter) => {
    const items = await preAuthService.getAll({ status: filter })
    setRequests(items)
  }

  useEffect(() => {
    const init = async () => {
      setLoading(true)
      try {
        const [patientList, preAuthList] = await Promise.all([
          patientService.getAll(),
          preAuthService.getAll({ status: statusFilter }),
        ])
        setPatients(patientList)
        setRequests(preAuthList)

        const preselectedId = searchParams.get('patientId')
        if (preselectedId) {
          const found = patientList.find((p) => String(p.id) === preselectedId)
          if (found) {
            setFormData((prev) => ({
              ...prev,
              patientId: String(found.id),
              insuranceProvider: found.insuranceProvider || '',
              policyNumber: found.insurancePolicyNumber || '',
            }))
          }
        }
      } catch (err) {
        setError(err.message || 'Failed to load pre-authorization data')
      } finally {
        setLoading(false)
      }
    }

    init()
  }, [])

  useEffect(() => {
    if (!loading) {
      loadRequests(statusFilter).catch((err) => setError(err.message))
    }
  }, [statusFilter])

  const handlePatientSelect = (e) => {
    const selectedId = e.target.value
    const found = patients.find((p) => String(p.id) === selectedId)
    setFormData((prev) => ({
      ...prev,
      patientId: selectedId,
      insuranceProvider: found?.insuranceProvider || prev.insuranceProvider,
      policyNumber: found?.insurancePolicyNumber || prev.policyNumber,
    }))
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setSubmitting(true)

    try {
      const payload = {
        ...formData,
        patientId: Number(formData.patientId),
        estimatedCost: formData.estimatedCost ? Number(formData.estimatedCost) : 0,
      }
      const created = await preAuthService.create(payload)
      setSuccess(`Pre-Authorization ${created.requestNumber} submitted for ${created.patientName}.`)
      setFormData(INITIAL_FORM)
      await loadRequests(statusFilter)
    } catch (err) {
      setError(err.message || 'Failed to submit pre-authorization')
    } finally {
      setSubmitting(false)
    }
  }

  const handleStatusChange = async (id, nextStatus) => {
    try {
      await preAuthService.updateStatus(id, nextStatus)
      await loadRequests(statusFilter)
    } catch (err) {
      setError(err.message || 'Failed to update status')
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Patient Pre-Authorization</h1>
          <p>Initiate insurance pre-authorization requests and track approval status</p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="card" style={{ marginBottom: '24px' }}>
        <div className="card-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ClipboardCheck size={20} color="#0d9488" />
            <h2 className="card-title">Initiate Pre-Authorization Request</h2>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label>Select Patient *</label>
              <select
                name="patientId"
                required
                className="form-control"
                value={formData.patientId}
                onChange={handlePatientSelect}
              >
                <option value="">Choose a registered patient</option>
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.fullName} ({p.patientCode})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Urgency Level *</label>
              <select
                name="urgency"
                required
                className="form-control"
                value={formData.urgency}
                onChange={handleChange}
              >
                <option value="Routine">Routine</option>
                <option value="Urgent">Urgent</option>
                <option value="Emergency">Emergency</option>
              </select>
            </div>

            <div className="form-group">
              <label>Insurance Provider *</label>
              <input
                type="text"
                name="insuranceProvider"
                required
                className="form-control"
                value={formData.insuranceProvider}
                onChange={handleChange}
                placeholder="e.g. BlueCross BlueShield"
              />
            </div>

            <div className="form-group">
              <label>Policy Number *</label>
              <input
                type="text"
                name="policyNumber"
                required
                className="form-control"
                value={formData.policyNumber}
                onChange={handleChange}
                placeholder="e.g. BCBS-884920"
              />
            </div>

            <div className="form-group">
              <label>Procedure Code (CPT) *</label>
              <input
                type="text"
                name="procedureCode"
                required
                className="form-control"
                value={formData.procedureCode}
                onChange={handleChange}
                placeholder="e.g. CPT-73721"
              />
            </div>

            <div className="form-group">
              <label>Procedure Name *</label>
              <input
                type="text"
                name="procedureName"
                required
                className="form-control"
                value={formData.procedureName}
                onChange={handleChange}
                placeholder="e.g. MRI Lower Extremity Joint"
              />
            </div>

            <div className="form-group">
              <label>Diagnosis (ICD-10 / Description) *</label>
              <input
                type="text"
                name="diagnosis"
                required
                className="form-control"
                value={formData.diagnosis}
                onChange={handleChange}
                placeholder="e.g. M23.20 - Meniscus derangement"
              />
            </div>

            <div className="form-group">
              <label>Estimated Cost ($)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                name="estimatedCost"
                className="form-control"
                value={formData.estimatedCost}
                onChange={handleChange}
                placeholder="e.g. 1450.00"
              />
            </div>

            <div className="form-group full">
              <label>Clinical Justification / Notes</label>
              <textarea
                name="clinicalNotes"
                rows="3"
                className="form-control"
                value={formData.clinicalNotes}
                onChange={handleChange}
                placeholder="Enter supporting symptoms, prior treatments, or physician notes..."
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '18px' }}>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              <Send size={16} />
              <span>{submitting ? 'Submitting...' : 'Submit Pre-Authorization'}</span>
            </button>
          </div>
        </form>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Submitted Pre-Authorization Requests</h2>
          <select
            className="form-control"
            style={{ width: '180px' }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="In Review">In Review</option>
            <option value="Approved">Approved</option>
            <option value="Denied">Denied</option>
          </select>
        </div>

        {loading ? (
          <div>Loading pre-authorization requests...</div>
        ) : requests.length === 0 ? (
          <div style={{ padding: '24px', textAlign: 'center', color: '#64748b' }}>
            No pre-authorization requests found.
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Request #</th>
                  <th>Patient</th>
                  <th>Insurance</th>
                  <th>Procedure & Diagnosis</th>
                  <th>Urgency</th>
                  <th>Cost</th>
                  <th>Status</th>
                  <th>Update Status</th>
                </tr>
              </thead>
              <tbody>
                {requests.map((req) => (
                  <tr key={req.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{req.requestNumber}</div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>By {req.submittedBy}</div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{req.patientName}</div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>{req.patientCode}</div>
                    </td>
                    <td>
                      <div>{req.insuranceProvider}</div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>{req.policyNumber}</div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>
                        {req.procedureCode} - {req.procedureName}
                      </div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>{req.diagnosis}</div>
                    </td>
                    <td>
                      <span className="badge badge-slate">{req.urgency}</span>
                    </td>
                    <td>${Number(req.estimatedCost || 0).toFixed(2)}</td>
                    <td>
                      <span className={`badge ${getStatusBadge(req.status)}`}>{req.status}</span>
                    </td>
                    <td>
                      <select
                        className="form-control"
                        style={{ padding: '6px 10px', fontSize: '13px' }}
                        value={req.status}
                        onChange={(e) => handleStatusChange(req.id, e.target.value)}
                      >
                        <option value="Pending">Pending</option>
                        <option value="In Review">In Review</option>
                        <option value="Approved">Approved</option>
                        <option value="Denied">Denied</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
