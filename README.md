# DeFi Lending — Admin & Payment Backend (expanded)

This backend scaffold includes:
- Admin endpoints secured by JWT + optional TOTP 2FA
- Payment verification for EVM (ethers), TRON (tronweb), BTC (BlockCypher)
- Benefits endpoint with catchy copy you can surface on the frontend
- Docker + docker-compose friendly

Quick start
1. Copy `.env.example` to `.env` and set:
   - ADMIN_USERNAME (your admin username)
   - ADMIN_PASSWORD (a strong password)
   - ADMIN_2FA_SECRET (base32 secret) OR use ADMIN_SETUP_KEY + /auth/admin/2fa-setup to generate it.
   - JWT_SECRET (strong random string)
2. Build & run:
   - `docker-compose up --build`
   - API: http://localhost:4000
3. Admin login:
   - POST /auth/admin/login { username, password, otp } -> returns JWT
   - Use Authorization: Bearer <token> for /admin routes

Security notes
- Keep ADMIN_PASSWORD and ADMIN_2FA_SECRET in your secret manager; never commit them.
- Use ADMIN_SETUP_KEY when generating initial TOTP secrets to avoid leaking setup endpoints.
- For production use a managed Postgres and set up backups for the DB volume.

Marketing copy (benefits)
- Fast Approvals: Get loan approval in minutes.
- Admin-Verified Safety: Dedicated admin verification for every loan.
- Multi-Crypto Support: Accept payments in BTC, ETH, BNB, USDT (cross-chain ready).
- Transparent Fees: No hidden fees — clear and fair.
- Round-the-Clock Support: Support you can rely on.
- Deploy-Ready Security: Secure-by-design so you can run on cloud or VPS.

Deployment tips
- Use a secret manager for env vars (AWS Secrets Manager, Vault, etc.)
- Run the payment verifier as a background worker for large-scale verification (Redis + Bull)
- Use webhooks from reliable explorers or your own indexer to avoid heavy polling.


End of files.