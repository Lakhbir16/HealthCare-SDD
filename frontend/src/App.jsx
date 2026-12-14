import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import { AuthProvider, useAuth } from './context/AuthContext'
import LoginPage from './pages/LoginPage'
import FrontDeskDashboard from './pages/frontdesk/FrontDeskDashboard'
import PatientDemographicsPage from './pages/frontdesk/PatientDemographicsPage'
import PatientRegistrationPage from './pages/frontdesk/PatientRegistrationPage'
import PreAuthorizationPage from './pages/frontdesk/PreAuthorizationPage'
import RolePortalPage from './pages/roles/RolePortalPage'

function HomeRedirect() {
  const { user } = useAuth()
  if (!user) {
    return <Navigate to="/login" replace />
  }
  if (user.role === 'FrontDesk' || user.role === 'Admin') {
    return <Navigate to="/frontdesk/dashboard" replace />
  }
  return <Navigate to="/portal" replace />
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<HomeRedirect />} />

          <Route element={<ProtectedRoute allowedRoles={['FrontDesk', 'Admin']} />}>
            <Route element={<Layout />}>
              <Route path="/frontdesk/dashboard" element={<FrontDeskDashboard />} />
              <Route path="/frontdesk/register" element={<PatientRegistrationPage />} />
              <Route path="/frontdesk/demographics" element={<PatientDemographicsPage />} />
              <Route path="/frontdesk/pre-authorization" element={<PreAuthorizationPage />} />
            </Route>
          </Route>

          <Route element={<ProtectedRoute allowedRoles={['Doctor', 'Patient', 'Admin']} />}>
            <Route element={<Layout />}>
              <Route path="/portal" element={<RolePortalPage />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
