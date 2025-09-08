import React, { useEffect, useState } from 'react'
import { Routes, Route, Link, Navigate, useNavigate } from 'react-router-dom'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import AdminDashboard from './pages/AdminDashboard.jsx'
import StaffDashboard from './pages/StaffDashboard.jsx'
import CustomerDashboard from './pages/CustomerDashboard.jsx'

function getUser() {
  const raw = localStorage.getItem('auth')
  if (!raw) return null
  try { return JSON.parse(raw) } catch { return null }
}

function Protected({ roles, children }) {
  const auth = getUser()
  if (!auth) return <Navigate to="/login" replace />
  if (roles && !roles.includes(auth.user.role)) return <Navigate to={`/${auth.user.role}`} replace />
  return children
}

export default function App() {
  const [auth, setAuth] = useState(getUser())
  const navigate = useNavigate()

  useEffect(() => {
    const onStorage = () => setAuth(getUser())
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  function logout() {
    localStorage.removeItem('auth')
    setAuth(null)
    navigate('/login')
  }

  return (
    <div style={{ fontFamily: 'system-ui', padding: 16 }}>
      <nav style={{ display: 'flex', gap: 12, marginBottom: 16, alignItems: 'center' }}>
        <Link to="/">Home</Link>
        {!auth && <Link to="/login">Login</Link>}
        {!auth && <Link to="/register">Register</Link>}
        <div style={{ flex: 1, textAlign: 'center', fontWeight: 700, letterSpacing: 1 }}>VIT-AP BANK</div>
        {auth && <span className="muted" style={{ color: '#eef2ff' }}>Signed in as {auth.user.name} ({auth.user.role})</span>}
        {auth && (
          <button onClick={logout} style={{
            background: '#ffffff',
            color: '#1e3a8a',
            border: '1px solid #ffffff'
          }}>Logout</button>
        )}
      </nav>
      <Routes>
        <Route path="/" element={auth ? <Navigate to={`/${auth.user.role}`} /> : <Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/admin" element={<Protected roles={["admin"]}><AdminDashboard /></Protected>} />
        <Route path="/staff" element={<Protected roles={["staff"]}><StaffDashboard /></Protected>} />
        <Route path="/customer" element={<Protected roles={["customer"]}><CustomerDashboard /></Protected>} />
      </Routes>
    </div>
  )
}


