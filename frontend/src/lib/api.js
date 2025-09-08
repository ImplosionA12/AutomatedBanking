import axios from 'axios'

export function getAuth() {
  const raw = localStorage.getItem('auth')
  try { return raw ? JSON.parse(raw) : null } catch { return null }
}

const BASE_URL =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_URL) ||
  (typeof window !== 'undefined' && window.__API_URL__) ||
  ''

export function api() {
  const auth = getAuth()
  const instance = axios.create({ baseURL: BASE_URL })
  if (auth?.token) {
    instance.defaults.headers.common['Authorization'] = `Bearer ${auth.token}`
  }
  return instance
}


