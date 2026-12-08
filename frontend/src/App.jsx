import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import NavBar from './components/NavBar.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import RoleRoute from './components/RoleRoute.jsx'
import BookAppointmentPage from './pages/BookAppointmentPage.jsx'
import DoctorPanel from './pages/DoctorPanel.jsx'
import LoginPage from './pages/LoginPage.jsx'
import MyAppointmentsPage from './pages/MyAppointmentsPage.jsx'

function App() {
  const { pathname } = useLocation()

  return (
    <>
      {pathname !== '/' && <NavBar />}
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route
          path="/book"
          element={
            <ProtectedRoute>
              <BookAppointmentPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-appointments"
          element={
            <ProtectedRoute>
              <MyAppointmentsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/doctor"
          element={
            <ProtectedRoute>
              <RoleRoute requiredRole="doctor">
                <DoctorPanel />
              </RoleRoute>
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}

export default App
