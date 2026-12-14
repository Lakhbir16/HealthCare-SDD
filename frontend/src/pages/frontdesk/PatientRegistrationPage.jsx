import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Bot, FileText, Sparkles, Upload, UserPlus } from 'lucide-react'
import PatientForm from '../../components/PatientForm'
import { patientService } from '../../services/patientService'

const EMPTY_FORM = {
  firstName: '',
  lastName: '',
  age: '',
  dateOfBirth: '',
  gender: '',
  phone: '',
  email: '',
  address: '',
  city: '',
  state: '',
  postalCode: '',
  bloodGroup: '',
  emergencyContactName: '',
  emergencyContactPhone: '',
  insuranceProvider: '',
  insurancePolicyNumber: '',
  notes: '',
}

const SAMPLE_INTAKE_NOTE = `Patient Name: Maya Krishnan
DOB: 1988-07-19
Gender: Female
Phone: 555-812-4090
Email: maya.krishnan@example.com
Address: 1420 Barton Hills Dr, Austin, TX 78704
Blood Group: B+
Emergency Contact: Vikram Krishnan (555-812-4091)
Insurance Provider: BlueCross BlueShield
Policy Number: BCBS-664120
Chief Complaint: Persistent lower back pain for 3 weeks; requesting orthopedic evaluation.`

export default function PatientRegistrationPage() {
  const [mode, setMode] = useState('manual')
  const [formData, setFormData] = useState(EMPTY_FORM)
  const [rawText, setRawText] = useState('')
  const [extractedFields, setExtractedFields] = useState([])
  const [extractionMode, setExtractionMode] = useState('')
  const [extracting, setExtracting] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [createdPatient, setCreatedPatient] = useState(null)

  const handleFieldChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const text = await file.text()
    setRawText(text)
  }

  const handleAiExtract = async () => {
    if (!rawText.trim()) {
      setError('Please enter or upload patient intake details for AI extraction.')
      return
    }

    setError('')
    setExtracting(true)

    try {
      const result = await patientService.aiExtract(rawText)
      setFormData({
        firstName: result.firstName || '',
        lastName: result.lastName || '',
        age: result.age ? String(result.age) : '',
        dateOfBirth: result.dateOfBirth ? result.dateOfBirth.slice(0, 10) : '',
        gender: result.gender || '',
        phone: result.phone || '',
        email: result.email || '',
        address: result.address || '',
        city: result.city || '',
        state: result.state || '',
        postalCode: result.postalCode || '',
        bloodGroup: result.bloodGroup || '',
        emergencyContactName: result.emergencyContactName || '',
        emergencyContactPhone: result.emergencyContactPhone || '',
        insuranceProvider: result.insuranceProvider || '',
        insurancePolicyNumber: result.insurancePolicyNumber || '',
        notes: result.notes || '',
      })
      setExtractedFields(result.extractedFields || [])
      setExtractionMode(result.extractionMode || 'SmartParser')
    } catch (err) {
      setError(err.message || 'AI extraction failed')
    } finally {
      setExtracting(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setCreatedPatient(null)
    setSubmitting(true)

    try {
      const payload = {
        ...formData,
        age: Number(formData.age),
        dateOfBirth: formData.dateOfBirth || null,
        registrationSource: mode === 'ai' ? 'AI' : 'Manual',
      }
      const saved = await patientService.create(payload)
      setCreatedPatient(saved)
      setFormData(EMPTY_FORM)
      setRawText('')
      setExtractedFields([])
      setExtractionMode('')
    } catch (err) {
      setError(err.message || 'Failed to register patient')
    } finally {
      setSubmitting(false)
    }
  }

  const switchMode = (nextMode) => {
    setMode(nextMode)
    setError('')
    setCreatedPatient(null)
    setExtractedFields([])
    setExtractionMode('')
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Patient Registration</h1>
          <p>Register new patients manually or use AI-powered intake extraction</p>
        </div>
        <Link to="/frontdesk/demographics" className="btn btn-secondary">
          View Registered Patients
        </Link>
      </div>

      <div className="tabs">
        <button
          type="button"
          className={`tab-btn ${mode === 'manual' ? 'active' : ''}`}
          onClick={() => switchMode('manual')}
        >
          <UserPlus size={16} />
          <span>Manual Registration</span>
        </button>
        <button
          type="button"
          className={`tab-btn ${mode === 'ai' ? 'active' : ''}`}
          onClick={() => switchMode('ai')}
        >
          <Sparkles size={16} />
          <span>AI-Powered Registration</span>
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {createdPatient && (
        <div className="alert alert-success">
          <span>
            Patient <strong>{createdPatient.fullName}</strong> ({createdPatient.patientCode}) registered via{' '}
            <strong>{createdPatient.registrationSource}</strong>!
          </span>
          <Link to={`/frontdesk/pre-authorization?patientId=${createdPatient.id}`} className="btn btn-primary btn-sm">
            Initiate Pre-Authorization
          </Link>
        </div>
      )}

      {mode === 'ai' && (
        <div className="card" style={{ marginBottom: '22px' }}>
          <div className="card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Bot size={20} color="#0d9488" />
              <h2 className="card-title">AI Intake Capture</h2>
            </div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setRawText(SAMPLE_INTAKE_NOTE)}
              >
                <FileText size={14} />
                <span>Load Sample Note</span>
              </button>
              <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
                <Upload size={14} />
                <span>Upload Text File</span>
                <input
                  type="file"
                  accept=".txt,.csv,.md"
                  onChange={handleFileUpload}
                  style={{ display: 'none' }}
                />
              </label>
            </div>
          </div>

          <div className="form-group">
            <label>Paste referral letter, intake form text, or patient message</label>
            <textarea
              rows="7"
              className="form-control"
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder="Paste unstructured patient details (Name, DOB/Age, Gender, Phone, Address, Insurance, Notes)..."
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '14px', flexWrap: 'wrap', gap: '12px' }}>
            <div style={{ fontSize: '13px', color: '#64748b' }}>
              {extractedFields.length > 0 && (
                <span>
                  Extracted <strong>{extractedFields.length}</strong> fields ({extractionMode}). Review highlighted fields below before saving.
                </span>
              )}
            </div>
            <button
              type="button"
              className="btn btn-accent"
              onClick={handleAiExtract}
              disabled={extracting}
            >
              <Sparkles size={16} />
              <span>{extracting ? 'Extracting...' : 'Extract Patient Info'}</span>
            </button>
          </div>
        </div>
      )}

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">
            {mode === 'ai' ? 'Review AI-Captured Demographics & Register' : 'Patient Intake Form'}
          </h2>
          <span className={`badge ${mode === 'ai' ? 'badge-teal' : 'badge-blue'}`}>
            {mode === 'ai' ? 'AI Registration' : 'Manual Registration'}
          </span>
        </div>

        <PatientForm
          formData={formData}
          onChange={handleFieldChange}
          onSubmit={handleSubmit}
          submitting={submitting}
          submitLabel={mode === 'ai' ? 'Complete AI Registration' : 'Register Patient'}
          highlightedFields={extractedFields}
        />
      </div>
    </div>
  )
}
