# Payment Scaffold Starter

This repository contains a deployable starter scaffold for a multi-currency payment app (wallets, P2P, outbound payouts, inbound webhooks). It's a minimal MVP to get you started; adapters for real providers are mocked and documented for replacement.

What's included
- Backend: Node.js + TypeScript + Express
- Frontend: React (PWA-ready) minimal UI
- Postgres schema (SQL) and Redis worker scaffolding
- Mock FX provider and mock payout adapter with webhook handling
- Docker Compose for local development

Local development
1. Copy .env.example to .env and set DATABASE_URL, REDIS_URL, JWT_SECRET
2. docker-compose up --build  # starts postgres, redis, backend, frontend
3. Run migrations: psql $DATABASE_URL -f db/schema.sql
4. Open http://localhost:3000 for frontend, API at http://localhost:4000

Notes
- This is an MVP scaffold. Replace mock adapters in src/services with real provider integrations and secure secrets in a secrets manager before production.
