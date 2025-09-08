import { db, run } from './db.js';
import bcrypt from 'bcrypt';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

async function main() {
  await run('PRAGMA foreign_keys = ON');
  await run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    role TEXT NOT NULL CHECK(role IN ("admin", "staff", "customer")),
    password TEXT NOT NULL
  )`);

  await run(`CREATE TABLE IF NOT EXISTS accounts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    account_number TEXT UNIQUE NOT NULL,
    balance REAL NOT NULL DEFAULT 0,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  )`);

  await run(`CREATE TABLE IF NOT EXISTS transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    from_account TEXT,
    to_account TEXT,
    amount REAL NOT NULL,
    type TEXT NOT NULL,
    date TEXT NOT NULL,
    approved INTEGER NOT NULL DEFAULT 0
  )`);

  const adminPass = await bcrypt.hash('admin123', 10);
  const staffPass = await bcrypt.hash('staff123', 10);
  const custPass = await bcrypt.hash('customer123', 10);

  await run('DELETE FROM transactions');
  await run('DELETE FROM accounts');
  await run('DELETE FROM users');

  const admin = await run('INSERT INTO users (name, email, role, password) VALUES (?, ?, ?, ?)', ['Admin One', 'admin@bank.local', 'admin', adminPass]);
  const staff = await run('INSERT INTO users (name, email, role, password) VALUES (?, ?, ?, ?)', ['Staff One', 'staff@bank.local', 'staff', staffPass]);
  const cust1 = await run('INSERT INTO users (name, email, role, password) VALUES (?, ?, ?, ?)', ['Alice Customer', 'alice@bank.local', 'customer', custPass]);
  const cust2 = await run('INSERT INTO users (name, email, role, password) VALUES (?, ?, ?, ?)', ['Bob Customer', 'bob@bank.local', 'customer', custPass]);

  const a1 = await run('INSERT INTO accounts (user_id, account_number, balance) VALUES (?, ?, ?)', [cust1.id, 'ACC1001', 1200]);
  const a2 = await run('INSERT INTO accounts (user_id, account_number, balance) VALUES (?, ?, ?)', [cust2.id, 'ACC1002', 800]);

  await run('INSERT INTO transactions (from_account, to_account, amount, type, date, approved) VALUES (?, ?, ?, ?, ?, ?)', ['ACC1001', 'ACC1002', 100, 'transfer', new Date().toISOString(), 1]);
  await run('INSERT INTO transactions (from_account, to_account, amount, type, date, approved) VALUES (?, ?, ?, ?, ?, ?)', [null, 'ACC1001', 250, 'deposit', new Date().toISOString(), 1]);

  console.log('Seed complete');
  db.close();
}

main().catch((e) => {
  console.error(e);
  db.close();
});


