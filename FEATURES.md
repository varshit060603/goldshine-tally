# DhanMitra — Features

DhanMitra is a pawnshop management application built for Indian gold and silver shops. It brings together customer records, daily metal rates, loans against collateral, outright metal purchases, payment tracking, and business analytics in one warm, gold-themed interface. The frontend is a React + Vite + Tailwind app; the backend is an Express + MongoDB REST API in `server/`.

---

## 1. Landing & Marketing

### Landing page (`/`)
The public entry point that introduces DhanMitra to visitors.

- **Hero section** with a bold headline, subheading, and primary CTAs to sign up or log in.
- **Feature highlights** grid explaining the core capabilities of the app.
- **Mock dashboard preview** — a browser-styled card that shows a miniature version of the real dashboard (stat tiles + an animated CSS bar chart) so visitors can see the product at a glance.
- **Scroll-reveal animations** — sections fade and slide into view as the user scrolls, powered by an `IntersectionObserver` hook (`use-reveal`).
- **Sticky glassmorphism header** with backdrop blur that stays visible while scrolling.
- **Animated background blobs** and a subtle grid backdrop for depth.
- **Shimmer CTA buttons** and **gradient headings** (gold → maroon) for high-impact typography.
- **"Live" pulse indicator** on the mock statistics card to make the preview feel dynamic.

### Fluid responsive scaling
The entire app scales smoothly across 12", 14", and 16" laptops.

- Global `clamp()` root font-size in `src/index.css`: `html { font-size: clamp(14px, 0.7vw + 10px, 17px); }`.
- Because spacing, typography, and component sizes are all defined in `rem`, every screen — dashboard, forms, tables — automatically resizes with the viewport.
- Landing containers widen from `max-w-6xl` to `xl:max-w-7xl` with extra horizontal padding on larger displays.

---

## 2. Authentication (mock / demo)

A lightweight, backend-optional auth flow so users can try the app without any real accounts.

- **Signup (`/signup`)** — creates a demo account and stores the credentials locally.
- **Login (`/login`)** — validates against the locally stored account and issues a mock session.
- **Protected routes** — the `ProtectedRoute` component wraps every authenticated page and redirects unauthenticated visitors to `/login`.
- **Logout** — available from the sidebar; clears the local session and returns the user to the landing page.
- **Auth helpers** live in `src/lib/auth.ts` and can later be swapped for the real Express `/auth` endpoints in `server/src/routes/auth.ts` (JWT-based) without changing the UI.

---

## 3. Dashboard

The authenticated home screen — a one-glance snapshot of the whole business.

### Today's rates card
Shows the latest recorded per-gram rates for **Gold 24K**, **Gold 22K**, **Gold 18K**, and **Silver**, along with the rate date. These numbers feed valuation across the app.

### KPI stat cards
Two rows of headline metrics, each rendered by the reusable `StatCard` component with an icon, value, and optional subtitle:

- **Total Customers** — count of everyone in the customer directory.
- **Active Loans** — count of loans that are not closed, with an overdue count in the subtitle.
- **Loans Outstanding** — sum of `loanAmount − totalPaid` across non-closed loans, with total disbursed shown as context.
- **Purchase Revenue** — total of all purchase amounts, with outstanding purchase dues in the subtitle.
- **Gold Holdings** — grams of gold currently held as collateral from active loans.
- **Silver Holdings** — grams of silver held as collateral from active loans.
- **This Month Purchases** — count of purchases in the current month.
- **This Month Loans** — count of loans started in the current month.

### 30-day rate trend chart
A Recharts `LineChart` plotting 22K, 24K, and Silver per-gram rates over the last 30 days, so the owner can visually track market movement.

### Recent transactions feed
The latest loans and purchases merged into one list, sorted by date, showing:
- Type badge (Loan / Purchase)
- Customer name and record ID
- Amount in INR
- Status badge (active / overdue / closed / completed)
- Row is clickable and routes to `/transactions`.

---

## 4. Customers (`/customers`)

The central directory of everyone the shop deals with.

- **List, search, add, edit, and delete** customer records.
- Each customer stores full name, contact number, ID proof, and address.
- Every loan and purchase is linked back to a customer, so their profile becomes the anchor for their history.
- Backend routes live in `server/src/routes/customers.ts` with Zod validation and a Mongoose `Customer` model.

---

## 5. Gold & Silver Rates (`/gold-rates`)

Daily per-gram rate management — the source of truth for all valuation logic.

- Record rates for **24K gold, 22K gold, 18K gold, and silver** on any date (`YYYY-MM-DD`), one entry per day (upsert).
- **Add** today's rate, **edit** past entries, or **delete** wrong ones.
- The latest entry automatically powers:
  - the dashboard "Today's Rates" card,
  - the 30-day trend chart,
  - collateral valuation on the New Loan form,
  - the suggested rate on the New Purchase form.
- Backend: `server/src/routes/goldRates.ts` supports date-range queries (`from`, `to`, `limit`) and a `/today` shortcut for the most recent rate.

---

## 6. Loans against collateral (`/new-loan`, `/transactions`)

The core pawnshop workflow — lending cash against gold or silver.

### Creating a loan
The New Loan form captures:
- **Customer** (linked to the customer directory).
- **Collateral metal** — gold or silver.
- **Purity** — 18K / 22K / 24K for gold, 925 for silver.
- **Weight in grams**.
- **Collateral value** — auto-computed from the current day's rate × purity × weight.
- **Loan amount** — the cash disbursed to the customer.
- **Interest rate percent** and **interest type** (defaults to monthly).
- **Tenure in months**, **start date**, and **due date**.
- **Notes** for any custom terms.

### Loan status
Every loan carries one of three statuses that drive dashboard KPIs and filtering:
- `active` — running normally.
- `overdue` — past its due date and unpaid.
- `closed` — fully repaid.

### Loan payments
Each loan has its own repayment ledger (`LoanPayment` model):
- Record **principal paid**, **interest paid**, **total paid**, **payment mode**, and **payment date**.
- Posting a payment automatically **increments `totalPaid`** on the loan.
- When `totalPaid ≥ loanAmount`, the loan is **auto-closed**.
- **Deleting a payment** reverts the balance and re-opens the loan if it was closed.
- Endpoint: `POST /loans/:id/payments`, list via `GET /loans/:id/payments`.

### Listing & filtering
`GET /loans` supports filtering by `customerId` and `status`, sorted by newest start date. The Transactions page surfaces the same data in the UI.

---

## 7. Purchases (outright buying of metal) (`/new-purchase`, `/transactions`)

For when the shop **buys** gold or silver from a customer outright (not against a loan).

### Creating a purchase
The New Purchase form captures:
- **Customer**.
- **Item type** (e.g. chain, ring, coin).
- **Metal type** — gold or silver.
- **Purity** and **weight in grams**.
- **Rate per gram** — pre-filled from today's rate.
- **Making charges** (if applicable).
- **Total amount**, **payment mode**, **purchase date**, and **notes**.

### Purchase payments
Purchases can be settled in parts:
- Each `PurchasePayment` records `amountPaid`, mode, date, and notes.
- The purchase's `paidAmount` increments with every payment.
- Deleting a payment reverts `paidAmount`.
- Dues (`totalAmount − paidAmount`) roll up into the dashboard's Purchase Revenue card.

### Listing & filtering
`GET /purchases` supports filtering by `customerId`, sorted by most recent purchase date.

---

## 8. Transactions (`/transactions`)

A unified view that merges loans and purchases into one browseable ledger.

- Sortable list with status badges, amounts, dates, and customer names.
- Quick navigation into the underlying loan or purchase record.
- Reached both from the sidebar and from any "Recent Transactions" row on the dashboard.

---

## 9. Inventory (`/inventory`)

A physical-holdings view of what the shop is currently storing as collateral.

- Aggregates all **active** (non-closed) loans by metal.
- Shows total **grams of gold** and **grams of silver** held on premises.
- Useful for stock audits and insurance reconciliation.

---

## 10. Operations (`/operations`)

An operational overview page for day-to-day staff work.

- Highlights outstanding dues, overdue loans, and recent activity in one place.
- Complements the strategic Dashboard with an action-oriented workspace.

---

## 11. Design system

A distinct visual identity, not the default AI-app look.

- **Palette** — warm gold primary `hsl(38 70% 45%)`, dark sidebar `hsl(30 12% 12%)`, muted parchment backgrounds.
- **Typography** — `DM Serif Display` for headings, `DM Sans` for body.
- **Currency** — INR (`₹`) formatting everywhere via a shared helper.
- **Semantic tokens** — all colors, gradients, and shadows are defined as HSL tokens in `src/index.css` and consumed via Tailwind classes; no hardcoded hex in components.
- **Reusable UI** — `StatCard`, shadcn `Card`, `Badge`, `Button`, `Input`, plus the `AppLayout` + `AppSidebar` shell.
- **Animations** — custom keyframes (`fade-in-up`, `blob`, `shimmer`, `float`, `scale-in`) declared in `tailwind.config.ts`, and utility classes (`.reveal`, `.bg-grid`, `.btn-shimmer`, `.text-gradient-primary`) in `index.css`.

---

## 12. Backend API (`server/`)

An Express + TypeScript + MongoDB (Mongoose) service that mirrors every UI feature.

### Routes
- `POST /auth/signup`, `POST /auth/login` — JWT-based authentication.
- `GET/POST/PUT/DELETE /customers` — customer directory.
- `GET/POST/PUT/DELETE /gold-rates` plus `GET /gold-rates/today` — daily rates.
- `GET/POST/PUT/DELETE /loans` plus `GET/POST /loans/:id/payments` and `DELETE /loans/:loanId/payments/:paymentId`.
- `GET/POST/PUT/DELETE /purchases` plus `GET/POST /purchases/:id/payments` and `DELETE /purchases/:purchaseId/payments/:paymentId`.
- `GET /dashboard` — aggregated counts, totals, holdings, and today's rate for the dashboard in one call.

### Models
`User`, `Customer`, `GoldRate`, `Loan`, `LoanPayment`, `Purchase`, `PurchasePayment` — each with a `toJSON` transform that exposes `id` instead of `_id`.

### Infrastructure
- **Zod** schemas validate every request body.
- **`asyncHandler`** wraps route handlers to funnel errors into a central error middleware (`ApiError` + `error.ts`).
- **`auth` middleware** protects private routes with JWTs.
- **Seed script** (`server/src/scripts/seed.ts`) populates demo data for local development.

---

## 13. Cross-cutting UX

Small niceties that make the app feel finished.

- **Scroll reveal** (`use-reveal`) for elegant on-scroll entrances on the landing page.
- **Toast notifications** (`use-toast`) for success and error feedback across forms.
- **Mobile detection** (`use-mobile`) to adapt the sidebar and layout on small screens.
- **404 page** (`NotFound`) for unknown routes.
- **Keyboard-friendly forms** with proper labels, focus states, and shadcn field components.
- **Semantic HTML and consistent H1/H2 hierarchy** on every page.

---

## 14. Data model summary

At a glance, the entities the app revolves around:

- **Shop** — owns everything (single-tenant for the demo).
- **Customer** — a person the shop transacts with.
- **GoldRateDaily** — per-day rates for 24K/22K/18K gold and silver.
- **Loan** — cash advanced against a `Customer`'s gold or silver, valued from a `GoldRateDaily`.
- **LoanPayment** — a repayment entry against a `Loan`, split into principal and interest.
- **Purchase** — an outright buy of metal from a `Customer`, valued from a `GoldRateDaily`.
- **PurchasePayment** — a partial or full settlement of a `Purchase`.

Every feature above is a UI or API surface over these entities.
