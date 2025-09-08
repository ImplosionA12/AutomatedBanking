import { Router } from 'express';
import { all, get, run } from '../db.js';
import { authenticate, authorize } from '../middleware/auth.js';
import bcrypt from 'bcrypt';

const router = Router();

// Admin only: list users
router.get('/', authenticate, authorize('admin'), async (req, res) => {
  const users = await all('SELECT id, name, email, role FROM users ORDER BY id DESC');
  res.json(users);
});

// Admin only: create staff or admin
router.post('/', authenticate, authorize('admin'), async (req, res) => {
  const { name, email, role, password } = req.body;
  if (!name || !email || !role || !password) return res.status(400).json({ message: 'Missing fields' });
  const existing = await get('SELECT id FROM users WHERE email = ?', [email]);
  if (existing) return res.status(409).json({ message: 'Email already in use' });
  const hashed = await bcrypt.hash(password, 10);
  const result = await run('INSERT INTO users (name, email, role, password) VALUES (?, ?, ?, ?)', [name, email, role, hashed]);
  res.json({ id: result.id, name, email, role });
});

// Admin only: update user
router.put('/:id', authenticate, authorize('admin'), async (req, res) => {
  const { name, email, role, password } = req.body;
  const user = await get('SELECT * FROM users WHERE id = ?', [req.params.id]);
  if (!user) return res.status(404).json({ message: 'Not found' });
  let hashed = user.password;
  if (password) hashed = await bcrypt.hash(password, 10);
  await run('UPDATE users SET name=?, email=?, role=?, password=? WHERE id=?', [name ?? user.name, email ?? user.email, role ?? user.role, hashed, req.params.id]);
  res.json({ id: user.id, name: name ?? user.name, email: email ?? user.email, role: role ?? user.role });
});

// Admin only: delete user
router.delete('/:id', authenticate, authorize('admin'), async (req, res) => {
  await run('DELETE FROM users WHERE id = ?', [req.params.id]);
  res.json({ ok: true });
});

export default router;


