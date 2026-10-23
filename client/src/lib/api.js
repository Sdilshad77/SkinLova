import axios from 'axios'

// In dev, /api is proxied by the Vite dev server (same-origin, no CORS).
// In production, hit the deployed backend via the VITE_API_BASE_URL env var.
export const API_BASE = import.meta.env.DEV ? '' : (import.meta.env.VITE_API_BASE_URL || '')

const api = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('skinlova_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export default api
