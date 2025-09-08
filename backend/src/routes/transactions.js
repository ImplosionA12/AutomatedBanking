import { Router } from 'express';
import { all, get, run } from '../db.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();

// Admin or staff: view all transactions
router.get('/', authenticate, authorize('admin', 'staff'), async (req, res) => {
  const txs = await all('SELECT * FROM transactions ORDER BY date DESC');
  res.json(txs);
});

// Customer: view own transactions by account
router.get('/account/:accountId', authenticate, authorize('customer'), async (req, res) => {
  const account = await get('SELECT * FROM accounts WHERE id = ?', [req.params.accountId]);
  if (!account || account.user_id !== req.user.id) return res.status(404).json({ message: 'Not found' });
  const txs = await all('SELECT * FROM transactions WHERE from_account = ? OR to_account = ? ORDER BY date DESC', [account.account_number, account.account_number]);
  res.json(txs);
});

// Staff: approve recorded transactions (demo purpose)
router.post('/approve/:id', authenticate, authorize('admin', 'staff'), async (req, res) => {
  const tx = await get('SELECT * FROM transactions WHERE id = ?', [req.params.id]);
  if (!tx) return res.status(404).json({ message: 'Not found' });
  await run('UPDATE transactions SET approved = 1 WHERE id = ?', [req.params.id]);
  res.json({ ok: true });
});

// Customer: transfer money
router.post('/transfer', authenticate, authorize('customer'), async (req, res) => {
  const { from_account_id, to_account_number, amount } = req.body;
  if (!from_account_id || !to_account_number || !amount || amount <= 0) {
    return res.status(400).json({ message: 'Invalid data' });
  }
  const from = await get('SELECT * FROM accounts WHERE id = ?', [from_account_id]);
  if (!from || from.user_id !== req.user.id) return res.status(403).json({ message: 'Forbidden' });
  const to = await get('SELECT * FROM accounts WHERE account_number = ?', [to_account_number]);
  if (!to) return res.status(404).json({ message: 'Destination not found' });
  if (from.balance < amount) return res.status(400).json({ message: 'Insufficient funds' });

  await run('UPDATE accounts SET balance = balance - ? WHERE id = ?', [amount, from.id]);
  await run('UPDATE accounts SET balance = balance + ? WHERE id = ?', [amount, to.id]);
  const result = await run(
    'INSERT INTO transactions (from_account, to_account, amount, type, date, approved) VALUES (?, ?, ?, ?, ?, ?)',
    [from.account_number, to.account_number, amount, 'transfer', new Date().toISOString(), 1]
  );
  res.json({ id: result.id, ok: true });
});

// Staff: deposit/withdraw for customers
router.post('/adjust', authenticate, authorize('admin', 'staff'), async (req, res) => {
  const { account_id, amount, type } = req.body; // type: deposit|withdraw
  if (!account_id || !amount || amount <= 0 || !['deposit', 'withdraw'].includes(type)) {
    return res.status(400).json({ message: 'Invalid data' });
  }
  const account = await get('SELECT * FROM accounts WHERE id = ?', [account_id]);
  if (!account) return res.status(404).json({ message: 'Account not found' });
  const delta = type === 'deposit' ? amount : -amount;
  if (type === 'withdraw' && account.balance < amount) return res.status(400).json({ message: 'Insufficient funds' });
  await run('UPDATE accounts SET balance = balance + ? WHERE id = ?', [delta, account_id]);
  const result = await run(
    'INSERT INTO transactions (from_account, to_account, amount, type, date, approved) VALUES (?, ?, ?, ?, ?, ?)',
    [type === 'withdraw' ? account.account_number : null, type === 'deposit' ? account.account_number : null, amount, type, new Date().toISOString(), 1]
  );
  res.json({ id: result.id, ok: true });
});

export default router;


