import { apiRequest } from './api'

export const preAuthService = {
  getAll: (params = {}) => {
    const query = new URLSearchParams()
    if (params.status && params.status !== 'All') query.set('status', params.status)
    if (params.patientId) query.set('patientId', params.patientId)
    const qs = query.toString()
    return apiRequest(`/preauthorizations${qs ? `?${qs}` : ''}`)
  },
  create: (payload) =>
    apiRequest('/preauthorizations', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateStatus: (id, status) =>
    apiRequest(`/preauthorizations/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    }),
}
