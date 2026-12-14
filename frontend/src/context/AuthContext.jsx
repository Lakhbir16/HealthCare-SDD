import { createContext, useContext, useState } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('healthcare_user')
    return saved ? JSON.parse(saved) : null
  })

  const loginUser = (authData) => {
    localStorage.setItem('healthcare_token', authData.token)
    const profile = {
      userId: authData.userId,
      fullName: authData.fullName,
      email: authData.email,
      role: authData.role,
    }
    localStorage.setItem('healthcare_user', JSON.stringify(profile))
    setUser(profile)
  }

  const logoutUser = () => {
    localStorage.removeItem('healthcare_token')
    localStorage.removeItem('healthcare_user')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loginUser, logoutUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
