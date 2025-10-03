const express = require('express');
const db = require('../db').client;
const qr = require('qrcode');
const verifier = require('../services/paymentVerifier');
const router = express.Router();

// Return payment addresses for a loan (only when needed)
router.get('/loan/:loanId/address', async (req, res) => {
  const { loanId } = req.params;
  const r = await db.query('SELECT id, payment_address, payment_token FROM loans WHERE id=$1', [loanId]);
  if (r.rowCount === 0) return res.status(404).json({ error: 'not_found' });
  const loan = r.rows[0];

  const qrData = await qr.toDataURL(loan.payment_address);
  res.json({
    address: loan.payment_address,
    token: loan.payment_token,
    qr: qrData
  });
});

// Benefits endpoint (catchy marketing copy)
router.get('/benefits', async (req, res) => {
  const benefits = [
    { title: 'Fast Approvals', desc: 'Get your loan approved in minutes — not days. Our streamlined process cuts bureaucracy.' },
    { title: 'Admin-Verified Safety', desc: 'Every loan is reviewed by a dedicated admin to ensure security and trust.' },
    { title: 'Multi-Crypto Support', desc: 'Accept repayments in BTC, ETH, BNB, USDT on multiple chains — flexible and familiar.' },
    { title: 'Transparent Fees', desc: 'Clear, upfront rates with no hidden surprises — what you see is what you pay.' },
    { title: 'Round-the-Clock Support', desc: 'Expert help whenever you need it — our team is ready to assist.' },
    { title: 'Deploy-Ready Security', desc: 'Secure-by-design deployment practices so your funds and data remain safe.' }
  ];
  res.json({ benefits });
});

// Webhook for incoming tx notifications
router.post('/webhook/tx', async (req, res) => {
  const { txHash, token, toAddress, amount } = req.body;
  const loanRes = await db.query('SELECT id FROM loans WHERE payment_address=$1 LIMIT 1', [toAddress]);
  const loanId = loanRes.rowCount ? loanRes.rows[0].id : null;
  const ins = await db.query(
    'INSERT INTO payments (loan_id, tx_hash, token, amount, status) VALUES ($1,$2,$3,$4,$5) RETURNING *',
    [loanId, txHash, token, amount, 'pending']
  );

  verifier.verifyAndUpdate(ins.rows[0]);

  res.json({ ok: true });
});

module.exports = router;