-- Postgres schema for payments scaffold

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name TEXT,
  email TEXT UNIQUE,
  phone TEXT UNIQUE,
  password_hash TEXT,
  preferred_currency TEXT DEFAULT 'MWK',
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS currencies (
  iso CHAR(3) PRIMARY KEY,
  name TEXT,
  decimals INT DEFAULT 2
);

INSERT INTO currencies(iso,name,decimals) VALUES
('MWK','Malawian Kwacha',2),
('USD','US Dollar',2),
('GBP','British Pound',2),
('ZMW','Zambian Kwacha',2),
('INR','Indian Rupee',2)
ON CONFLICT DO NOTHING;

CREATE TABLE IF NOT EXISTS wallets (
  id SERIAL PRIMARY KEY,
  user_id INT REFERENCES users(id) ON DELETE CASCADE,
  currency CHAR(3) REFERENCES currencies(iso),
  balance BIGINT DEFAULT 0,
  UNIQUE(user_id,currency)
);

CREATE TABLE IF NOT EXISTS transactions (
  id SERIAL PRIMARY KEY,
  from_wallet_id INT REFERENCES wallets(id),
  to_wallet_id INT REFERENCES wallets(id),
  amount BIGINT NOT NULL,
  currency CHAR(3),
  type TEXT,
  status TEXT,
  provider_ref TEXT,
  metadata JSONB,
  created_at TIMESTAMP DEFAULT NOW()
);
