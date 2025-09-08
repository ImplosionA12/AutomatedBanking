import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../lib/api.js'

export default function Login() {
  const [email, setEmail] = useState('admin@bank.local')
  const [password, setPassword] = useState('admin123')
  const [error, setError] = useState('')
  const navigate = useNavigate()

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    try {
      const res = await api().post('/api/auth/login', { email, password })
      localStorage.setItem('auth', JSON.stringify(res.data))
      const role = res.data.user.role
      navigate('/' + role)
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed')
    }
  }

  return (
    <div className="page">
      <div className="auth-wrap card">
        <h2>Login</h2>
        <div className="spacer" />
        <form onSubmit={onSubmit} style={{ display: 'grid', gap: 12 }}>
          <label>Email<input value={email} onChange={e => setEmail(e.target.value)} required type="email" /></label>
          <label>Password<input value={password} onChange={e => setPassword(e.target.value)} required type="password" /></label>
          {error && <div className="error">{error}</div>}
          <button type="submit">Sign In</button>
          <div className="muted">
            Try: admin@bank.local/admin123, staff@bank.local/staff123, alice@bank.local/customer123
          </div>
        </form>
      </div>
    </div>
  )
}


