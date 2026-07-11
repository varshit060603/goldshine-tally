## Goal
Create a new `FEATURES.md` at the repository root that documents every feature currently in the DhanMitra pawnshop app, with clear explanations for each.

## File to create
- `FEATURES.md`

## Structure of the document

### 1. Overview
One short paragraph: DhanMitra is a pawnshop management app for Indian gold/silver shops, covering customers, gold rates, loans against collateral, outright metal purchases, payments, and business analytics.

### 2. Landing & Marketing
- **Landing page (`/`)** — Hero, feature highlights, mock dashboard preview, scroll-reveal animations, sticky glassmorphism header, animated background blobs, shimmer CTA buttons, gradient headings.
- **Fluid responsive scaling** — Global `clamp()` root font-size so the whole app adapts smoothly across 12" / 14" / 16" laptops.

### 3. Authentication (mock/demo)
- **Signup (`/signup`)** — Create a demo account, stored client-side.
- **Login (`/login`)** — Mock login against locally stored credentials.
- **Protected routes** — `ProtectedRoute` guards all app pages and redirects unauthenticated users to login.
- **Logout** from the sidebar.

### 4. Dashboard (`/`, authenticated)
- **Today's rates card** — Gold 24K/22K/18K and Silver per gram for the latest recorded date.
- **KPI stat cards** — Total customers, active loans (with overdue count), loans outstanding vs disbursed, purchase revenue vs due, gold/silver holdings from active loans, this-month purchases and loans.
- **30-day rate trend chart** — Line chart of 22K, 24K, and silver per-gram rates (Recharts).
- **Recent transactions feed** — Latest loans and purchases merged and sorted, with customer, date, amount, and status badge; click routes to Transactions.

### 5. Customers (`/customers`)
- List, search, add, edit, and delete customers.
- Stores full name, contact, ID proof, address, and links to their loans/purchases.

### 6. Gold & Silver Rates (`/gold-rates`)
- Daily rate entries for 24K, 22K, 18K gold, and silver (per gram).
- Add today's rate, edit or delete past entries; latest rate powers the dashboard and new-loan/new-purchase valuation.

### 7. Loans against collateral (`/new-loan`, `/transactions`)
- **Create a loan** — Pick customer, metal (gold/silver), purity (18K/22K/24K/925), weight, auto-computed collateral value from the day's rate, loan amount, interest rate, monthly interest type, tenure in months, start date, due date, notes.
- **Loan status** — active, closed, overdue.
- **Loan payments** — Record principal + interest split, payment mode, date; auto-updates `totalPaid` and auto-closes the loan when fully paid; deleting a payment reverts status.
- **List & filter** loans by customer or status.

### 8. Purchases (outright buying of metal) (`/new-purchase`, `/transactions`)
- **Create a purchase** — Customer, item type, metal, purity, weight, rate/gram, making charges, total amount, payment mode, date, notes.
- **Purchase payments** — Partial payments tracked against `paidAmount`; delete reverts the balance.
- **List & filter** purchases by customer.

### 9. Transactions (`/transactions`)
- Unified view of loans and purchases with status badges, amounts, and quick navigation into each record.

### 10. Inventory (`/inventory`)
- Aggregated view of gold and silver holdings currently held as collateral from active loans (grams by metal).

### 11. Operations (`/operations`)
- Operational overview page combining outstanding dues, overdue loans, and daily activity for staff.

### 12. Design system
- Warm gold palette (primary `hsl(38 70% 45%)`), dark sidebar (`hsl(30 12% 12%)`), DM Serif Display headings + DM Sans body, INR currency formatting, semantic tokens in `index.css`.
- Reusable UI: `StatCard`, shadcn cards/badges/buttons, `AppSidebar` + `AppLayout` shell.

### 13. Backend API (Express + MongoDB, `server/`)
- REST routes: `/auth`, `/customers`, `/gold-rates`, `/loans` (+ `/loans/:id/payments`), `/purchases` (+ `/purchases/:id/payments`), `/dashboard` aggregate.
- Mongoose models: `User`, `Customer`, `GoldRate`, `Loan`, `LoanPayment`, `Purchase`, `PurchasePayment`.
- Zod request validation, centralized error middleware, JWT auth middleware, seed script.

### 14. Cross-cutting UX
- Client-side scroll reveal (`use-reveal`), toast notifications (`use-toast`), mobile detection (`use-mobile`), 404 page, keyboard-friendly forms.

## Notes
- Document-only change; no source files modified.
- Length target: ~200–300 lines of readable markdown with H2/H3 headings and bullet lists.
