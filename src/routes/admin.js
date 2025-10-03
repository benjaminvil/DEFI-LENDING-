const express = require('express');
const db = require('../db').client;
const jwt = require('jsonwebtoken');
const router = express.Router();

function requireAdmin(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return res.status(401).json({ error: 'missing_token' });
  const token = auth.split(' ')[1];
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'dev_jwt_secret');
    if (payload.role !== 'admin') return res.status(403).json({ error: 'forbidden' });
    if (process.env.ADMIN_USERNAME && payload.sub !== process.env.ADMIN_USERNAME) {
      return res.status(403).json({ error: 'forbidden' });
    }
    req.admin = payload;
    return next();
  } catch (err) {
    return res.status(401).json({ error: 'invalid_token' });
  }
}

router.use(requireAdmin);

// List users
router.get('/users', async (req, res) => {
  const r = await db.query('SELECT id, email, is_admin, created_at FROM users ORDER BY id DESC');
  res.json(r.rows);
});

// List loans
router.get('/loans', async (req, res) => {
  const r = await db.query('SELECT * FROM loans ORDER BY created_at DESC LIMIT 200');
  res.json(r.rows);
});

// View payments
router.get('/payments', async (req, res) => {
  const r = await db.query('SELECT * FROM payments ORDER BY created_at DESC LIMIT 200');
  res.json(r.rows);
});

// Verify payment manually (admin action)
router.post('/payments/:id/verify', async (req, res) => {
  const { id } = req.params;
  const { mark } = req.body;
  await db.query('UPDATE payments SET status=$1, verified_at=NOW() WHERE id=$2', [mark || 'verified', id]);
  res.json({ ok: true });
});

module.exports = router;