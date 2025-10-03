const express = require('express');
const bodyParser = require('body-parser');
const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin');
const paymentRoutes = require('./routes/payments');
const db = require('./db');

const app = express();
app.use(bodyParser.json());

// health
app.get('/health', (req, res) => res.json({ ok: true }));

// API
app.use('/auth', authRoutes);
app.use('/admin', adminRoutes);
app.use('/payments', paymentRoutes);

// error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'internal_error' });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, async () => {
  console.log(`API listening on ${PORT}`);
  await db.connect();
});