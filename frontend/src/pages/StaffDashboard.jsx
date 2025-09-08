import React, { useEffect, useState } from 'react'
import { api } from '../lib/api.js'

export default function StaffDashboard() {
  const [accounts, setAccounts] = useState([])
  const [txs, setTxs] = useState([])
  const [form, setForm] = useState({ user_id: '', account_number: '', balance: 0 })
  const [adjust, setAdjust] = useState({ account_id: '', amount: 0, type: 'deposit' })

  async function load() {
    const [a, t] = await Promise.all([
      api().get('/api/accounts'),
      api().get('/api/transactions')
    ])
    setAccounts(a.data)
    setTxs(t.data)
  }
  useEffect(() => { load() }, [])

  async function createAccount(e) {
    e.preventDefault()
    await api().post('/api/accounts', form)
    setForm({ user_id: '', account_number: '', balance: 0 })
    await load()
  }

  async function adjustBalance(e) {
    e.preventDefault()
    await api().post('/api/transactions/adjust', adjust)
    setAdjust({ account_id: '', amount: 0, type: 'deposit' })
    await load()
  }

  return (
    <div className="page">
      <h2>Bank Staff Dashboard</h2>
      <section className="grid-2" style={{ alignItems: 'start' }}>
        <div className="card">
          <h3>Create Account</h3>
          <form onSubmit={createAccount} style={{ display: 'grid', gap: 8 }}>
            <input placeholder="User ID" value={form.user_id} onChange={e => setForm({ ...form, user_id: e.target.value })} required />
            <input placeholder="Account Number" value={form.account_number} onChange={e => setForm({ ...form, account_number: e.target.value })} required />
            <input placeholder="Initial Balance" type="number" value={form.balance} onChange={e => setForm({ ...form, balance: Number(e.target.value) })} />
            <button>Create</button>
          </form>
        </div>
        <div className="card">
          <h3>Deposit/Withdraw</h3>
          <form onSubmit={adjustBalance} style={{ display: 'grid', gap: 8 }}>
            <input placeholder="Account ID" value={adjust.account_id} onChange={e => setAdjust({ ...adjust, account_id: e.target.value })} required />
            <input placeholder="Amount" type="number" value={adjust.amount} onChange={e => setAdjust({ ...adjust, amount: Number(e.target.value) })} required />
            <select value={adjust.type} onChange={e => setAdjust({ ...adjust, type: e.target.value })}>
              <option value="deposit">Deposit</option>
              <option value="withdraw">Withdraw</option>
            </select>
            <button>Apply</button>
          </form>
        </div>
      </section>

      <h3 style={{ marginTop: 24 }}>Accounts</h3>
      <div className="card">
      <table>
        <thead><tr><th>ID</th><th>User</th><th>Number</th><th>Balance</th></tr></thead>
        <tbody>
          {accounts.map(a => <tr key={a.id}><td>{a.id}</td><td>{a.user_id}</td><td>{a.account_number}</td><td>{a.balance}</td></tr>)}
        </tbody>
      </table>
      </div>

      <h3 style={{ marginTop: 24 }}>Transactions</h3>
      <div className="card">
      <table>
        <thead><tr><th>ID</th><th>From</th><th>To</th><th>Amount</th><th>Type</th><th>Date</th></tr></thead>
        <tbody>
          {txs.map(t => <tr key={t.id}><td>{t.id}</td><td>{t.from_account || '-'}</td><td>{t.to_account || '-'}</td><td>{t.amount}</td><td>{t.type}</td><td>{new Date(t.date).toLocaleString()}</td></tr>)}
        </tbody>
      </table>
      </div>
    </div>
  )
}


