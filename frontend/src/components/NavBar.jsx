import { LogOut, Stethoscope } from 'lucide-react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export default function NavBar() {
  const { user, token, role, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/')
  }

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link className="brand" to="/" aria-label="MediSlot home">
          <Stethoscope className="brand-icon" aria-hidden="true" />
          <span>MediSlot</span>
        </Link>

        {token && (
          <div className="nav-content">
            <nav className="nav-links" aria-label="Main navigation">
              <NavLink className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} to="/book">
                Book Appointment
              </NavLink>
              <NavLink
                className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
                to="/my-appointments"
              >
                My Appointments
              </NavLink>
              {role === 'doctor' && (
                <NavLink
                  className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
                  to="/doctor"
                >
                  Doctor Panel
                </NavLink>
              )}
            </nav>

            <div className="nav-user">
              <span className="nav-user-name">{user?.name}</span>
              <span className="pill">{role}</span>
              <button
                className="btn btn-outline nav-logout"
                type="button"
                onClick={handleLogout}
              >
                <LogOut size={16} aria-hidden="true" />
                Logout
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  )
}
