// Typed client for the FastAPI backend.
// Base URL is REACT_APP_BACKEND_URL + /api (Kubernetes ingress routes /api/* → backend).
// Falls back to VITE_API_BASE_URL for backwards compatibility with local dev.
// Auth: JWT bearer token stored in localStorage under "dm_token".

const TOKEN_KEY = "dm_token";

function resolveBaseUrl(): string {
  const env = import.meta.env as Record<string, string | undefined>;
  const raw =
    env.VITE_API_BASE_URL ||
    env.VITE_BACKEND_URL ||
    "http://localhost:8001";
  const trimmed = raw.replace(/\/$/, "");
  // If the URL doesn't already end with /api, append it.
  return /\/api$/i.test(trimmed) ? trimmed : `${trimmed}/api`;
}

export const API_BASE_URL = resolveBaseUrl();

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string | null) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

export class ApiError extends Error {
  status: number;
  data: unknown;
  constructor(status: number, message: string, data?: unknown) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

type RequestOpts = {
  method?: string;
  body?: unknown;
  form?: URLSearchParams;
  query?: Record<string, string | number | undefined>;
  auth?: boolean; // default true
};

async function request<T>(path: string, opts: RequestOpts = {}): Promise<T> {
  const { method = "GET", body, form, query, auth = true } = opts;

  let url = `${API_BASE_URL}${path}`;
  if (query) {
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(query)) {
      if (v !== undefined && v !== null && v !== "") qs.set(k, String(v));
    }
    const s = qs.toString();
    if (s) url += `?${s}`;
  }

  const headers: Record<string, string> = {
    // Skip ngrok's HTML browser-warning page for free-tier tunnels
    "ngrok-skip-browser-warning": "true",
  };
  let bodyInit: BodyInit | undefined;

  if (form) {
    headers["Content-Type"] = "application/x-www-form-urlencoded";
    bodyInit = form.toString();
  } else if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    bodyInit = JSON.stringify(body);
  }

  if (auth) {
    const token = getToken();
    if (token) headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(url, { method, headers, body: bodyInit });

  let data: unknown = null;
  const text = await res.text();
  if (text) {
    try { data = JSON.parse(text); } catch { data = text; }
  }

  if (!res.ok) {
    const msg =
      (data && typeof data === "object" && "detail" in (data as any) && String((data as any).detail)) ||
      (typeof data === "string" && data) ||
      `Request failed (${res.status})`;
    throw new ApiError(res.status, msg, data);
  }

  return data as T;
}

// ---------- Types (mirror FastAPI models) ----------

export type Metal = "gold" | "silver";
export type Purity = "24k" | "22k" | "18k" | "925";
export type LoanStatus = "active" | "closed" | "overdue";
export type PaymentMode = "cash" | "upi" | "bank_transfer" | "card";

export interface UserOut {
  id: string;
  shop_name: string;
  owner_name: string;
  email: string;
  phone: string;
  created_at: string;
}

export interface Token {
  access_token: string;
  token_type: string;
  user: UserOut;
}

export interface CustomerOut {
  id: string;
  full_name: string;
  phone: string;
  aadhar_number?: string | null;
  address?: string | null;
  id_proof_type?: string | null;
  id_proof_number?: string | null;
  photo_url?: string | null;
  id_photo_url?: string | null;
  created_at: string;
}

export interface GoldRateOut {
  id: string;
  rate_date: string;
  gold_24k: number;
  gold_22k: number;
  gold_18k: number;
  silver: number;
  created_at: string;
}

// ---------- Adapters: snake_case -> UI camelCase ----------

export interface UiCustomer {
  id: string;
  fullName: string;
  phone: string;
  aadhaarNumber: string;
  address: string;
  idProofType: string;
  idProofNumber: string;
  photoUrl: string;
  idPhotoUrl: string;
  createdAt: string;
}

export interface UiGoldRate {
  id: string;
  rateDate: string;
  rate22kPerGram: number;
  rate24kPerGram: number;
  rate18kPerGram: number;
  silverRatePerGram: number;
}

export function toUiCustomer(c: CustomerOut): UiCustomer {
  return {
    id: c.id,
    fullName: c.full_name,
    phone: c.phone,
    aadhaarNumber: c.aadhar_number || "",
    address: c.address || "",
    idProofType: c.id_proof_type || "",
    idProofNumber: c.id_proof_number || "",
    photoUrl: c.photo_url || "",
    idPhotoUrl: c.id_photo_url || "",
    createdAt: c.created_at,
  };
}

/**
 * Format an ISO date/datetime string as `dd-mm-yyyy` (Indian style).
 * Returns "—" if the input is falsy or unparseable.
 */
export function formatDate(input?: string | Date | null): string {
  if (!input) return "—";
  const d = input instanceof Date ? input : new Date(input);
  if (isNaN(d.getTime())) {
    // Try YYYY-MM-DD fallback if new Date failed
    const s = String(input).slice(0, 10);
    const m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (m) return `${m[3]}-${m[2]}-${m[1]}`;
    return "—";
  }
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
}

export function toUiGoldRate(r: GoldRateOut): UiGoldRate {
  return {
    id: r.id,
    rateDate: r.rate_date,
    rate22kPerGram: r.gold_22k,
    rate24kPerGram: r.gold_24k,
    rate18kPerGram: r.gold_18k,
    silverRatePerGram: r.silver,
  };
}

// Loans
export interface UiLoan {
  id: string;
  customerId: string;
  customerName?: string;
  collateralMetal: "gold" | "silver";
  collateralPurity: string;
  collateralWeightGrams: number;
  collateralValue: number;
  loanAmount: number;
  interestRatePercent: number;
  interestType: string;
  tenureMonths: number;
  startDate: string;
  dueDate: string;
  status: "active" | "closed" | "overdue";
  notes: string;
  totalPaid: number;
  ratePerGram?: number;
}

export function toUiLoan(l: any): UiLoan {
  return {
    id: l.id || l._id,
    customerId: l.customer_id,
    customerName: l.customer_name || l.customer?.full_name,
    collateralMetal: l.metal,
    collateralPurity: l.purity,
    collateralWeightGrams: l.weight_grams,
    collateralValue:
      l.collateral_value ??
      (Number(l.rate_per_gram || 0) * Number(l.weight_grams || 0)),
    loanAmount: l.loan_amount,
    interestRatePercent: l.interest_rate,
    interestType: l.interest_type || "flat",
    tenureMonths: l.tenure_months,
    startDate: typeof l.start_date === "string" ? l.start_date.slice(0, 10) : l.start_date,
    dueDate: typeof l.due_date === "string" ? l.due_date.slice(0, 10) : l.due_date,
    status: l.status || "active",
    notes: l.notes || "",
    totalPaid: l.total_paid ?? 0,
    ratePerGram: l.rate_per_gram,
  };
}

// Purchases
export interface UiPurchase {
  id: string;
  customerId: string;
  customerName?: string;
  itemType: string;
  metalType: "gold" | "silver";
  purity: string;
  weightGrams: number;
  ratePerGram: number;
  makingCharges: number;
  totalAmount: number;
  paymentMode: string;
  purchaseDate: string;
  notes: string;
  paidAmount: number;
}

export function toUiPurchase(p: any): UiPurchase {
  const total =
    p.total_amount ??
    Number(p.rate_per_gram || 0) * Number(p.weight_grams || 0) +
      Number(p.making_charges || 0);
  return {
    id: p.id || p._id,
    customerId: p.customer_id,
    customerName: p.customer_name || p.customer?.full_name,
    itemType: p.item_type,
    metalType: p.metal,
    purity: p.purity,
    weightGrams: p.weight_grams,
    ratePerGram: p.rate_per_gram,
    makingCharges: p.making_charges ?? 0,
    totalAmount: total,
    paymentMode: p.payment_mode || "cash",
    purchaseDate: typeof p.purchase_date === "string" ? p.purchase_date.slice(0, 10) : p.purchase_date,
    notes: p.notes || "",
    paidAmount: p.paid_amount ?? 0,
  };
}

// Loan payments
export interface UiLoanPayment {
  id: string;
  loanId: string;
  paymentDate: string;
  principalPaid: number;
  interestPaid: number;
  totalPaid: number;
  paymentMode: string;
  notes: string;
}

export function toUiLoanPayment(p: any): UiLoanPayment {
  return {
    id: p.id,
    loanId: p.loan_id,
    paymentDate: p.payment_date,
    principalPaid: p.principal_component ?? p.principal_paid ?? 0,
    interestPaid: p.interest_component ?? p.interest_paid ?? 0,
    totalPaid: p.amount ?? p.total_paid ?? 0,
    paymentMode: p.payment_mode || "cash",
    notes: p.notes || "",
  };
}

// Purchase payments
export interface UiPurchasePayment {
  id: string;
  purchaseId: string;
  paymentDate: string;
  amountPaid: number;
  paymentMode: string;
  notes: string;
}

export function toUiPurchasePayment(p: any): UiPurchasePayment {
  return {
    id: p.id,
    purchaseId: p.purchase_id,
    paymentDate: p.payment_date,
    amountPaid: p.amount ?? p.amount_paid ?? 0,
    paymentMode: p.payment_mode || "cash",
    notes: p.notes || "",
  };
}

export function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount || 0);
}

// ---------- Endpoint methods ----------

export const api = {
  // Auth
  async signup(payload: {
    shop_name: string;
    owner_name: string;
    email: string;
    phone: string;
    password: string;
  }): Promise<Token> {
    return request<Token>("/auth/signup", { method: "POST", body: payload, auth: false });
  },

  async login(email: string, password: string): Promise<Token> {
    const form = new URLSearchParams();
    form.set("username", email);
    form.set("password", password);
    return request<Token>("/auth/login", { method: "POST", form, auth: false });
  },

  async me(): Promise<UserOut> {
    return request<UserOut>("/auth/me");
  },

  // Customers
  async listCustomers(): Promise<CustomerOut[]> {
    return request<CustomerOut[]>("/customers");
  },
  async getCustomer(id: string): Promise<CustomerOut> {
    return request<CustomerOut>(`/customers/${id}`);
  },
  async createCustomer(payload: {
    full_name: string;
    phone: string;
    aadhar_number?: string;
    address?: string;
    id_proof_type?: string;
    id_proof_number?: string;
  }): Promise<CustomerOut> {
    return request<CustomerOut>("/customers", { method: "POST", body: payload });
  },
  async updateCustomer(id: string, payload: Partial<CustomerOut>): Promise<CustomerOut> {
    return request<CustomerOut>(`/customers/${id}`, { method: "PUT", body: payload });
  },
  async deleteCustomer(id: string): Promise<void> {
    await request(`/customers/${id}`, { method: "DELETE" });
  },
  async customerTransactions(id: string): Promise<any> {
    return request(`/customers/${id}/transactions`);
  },

  // Gold rates
  async listRates(): Promise<GoldRateOut[]> {
    return request<GoldRateOut[]>("/gold-rates");
  },
  async latestRate(): Promise<GoldRateOut> {
    return request<GoldRateOut>("/gold-rates/latest");
  },
  async rateTrend(days = 30): Promise<any> {
    return request(`/gold-rates/trend`, { query: { days } });
  },
  async addRate(payload: {
    rate_date: string;
    gold_24k: number;
    gold_22k: number;
    gold_18k: number;
    silver: number;
  }): Promise<GoldRateOut> {
    return request<GoldRateOut>("/gold-rates", { method: "POST", body: payload });
  },
  async updateRate(id: string, payload: Partial<GoldRateOut>): Promise<GoldRateOut> {
    return request<GoldRateOut>(`/gold-rates/${id}`, { method: "PUT", body: payload });
  },
  async deleteRate(id: string): Promise<void> {
    await request(`/gold-rates/${id}`, { method: "DELETE" });
  },

  // Loans
  async listLoans(params?: { customer_id?: string; status?: string }): Promise<any[]> {
    return request<any[]>("/loans", { query: params });
  },
  async getLoan(id: string): Promise<any> {
    return request(`/loans/${id}`);
  },
  async createLoan(payload: Record<string, unknown>): Promise<any> {
    return request("/loans", { method: "POST", body: payload });
  },
  async updateLoan(id: string, payload: Record<string, unknown>): Promise<any> {
    return request(`/loans/${id}`, { method: "PUT", body: payload });
  },
  async deleteLoan(id: string): Promise<void> {
    await request(`/loans/${id}`, { method: "DELETE" });
  },
  async listLoanPayments(id: string): Promise<any[]> {
    return request<any[]>(`/loans/${id}/payments`);
  },
  async addLoanPayment(id: string, payload: Record<string, unknown>): Promise<any> {
    return request(`/loans/${id}/payments`, { method: "POST", body: payload });
  },
  async deleteLoanPayment(loanId: string, paymentId: string): Promise<void> {
    await request(`/loans/${loanId}/payments/${paymentId}`, { method: "DELETE" });
  },

  // Purchases
  async listPurchases(params?: { customer_id?: string }): Promise<any[]> {
    return request<any[]>("/purchases", { query: params });
  },
  async getPurchase(id: string): Promise<any> {
    return request(`/purchases/${id}`);
  },
  async createPurchase(payload: Record<string, unknown>): Promise<any> {
    return request("/purchases", { method: "POST", body: payload });
  },
  async updatePurchase(id: string, payload: Record<string, unknown>): Promise<any> {
    return request(`/purchases/${id}`, { method: "PUT", body: payload });
  },
  async deletePurchase(id: string): Promise<void> {
    await request(`/purchases/${id}`, { method: "DELETE" });
  },
  async listPurchasePayments(id: string): Promise<any[]> {
    return request<any[]>(`/purchases/${id}/payments`);
  },
  async addPurchasePayment(id: string, payload: Record<string, unknown>): Promise<any> {
    return request(`/purchases/${id}/payments`, { method: "POST", body: payload });
  },
  async deletePurchasePayment(purchaseId: string, paymentId: string): Promise<void> {
    await request(`/purchases/${purchaseId}/payments/${paymentId}`, { method: "DELETE" });
  },

  // Transactions / Dashboard / Inventory / Operations
  async listTransactions(params?: Record<string, string | number | undefined>): Promise<any> {
    return request("/transactions", { query: params });
  },
  async getTransaction(type: "loan" | "purchase", id: string): Promise<any> {
    return request(`/transactions/${type}/${id}`);
  },
  async getDashboard(): Promise<any> {
    return request("/dashboard");
  },
  async getInventory(params?: Record<string, string | undefined>): Promise<any> {
    return request("/inventory", { query: params });
  },
  async getOperations(): Promise<any> {
    return request("/operations");
  },
};
