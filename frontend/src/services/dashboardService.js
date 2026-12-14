import { apiRequest } from './api'

export const dashboardService = {
  getFrontDeskDashboard: () => apiRequest('/dashboard/frontdesk'),
}
