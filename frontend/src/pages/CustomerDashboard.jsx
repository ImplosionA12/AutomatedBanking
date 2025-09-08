import React, { useEffect, useMemo, useState } from 'react'
import { api } from '../lib/api.js'

export default function CustomerDashboard() {
  const [accounts, setAccounts] = useState([])
  const [selectedId, setSelectedId] = useState('')
  const [txs, setTxs] = useState([])
  const [transfer, setTransfer] = useState({ to_account_number: '', amount: 0 })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  async function loadAccounts() {
    const res = await api().get('/api/accounts/mine')
    setAccounts(res.data)
    if (res.data.length && !selectedId) setSelectedId(String(res.data[0].id))
  }

  async function loadTxs(accountId) {
    if (!accountId) return setTxs([])
    const res = await api().get('/api/transactions/account/' + accountId)
    setTxs(res.data)
  }

  useEffect(() => { loadAccounts() }, [])
  useEffect(() => { loadTxs(selectedId) }, [selectedId])

  const current = useMemo(() => accounts.find(a => String(a.id) === String(selectedId)), [accounts, selectedId])

  async function onTransfer(e) {
    e.preventDefault()
    setError(''); setSuccess('')
    if (!current) return setError('Select an account')
    if (!transfer.to_account_number || transfer.amount <= 0) return setError('Enter valid details')
    try {
      await api().post('/api/transactions/transfer', {
        from_account_id: current.id,
        to_account_number: transfer.to_account_number,
        amount: Number(transfer.amount)
      })
      setTransfer({ to_account_number: '', amount: 0 })
      setSuccess('Transfer complete')
      await Promise.all([loadAccounts(), loadTxs(current.id)])
    } catch (err) {
      setError(err.response?.data?.message || 'Transfer failed')
    }
  }

  return (
    <div className="page">
      <h2>Customer Dashboard</h2>
      <section className="grid-2" style={{ alignItems: 'start' }}>
        <div className="card">
          <h3>My Accounts</h3>
          <select value={selectedId} onChange={e => setSelectedId(e.target.value)}>
            {accounts.map(a => <option key={a.id} value={a.id}>{a.account_number} (Balance: {a.balance})</option>)}
          </select>
          {current && (
            <div style={{ marginTop: 12 }}>
              <div><b>Account:</b> {current.account_number}</div>
              <div><b>Balance:</b> {current.balance}</div>
            </div>
          )}
          <h3 style={{ marginTop: 16 }}>Transfer Money</h3>
          <form onSubmit={onTransfer} style={{ display: 'grid', gap: 8, maxWidth: 360 }}>
            <input placeholder="To Account Number" value={transfer.to_account_number} onChange={e => setTransfer({ ...transfer, to_account_number: e.target.value })} required />
            <input placeholder="Amount" type="number" min="1" value={transfer.amount} onChange={e => setTransfer({ ...transfer, amount: Number(e.target.value) })} required />
            {error && <div className="error">{error}</div>}
            {success && <div className="success">{success}</div>}
            <button>Send</button>
          </form>
        </div>
        <div className="card">
          <h3>Transactions</h3>
          <table style={{ width: '100%' }}>
            <thead><tr><th>ID</th><th>From</th><th>To</th><th>Amount</th><th>Type</th><th>Date</th></tr></thead>
            <tbody>
              {txs.map(t => (
                <tr key={t.id}>
                  <td>{t.id}</td><td>{t.from_account || '-'}</td><td>{t.to_account || '-'}</td><td>{t.amount}</td><td>{t.type}</td><td>{new Date(t.date).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}


