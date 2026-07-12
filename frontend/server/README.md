# Goldshine Tally — Backend

Express + TypeScript + Mongoose backend backed by **MongoDB Atlas**, providing a
REST API for the Goldshine Tally frontend (gold/silver pawn shop & jewelry sales).

## Stack

- Node 18+, TypeScript
- Express 4 + Helmet, CORS, Morgan, express-rate-limit
- Mongoose 8 (MongoDB Atlas)
- JWT auth (`jsonwebtoken` + `bcryptjs`)
- Zod request validation

## Quick start

```bash
cd server
cp .env.example .env       # then edit MONGODB_URI + JWT_SECRET
npm install
npm run seed               # optional: load demo data + a demo user
npm run dev                # http://localhost:4000
```

### MongoDB Atlas setup

1. Create a free cluster at https://www.mongodb.com/atlas.
2. Add a database user (username/password) and allow your IP in **Network Access**
   (or use `0.0.0.0/0` for development).
3. Click **Connect → Drivers** and copy the SRV connection string. It looks like:
   ```
   mongodb+srv://<user>:<password>@<cluster>.mongodb.net/?retryWrites=true&w=majority
   ```
4. Paste it into `.env` as `MONGODB_URI` (URL-encode special characters in the
   password). The DB name is set via `MONGODB_DB` (default: `goldshine`).

## Scripts

| Command         | Purpose                                  |
| --------------- | ---------------------------------------- |
| `npm run dev`   | Start with hot-reload (ts-node-dev)      |
| `npm run build` | Compile to `dist/`                       |
| `npm start`     | Run compiled JS from `dist/`             |
| `npm run seed`  | Wipe + seed demo data (idempotent)       |
| `npm run lint`  | Type-check only (`tsc --noEmit`)         |

The seed creates a demo login: **`demo@goldshine.local` / `demo1234`**.

## API

All routes are prefixed with `/api`. Everything except `/api/health` and
`/api/auth/*` requires `Authorization: Bearer <token>`.

### Auth
- `POST /api/auth/signup`  — `{ name, email, password, shop? }`
- `POST /api/auth/login`   — `{ email, password }`
- `GET  /api/auth/me`

### Customers
- `GET    /api/customers?search=...`
- `GET    /api/customers/:id`        — returns customer + their loans + purchases
- `POST   /api/customers`
- `PUT    /api/customers/:id`
- `DELETE /api/customers/:id`

### Gold rates
- `GET    /api/gold-rates?from=YYYY-MM-DD&to=YYYY-MM-DD&limit=N`
- `GET    /api/gold-rates/today`
- `POST   /api/gold-rates`           — upsert by `rateDate`
- `PUT    /api/gold-rates/:id`
- `DELETE /api/gold-rates/:id`

### Loans (+ payments)
- `GET    /api/loans?customerId=&status=`
- `GET    /api/loans/:id`            — loan + payments
- `POST   /api/loans`
- `PUT    /api/loans/:id`
- `DELETE /api/loans/:id`            — cascades to its payments
- `GET    /api/loans/:id/payments`
- `POST   /api/loans/:id/payments`   — auto-updates `loan.totalPaid`/`status`
- `DELETE /api/loans/:loanId/payments/:paymentId`

### Purchases (+ payments)
- `GET    /api/purchases?customerId=`
- `GET    /api/purchases/:id`        — purchase + payments
- `POST   /api/purchases`
- `PUT    /api/purchases/:id`
- `DELETE /api/purchases/:id`
- `GET    /api/purchases/:id/payments`
- `POST   /api/purchases/:id/payments`  — auto-updates `purchase.paidAmount`
- `DELETE /api/purchases/:purchaseId/payments/:paymentId`

### Dashboard
- `GET /api/dashboard` — counts, totals (loans disbursed/due, purchase
  revenue/due), gold/silver holdings (active loans only), and the latest rate.

## Data model

Mongoose models in `src/models/` mirror the frontend interfaces in
`src/data/dummy.ts`:

- `User` — operator account (email + bcrypt hash)
- `Customer` — pawn-shop customer (with optional human `code` like `C001`)
- `GoldRate` — daily 18K/22K/24K + silver rates, unique by `rateDate`
- `Loan` — collateralised loan with status `active|closed|overdue`
- `LoanPayment` — payments against a loan; rolls up into `loan.totalPaid`
- `Purchase` — sale (gold/silver item) with running `paidAmount`
- `PurchasePayment` — payments against a purchase

## Wiring the frontend

Set the API base URL in your Vite app and replace `src/lib/auth.ts` calls with
`fetch` to `/api/auth/*`. Example:

```ts
const API = import.meta.env.VITE_API_URL ?? "http://localhost:4000/api";
const res = await fetch(`${API}/auth/login`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email, password }),
});
```

Persist the returned `token` in `localStorage` and send it as
`Authorization: Bearer <token>` on subsequent requests. Add the frontend origin
(e.g. `http://localhost:8080`) to `CORS_ORIGINS` in `.env`.
