import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ClipboardCheck, Edit2, Eye, Search, Trash2, UserPlus, X } from 'lucide-react'
import PatientForm from '../../components/PatientForm'
import { patientService } from '../../services/patientService'

function toFormState(patient) {
  return {
    firstName: patient.firstName || '',
    lastName: patient.lastName || '',
    age: String(patient.age ?? ''),
    dateOfBirth: patient.dateOfBirth ? patient.dateOfBirth.slice(0, 10) : '',
    gender: patient.gender || '',
    phone: patient.phone || '',
    email: patient.email || '',
    address: patient.address || '',
    city: patient.city || '',
    state: patient.state || '',
    postalCode: patient.postalCode || '',
    bloodGroup: patient.bloodGroup || '',
    emergencyContactName: patient.emergencyContactName || '',
    emergencyContactPhone: patient.emergencyContactPhone || '',
    insuranceProvider: patient.insuranceProvider || '',
    insurancePolicyNumber: patient.insurancePolicyNumber || '',
    notes: patient.notes || '',
  }
}

export default function PatientDemographicsPage() {
  const navigate = useNavigate()
  const [patients, setPatients] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [genderFilter, setGenderFilter] = useState('All')
  const [sourceFilter, setSourceFilter] = useState('All')
  const [viewingPatient, setViewingPatient] = useState(null)
  const [editingPatient, setEditingPatient] = useState(null)
  const [editForm, setEditForm] = useState(null)
  const [saving, setSaving] = useState(false)

  const loadPatients = async () => {
    setLoading(true)
    setError('')
    try {
      const list = await patientService.getAll({
        search,
        gender: genderFilter,
        source: sourceFilter,
      })
      setPatients(list)
    } catch (err) {
      setError(err.message || 'Failed to load patients')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadPatients()
  }, [genderFilter, sourceFilter])

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    loadPatients()
  }

  const openEditModal = (patient) => {
    setEditingPatient(patient)
    setEditForm(toFormState(patient))
  }

  const handleEditChange = (e) => {
    const { name, value } = e.target
    setEditForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleEditSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      await patientService.update(editingPatient.id, {
        ...editForm,
        age: Number(editForm.age),
        dateOfBirth: editForm.dateOfBirth || null,
      })
      setEditingPatient(null)
      setEditForm(null)
      await loadPatients()
    } catch (err) {
      setError(err.message || 'Failed to update patient')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (patient) => {
    if (!window.confirm(`Delete patient ${patient.fullName} (${patient.patientCode})?`)) {
      return
    }
    try {
      await patientService.remove(patient.id)
      await loadPatients()
    } catch (err) {
      setError(err.message || 'Failed to delete patient')
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Patient Demographics</h1>
          <p>View, search, and manage registered patient demographic records</p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => navigate('/frontdesk/register')}
        >
          <UserPlus size={16} />
          <span>New Registration</span>
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card">
        <form className="toolbar" onSubmit={handleSearchSubmit}>
          <div className="search-box">
            <Search size={16} />
            <input
              type="text"
              className="form-control"
              placeholder="Search by name, patient code, phone, or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="form-control"
            value={genderFilter}
            onChange={(e) => setGenderFilter(e.target.value)}
          >
            <option value="All">All Genders</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>

          <select
            className="form-control"
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
          >
            <option value="All">All Sources</option>
            <option value="Manual">Manual</option>
            <option value="AI">AI</option>
          </select>

          <button type="submit" className="btn btn-secondary">
            Search
          </button>
        </form>

        {loading ? (
          <div>Loading patient records...</div>
        ) : patients.length === 0 ? (
          <div style={{ padding: '24px', textAlign: 'center', color: '#64748b' }}>
            No patients found matching the current filters.
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Age / Gender</th>
                  <th>Contact</th>
                  <th>Address</th>
                  <th>Insurance</th>
                  <th>Source</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {patients.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{p.fullName}</div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>{p.patientCode}</div>
                    </td>
                    <td>
                      <div>{p.age} yrs</div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>{p.gender}</div>
                    </td>
                    <td>
                      <div>{p.phone}</div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>{p.email || 'No email'}</div>
                    </td>
                    <td>
                      <div>{p.address}</div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>
                        {[p.city, p.state, p.postalCode].filter(Boolean).join(', ')}
                      </div>
                    </td>
                    <td>
                      <div>{p.insuranceProvider || 'Self-Pay'}</div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>{p.insurancePolicyNumber || '-'}</div>
                    </td>
                    <td>
                      <span className={`badge ${p.registrationSource === 'AI' ? 'badge-teal' : 'badge-blue'}`}>
                        {p.registrationSource}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          title="View Details"
                          onClick={() => setViewingPatient(p)}
                        >
                          <Eye size={14} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          title="Edit Demographics"
                          onClick={() => openEditModal(p)}
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-accent btn-sm"
                          title="Initiate Pre-Authorization"
                          onClick={() => navigate(`/frontdesk/pre-authorization?patientId=${p.id}`)}
                        >
                          <ClipboardCheck size={14} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          title="Delete Patient"
                          onClick={() => handleDelete(p)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {viewingPatient && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <div>
                <h2 style={{ fontSize: '18px', fontWeight: 700 }}>{viewingPatient.fullName}</h2>
                <span style={{ fontSize: '13px', color: '#64748b' }}>{viewingPatient.patientCode}</span>
              </div>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setViewingPatient(null)}>
                <X size={16} />
              </button>
            </div>

            <div className="grid-2" style={{ marginBottom: '12px' }}>
              <div>
                <strong>Age:</strong> {viewingPatient.age}
              </div>
              <div>
                <strong>Gender:</strong> {viewingPatient.gender}
              </div>
              <div>
                <strong>Date of Birth:</strong>{' '}
                {viewingPatient.dateOfBirth ? viewingPatient.dateOfBirth.slice(0, 10) : 'N/A'}
              </div>
              <div>
                <strong>Blood Group:</strong> {viewingPatient.bloodGroup || 'N/A'}
              </div>
              <div>
                <strong>Phone:</strong> {viewingPatient.phone}
              </div>
              <div>
                <strong>Email:</strong> {viewingPatient.email || 'N/A'}
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <strong>Address:</strong>{' '}
                {[viewingPatient.address, viewingPatient.city, viewingPatient.state, viewingPatient.postalCode]
                  .filter(Boolean)
                  .join(', ')}
              </div>
              <div>
                <strong>Emergency Contact:</strong> {viewingPatient.emergencyContactName || 'N/A'}
              </div>
              <div>
                <strong>Emergency Phone:</strong> {viewingPatient.emergencyContactPhone || 'N/A'}
              </div>
              <div>
                <strong>Insurance Provider:</strong> {viewingPatient.insuranceProvider || 'Self-Pay'}
              </div>
              <div>
                <strong>Policy Number:</strong> {viewingPatient.insurancePolicyNumber || 'N/A'}
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <strong>Notes:</strong> {viewingPatient.notes || 'None'}
              </div>
            </div>
          </div>
        </div>
      )}

      {editingPatient && editForm && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <div>
                <h2 style={{ fontSize: '18px', fontWeight: 700 }}>
                  Edit Demographics - {editingPatient.fullName}
                </h2>
                <span style={{ fontSize: '13px', color: '#64748b' }}>{editingPatient.patientCode}</span>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setEditingPatient(null)}
              >
                <X size={16} />
              </button>
            </div>

            <PatientForm
              formData={editForm}
              onChange={handleEditChange}
              onSubmit={handleEditSubmit}
              submitting={saving}
              submitLabel="Update Demographics"
              onCancel={() => setEditingPatient(null)}
            />
          </div>
        </div>
      )}
    </div>
  )
}
