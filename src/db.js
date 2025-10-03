const { Client } = require('pg');

const client = new Client({
  connectionString: process.env.DATABASE_URL || 'postgresql://defi:example@localhost:5432/defilending'
});

module.exports = {
  async connect() {
    await client.connect();
    console.log('Postgres connected');
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        email TEXT UNIQUE,
        is_admin BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS loans (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id),
        amount NUMERIC,
        collateral JSONB,
        status TEXT DEFAULT 'requested',
        payment_address TEXT,
        payment_token TEXT,
        payment_tx_hash TEXT,
        created_at TIMESTAMP DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS payments (
        id SERIAL PRIMARY KEY,
        loan_id INTEGER REFERENCES loans(id),
        tx_hash TEXT,
        token TEXT,
        amount NUMERIC,
        status TEXT DEFAULT 'pending',
        verified_at TIMESTAMP
      );
    `);
  },
  client
};