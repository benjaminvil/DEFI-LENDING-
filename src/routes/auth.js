const express = require('express');
const jwt = require('jsonwebtoken');
const speakeasy = require('speakeasy');

const router = express.Router();

// Admin login route
// Expects JSON: { username, password, otp }
router.post('/admin/login', (req, res) => {
  const { username, password, otp } = req.body;

  const ADMIN_USERNAME = process.env.ADMIN_USERNAME;
  const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
  const ADMIN_2FA_SECRET = process.env.ADMIN_2FA_SECRET;
  const ADMIN_2FA_REQUIRED = (process.env.ADMIN_2FA_REQUIRED || 'true') === 'true';

  if (!ADMIN_USERNAME || !ADMIN_PASSWORD) {
    return res.status(500).json({ error: 'admin_not_configured' });
  }

  if (username !== ADMIN_USERNAME || password !== ADMIN_PASSWORD) {
    return res.status(403).json({ error: 'invalid_credentials' });
  }

  if (ADMIN_2FA_REQUIRED) {
    if (!ADMIN_2FA_SECRET) return res.status(500).json({ error: '2fa_not_configured' });
    const verified = speakeasy.totp.verify({
      secret: ADMIN_2FA_SECRET,
      encoding: 'base32',
      token: String(otp || '')
    });
    if (!verified) return res.status(403).json({ error: 'invalid_otp' });
  }

  const token = jwt.sign({
    sub: username,
    role: 'admin'
  }, process.env.JWT_SECRET || 'dev_jwt_secret', { expiresIn: '8h' });

  return res.json({ token });
});

// Optional: generate 2FA secret (protected by ADMIN_SETUP_KEY)
router.get('/admin/2fa-setup', (req, res) => {
  const ADMIN_SETUP_KEY = process.env.ADMIN_SETUP_KEY;
  if (!ADMIN_SETUP_KEY || req.headers['x-setup-key'] !== ADMIN_SETUP_KEY) {
    return res.status(403).json({ error: 'forbidden' });
  }
  const secret = speakeasy.generateSecret({ name: 'DeFiLending Admin' });
  res.json({ base32: secret.base32, otpauth_url: secret.otpauth_url });
});

module.exports = router;