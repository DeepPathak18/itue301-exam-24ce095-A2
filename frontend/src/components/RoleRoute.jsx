import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export default function RoleRoute({ requiredRole, children }) {
  const { role } = useAuth()

  return role === requiredRole ? (
    children
  ) : (
    <Navigate to="/my-appointments" replace />
  )
}
