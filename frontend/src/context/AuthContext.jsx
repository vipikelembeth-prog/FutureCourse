import { createContext, useContext, useState, useEffect } from 'react'
import axios from 'axios'
import { setToken, clearToken } from '../api/axios'

const BASE = `${import.meta.env.VITE_API_URL || ''}/api`
const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const storedUser = localStorage.getItem('user')
    if (!storedUser) {
      setLoading(false)
      return
    }

    // Try to get a fresh access token using the HttpOnly refresh cookie
    axios
      .post(`${BASE}/auth/refresh`, {}, { withCredentials: true })
      .then(({ data }) => {
        setToken(data.token)
        setUser(JSON.parse(storedUser))
      })
      .catch(() => {
        // Refresh token expired or missing — force re-login
        clearToken()
        localStorage.removeItem('user')
      })
      .finally(() => setLoading(false))
  }, [])

  const loginUser = (token, userData) => {
    setToken(token)
    localStorage.setItem('user', JSON.stringify(userData))
    setUser(userData)
  }

  const logoutUser = async () => {
    try {
      await axios.post(`${BASE}/auth/logout`, {}, { withCredentials: true })
    } catch {}
    clearToken()
    localStorage.removeItem('user')
    setUser(null)
  }

  if (loading) {
    return (
      <div
        style={{
          display: 'flex',
          minHeight: '100vh',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#0a0f1e',
        }}
      >
        <div style={{ color: '#60a5fa', fontSize: '14px' }}>Loading...</div>
      </div>
    )
  }

  return (
    <AuthContext.Provider value={{ user, loginUser, logoutUser }}>{children}</AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
