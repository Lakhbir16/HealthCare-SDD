import { apiRequest } from './api'

export const patientService = {
  getAll: (params = {}) => {
    const query = new URLSearchParams()
    if (params.search) query.set('search', params.search)
    if (params.gender && params.gender !== 'All') query.set('gender', params.gender)
    if (params.source && params.source !== 'All') query.set('source', params.source)
    const qs = query.toString()
    return apiRequest(`/patients${qs ? `?${qs}` : ''}`)
  },
  getById: (id) => apiRequest(`/patients/${id}`),
  create: (payload) =>
    apiRequest('/patients', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  update: (id, payload) =>
    apiRequest(`/patients/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  remove: (id) =>
    apiRequest(`/patients/${id}`, {
      method: 'DELETE',
    }),
  aiExtract: (rawText) =>
    apiRequest('/patients/ai-extract', {
      method: 'POST',
      body: JSON.stringify({ rawText }),
    }),
}
