import { Save } from 'lucide-react'

const BLOOD_GROUPS = ['', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']

export default function PatientForm({
  formData,
  onChange,
  onSubmit,
  submitting,
  submitLabel = 'Save Patient',
  highlightedFields = [],
  onCancel,
}) {
  const isHighlighted = (fieldName) => highlightedFields.includes(fieldName)

  return (
    <form onSubmit={onSubmit}>
      <div className="form-grid">
        <div className="form-group">
          <label>First Name *</label>
          <input
            type="text"
            name="firstName"
            required
            className={`form-control ${isHighlighted('FirstName') ? 'ai-filled' : ''}`}
            value={formData.firstName}
            onChange={onChange}
            placeholder="e.g. Emily"
          />
        </div>

        <div className="form-group">
          <label>Last Name *</label>
          <input
            type="text"
            name="lastName"
            required
            className={`form-control ${isHighlighted('LastName') ? 'ai-filled' : ''}`}
            value={formData.lastName}
            onChange={onChange}
            placeholder="e.g. Thompson"
          />
        </div>

        <div className="form-group">
          <label>Age *</label>
          <input
            type="number"
            name="age"
            min="0"
            max="150"
            required
            className={`form-control ${isHighlighted('Age') ? 'ai-filled' : ''}`}
            value={formData.age}
            onChange={onChange}
            placeholder="e.g. 34"
          />
        </div>

        <div className="form-group">
          <label>Date of Birth</label>
          <input
            type="date"
            name="dateOfBirth"
            className={`form-control ${isHighlighted('DateOfBirth') ? 'ai-filled' : ''}`}
            value={formData.dateOfBirth}
            onChange={onChange}
          />
        </div>

        <div className="form-group">
          <label>Gender *</label>
          <select
            name="gender"
            required
            className={`form-control ${isHighlighted('Gender') ? 'ai-filled' : ''}`}
            value={formData.gender}
            onChange={onChange}
          >
            <option value="">Select gender</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <div className="form-group">
          <label>Blood Group</label>
          <select
            name="bloodGroup"
            className={`form-control ${isHighlighted('BloodGroup') ? 'ai-filled' : ''}`}
            value={formData.bloodGroup}
            onChange={onChange}
          >
            {BLOOD_GROUPS.map((bg) => (
              <option key={bg || 'none'} value={bg}>
                {bg || 'Select blood group'}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>Phone *</label>
          <input
            type="text"
            name="phone"
            required
            className={`form-control ${isHighlighted('Phone') ? 'ai-filled' : ''}`}
            value={formData.phone}
            onChange={onChange}
            placeholder="e.g. 555-234-8910"
          />
        </div>

        <div className="form-group">
          <label>Email</label>
          <input
            type="email"
            name="email"
            className={`form-control ${isHighlighted('Email') ? 'ai-filled' : ''}`}
            value={formData.email}
            onChange={onChange}
            placeholder="e.g. patient@example.com"
          />
        </div>

        <div className="form-group full">
          <label>Street Address *</label>
          <input
            type="text"
            name="address"
            required
            className={`form-control ${isHighlighted('Address') ? 'ai-filled' : ''}`}
            value={formData.address}
            onChange={onChange}
            placeholder="e.g. 742 Evergreen Terrace"
          />
        </div>

        <div className="form-group">
          <label>City</label>
          <input
            type="text"
            name="city"
            className={`form-control ${isHighlighted('City') ? 'ai-filled' : ''}`}
            value={formData.city}
            onChange={onChange}
            placeholder="e.g. Austin"
          />
        </div>

        <div className="form-group">
          <label>State</label>
          <input
            type="text"
            name="state"
            className={`form-control ${isHighlighted('State') ? 'ai-filled' : ''}`}
            value={formData.state}
            onChange={onChange}
            placeholder="e.g. TX"
          />
        </div>

        <div className="form-group">
          <label>Postal Code</label>
          <input
            type="text"
            name="postalCode"
            className={`form-control ${isHighlighted('PostalCode') ? 'ai-filled' : ''}`}
            value={formData.postalCode}
            onChange={onChange}
            placeholder="e.g. 78701"
          />
        </div>

        <div className="form-group">
          <label>Insurance Provider</label>
          <input
            type="text"
            name="insuranceProvider"
            className={`form-control ${isHighlighted('InsuranceProvider') ? 'ai-filled' : ''}`}
            value={formData.insuranceProvider}
            onChange={onChange}
            placeholder="e.g. BlueCross BlueShield"
          />
        </div>

        <div className="form-group">
          <label>Insurance Policy Number</label>
          <input
            type="text"
            name="insurancePolicyNumber"
            className={`form-control ${isHighlighted('InsurancePolicyNumber') ? 'ai-filled' : ''}`}
            value={formData.insurancePolicyNumber}
            onChange={onChange}
            placeholder="e.g. BCBS-884920"
          />
        </div>

        <div className="form-group">
          <label>Emergency Contact Name</label>
          <input
            type="text"
            name="emergencyContactName"
            className={`form-control ${isHighlighted('EmergencyContactName') ? 'ai-filled' : ''}`}
            value={formData.emergencyContactName}
            onChange={onChange}
            placeholder="e.g. Mark Thompson"
          />
        </div>

        <div className="form-group">
          <label>Emergency Contact Phone</label>
          <input
            type="text"
            name="emergencyContactPhone"
            className={`form-control ${isHighlighted('EmergencyContactPhone') ? 'ai-filled' : ''}`}
            value={formData.emergencyContactPhone}
            onChange={onChange}
            placeholder="e.g. 555-234-8911"
          />
        </div>

        <div className="form-group full">
          <label>Intake Notes</label>
          <textarea
            name="notes"
            rows="3"
            className={`form-control ${isHighlighted('Notes') ? 'ai-filled' : ''}`}
            value={formData.notes}
            onChange={onChange}
            placeholder="Reason for visit, allergies, or registration notes"
          />
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
        {onCancel && (
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            Cancel
          </button>
        )}
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          <Save size={16} />
          <span>{submitting ? 'Saving...' : submitLabel}</span>
        </button>
      </div>
    </form>
  )
}
