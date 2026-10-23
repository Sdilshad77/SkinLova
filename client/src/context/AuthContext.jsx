import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import api from '../lib/api'
import toast from 'react-hot-toast'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  const fetchMe = useCallback(async () => {
    const token = localStorage.getItem('skinlova_token')
    if (!token) {
      setUser(null)
      setLoading(false)
      return
    }
    try {
      const res = await api.get('/api/auth/me')
      setUser(res.data.user)
    } catch {
      localStorage.removeItem('skinlova_token')
      setUser(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchMe()
  }, [fetchMe])

  const login = async (email, password) => {
    const res = await api.post('/api/auth/login', { email, password })
    const { token, user } = res.data
    localStorage.setItem('skinlova_token', token)
    setUser({ ...user, _id: user.id || user._id })
    toast.success(`Welcome back, ${user.name}`)
    return user
  }

  const register = async (name, email, password) => {
    const res = await api.post('/api/auth/register', { name, email, password })
    const { token, user } = res.data
    localStorage.setItem('skinlova_token', token)
    setUser({ ...user, _id: user.id || user._id })
    toast.success('Account created successfully')
    return user
  }

  const logout = () => {
    localStorage.removeItem('skinlova_token')
    setUser(null)
    toast.success('Signed out')
  }

  const value = {
    user,
    setUser,
    loading,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'admin',
    login,
    register,
    logout,
    fetchMe,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
