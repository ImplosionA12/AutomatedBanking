import { Router } from 'express';
import { all, get, run } from '../db.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();

// Admin or staff: list all accounts
router.get('/', authenticate, authorize('admin', 'staff'), async (req, res) => {
  const accounts = await all('SELECT * FROM accounts');
  res.json(accounts);
});

// Customer: get own accounts
router.get('/mine', authenticate, authorize('customer'), async (req, res) => {
  const accounts = await all('SELECT * FROM accounts WHERE user_id = ?', [req.user.id]);
  res.json(accounts);
});

// Admin or staff: create account for a user
router.post('/', authenticate, authorize('admin', 'staff'), async (req, res) => {
  const { user_id, account_number, balance } = req.body;
  if (!user_id || !account_number) return res.status(400).json({ message: 'Missing fields' });
  const result = await run('INSERT INTO accounts (user_id, account_number, balance) VALUES (?, ?, ?)', [user_id, account_number, balance ?? 0]);
  res.json({ id: result.id, user_id, account_number, balance: balance ?? 0 });
});

// Admin or staff: update account balance
router.put('/:id', authenticate, authorize('admin', 'staff'), async (req, res) => {
  const account = await get('SELECT * FROM accounts WHERE id = ?', [req.params.id]);
  if (!account) return res.status(404).json({ message: 'Not found' });
  const { balance } = req.body;
  await run('UPDATE accounts SET balance = ? WHERE id = ?', [balance ?? account.balance, req.params.id]);
  res.json({ ...account, balance: balance ?? account.balance });
});

// Admin or staff: delete account
router.delete('/:id', authenticate, authorize('admin', 'staff'), async (req, res) => {
  await run('DELETE FROM accounts WHERE id = ?', [req.params.id]);
  res.json({ ok: true });
});

export default router;


