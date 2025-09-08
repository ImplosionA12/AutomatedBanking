import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../lib/api.js'

export default function Register() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('customer')
  const [error, setError] = useState('')
  const navigate = useNavigate()

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    try {
      await api().post('/api/auth/register', { name, email, password, role })
      alert('Registered! Now login.')
      navigate('/login')
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed')
    }
  }

  return (
    <div className="page">
      <div className="auth-wrap card">
        <h2>Register</h2>
        <div className="spacer" />
        <form onSubmit={onSubmit} style={{ display: 'grid', gap: 12 }}>
          <label>Name<input value={name} onChange={e => setName(e.target.value)} required /></label>
          <label>Email<input value={email} onChange={e => setEmail(e.target.value)} required type="email" /></label>
          <label>Password<input value={password} onChange={e => setPassword(e.target.value)} required type="password" minLength={6} /></label>
          <label>Role
            <select value={role} onChange={e => setRole(e.target.value)}>
              <option value="customer">Customer</option>
            </select>
          </label>
          {error && <div className="error">{error}</div>}
          <button type="submit">Create Account</button>
        </form>
      </div>
    </div>
  )
}


