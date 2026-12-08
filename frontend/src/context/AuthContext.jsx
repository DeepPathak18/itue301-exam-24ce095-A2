import { createContext, useContext, useState } from 'react'

const AuthContext = createContext(null)

function readStoredAuth() {
  const token = localStorage.getItem('token')
  const storedUser = localStorage.getItem('user')
  let user = null

  if (storedUser) {
    try {
      user = JSON.parse(storedUser)
    } catch {
      user = null
    }
  }

  return {
    user,
    token,
    role: localStorage.getItem('role') || user?.role || null,
  }
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(readStoredAuth)

  function login(token, user) {
    const role = user?.role || null
    localStorage.setItem('token', token)
    localStorage.setItem('user', JSON.stringify(user))

    if (role) {
      localStorage.setItem('role', role)
    } else {
      localStorage.removeItem('role')
    }

    setAuth({ user, token, role })
  }

  function logout() {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    localStorage.removeItem('role')
    setAuth({ user: null, token: null, role: null })
  }

  return (
    <AuthContext.Provider value={{ ...auth, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }

  return context
}
