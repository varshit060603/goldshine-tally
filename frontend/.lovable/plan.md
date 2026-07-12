
## Goal

Replace the current mock/dummy data layer with real calls to your FastAPI backend (JWT auth, snake_case models, async fetching) while keeping the existing UI intact.

## What needs to change

The frontend today:
- Reads all data synchronously from `src/data/dummy.ts` (customers, loans, purchases, rates)
- Uses a mock `login()` in `src/lib/auth.ts` that just writes a fake user to localStorage
- Uses camelCase fields (`fullName`, `loanAmount`, `rate22kPerGram`) that don't match your API (`full_name`, `loan_amount`, `gold_22k`)

Your FastAPI provides:
- `/auth/signup`, `/auth/login` (returns JWT), `/auth/me`
- `/customers`, `/customers/{id}`, `/customers/{id}/transactions`
- `/gold-rates`, `/gold-rates/latest`, `/gold-rates/trend`
- `/loans`, `/loans/{id}/payments`
- `/purchases`, `/purchases/{id}/payments`
- `/transactions`, `/dashboard`, `/inventory`, `/operations`

## Plan

### 1. Foundation (once)
- Add `VITE_API_BASE_URL` support (default `http://localhost:8000`) in `.env` + `src/vite-env.d.ts`.
- Create `src/lib/api.ts`: typed `fetch` wrapper that attaches `Authorization: Bearer <token>`, throws on non-2xx, plus typed methods for every endpoint (matching your Pydantic models).
- Rewrite `src/lib/auth.ts`: token + user stored in localStorage, real `login()`, `signup()`, `logout()`, `getToken()`, `getUser()`, `isAuthed()`.
- Update `ProtectedRoute` to also revalidate via `/auth/me` on mount (optional).

### 2. Auth pages
- `Login.tsx`: submit → `POST /auth/login` (OAuth2 form) → store token → redirect.
- `Signup.tsx`: submit → `POST /auth/signup` with `shop_name`, `owner_name`, `email`, `phone`, `password` (needs a phone + shop-name field added to the form since your model requires them).

### 3. Data pages (rewrite to use `useEffect` + API)
- **Dashboard**: `GET /dashboard` for KPIs, `GET /gold-rates/trend` for chart, `GET /gold-rates/latest` for today's rates.
- **Customers**: `GET /customers` list + search; `GET /customers/{id}/transactions` for profile view; `POST /customers` for add.
- **GoldRates**: `GET /gold-rates` list, `POST /gold-rates` create, `PUT/DELETE` for edit.
- **NewLoan**: `POST /loans` (with customer picker via `/customers`).
- **NewPurchase**: `POST /purchases`.
- **Transactions**: `GET /transactions`.
- **Inventory**: `GET /inventory`.
- **Operations**: `GET /operations`.
- Loan/Purchase payment dialogs in Customers page: `POST /loans/{id}/payments`, `POST /purchases/{id}/payments`.

### 4. Field-name adapters
Rather than rewriting every UI reference, add a thin mapper in `src/lib/api.ts` that converts API responses (`full_name`, `loan_amount`, `gold_22k`) into the camelCase shape the UI already expects (`fullName`, `loanAmount`, `rate22kPerGram`). This keeps JSX changes minimal.

### 5. Cleanup
- Delete `src/data/dummy.ts` once all pages are migrated (or keep as fallback types).
- Add a small loading + error UI pattern (skeleton + toast on error).

## Technical notes

- FastAPI's `OAuth2PasswordRequestForm` expects `application/x-www-form-urlencoded` with `username` + `password` fields — the login call must use `URLSearchParams`, not JSON.
- CORS: your FastAPI needs to allow `http://localhost:8080` (Vite) and your published preview origin. If it doesn't yet, I'll flag it — but I can't change server code from here unless you want me to.
- The old Express server under `server/` becomes unused; I'll leave it in place unless you want it deleted.
- Dates: your Pydantic models use `date`/`datetime` — I'll send ISO `YYYY-MM-DD` strings.

## Question before I start

This is a lot of files to touch (auth + 8 pages). Do you want me to:
- **(A)** Do the full migration in one pass (foundation + all pages), or
- **(B)** Ship the foundation + auth + Dashboard first so you can point the app at your running FastAPI and verify it works, then I migrate the remaining pages in a second pass?

I'd recommend **B** so we catch any CORS/URL/shape issues early on a small surface before rewriting every page.
