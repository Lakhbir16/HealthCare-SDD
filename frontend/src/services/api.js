const API_BASE = import.meta.env.VITE_API_URL || '/api'

export async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem('healthcare_token')

  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  })

  if (response.status === 204) {
    return null
  }

  const text = await response.text()
  const data = text ? JSON.parse(text) : null

  if (!response.ok) {
    const message = data?.message || data?.title || 'Request failed'
    throw new Error(message)
  }

  return data
}
