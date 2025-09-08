import React, { useEffect, useState } from 'react'
import { api } from '../lib/api.js'

export default function AdminDashboard() {
  const [users, setUsers] = useState([])
  const [form, setForm] = useState({ name: '', email: '', role: 'staff', password: '' })
  const [error, setError] = useState('')

  async function load() {
    const res = await api().get('/api/users')
    setUsers(res.data)
  }
  useEffect(() => { load() }, [])

  async function createUser(e) {
    e.preventDefault()
    setError('')
    try {
      await api().post('/api/users', form)
      setForm({ name: '', email: '', role: 'staff', password: '' })
      await load()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed')
    }
  }

  async function removeUser(id) {
    if (!confirm('Delete user?')) return
    await api().delete('/api/users/' + id)
    await load()
  }

  return (
    <div className="page">
      <h2>Admin Dashboard</h2>
      <section className="card" style={{ margin: '16px 0' }}>
        <h3>Create Staff/Admin</h3>
        <form onSubmit={createUser} style={{ display: 'grid', gap: 8, maxWidth: 420 }}>
          <input placeholder="Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
          <input placeholder="Email" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
          <select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
            <option value="staff">Staff</option>
            <option value="admin">Admin</option>
          </select>
          <input placeholder="Password" type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required minLength={6} />
          {error && <div style={{ color: 'red' }}>{error}</div>}
          <button type="submit">Create</button>
        </form>
      </section>
      <section className="card">
        <h3>All Users</h3>
        <table>
          <thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Role</th><th>Actions</th></tr></thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id}>
                <td>{u.id}</td><td>{u.name}</td><td>{u.email}</td><td>{u.role}</td>
                <td>{u.role !== 'admin' && <button onClick={() => removeUser(u.id)}>Delete</button>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  )
}


