export interface Customer {
  id: string;
  fullName: string;
  phone: string;
  aadhaarNumber: string;
  address: string;
  createdAt: string;
}

export interface GoldRate {
  id: string;
  rateDate: string;
  rate22kPerGram: number;
  rate24kPerGram: number;
  rate18kPerGram: number;
  silverRatePerGram: number;
}

export interface Purchase {
  id: string;
  customerId: string;
  goldRateId: string;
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

export interface Loan {
  id: string;
  customerId: string;
  goldRateId: string;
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
}

export interface LoanPayment {
  id: string;
  loanId: string;
  paymentDate: string;
  principalPaid: number;
  interestPaid: number;
  totalPaid: number;
  paymentMode: string;
  notes: string;
}

export interface PurchasePayment {
  id: string;
  purchaseId: string;
  paymentDate: string;
  amountPaid: number;
  paymentMode: string;
  notes: string;
}

// --- Dummy Data ---

export const customers: Customer[] = [
  { id: "C001", fullName: "Rajesh Kumar", phone: "9876543210", aadhaarNumber: "1234-5678-9012", address: "12, MG Road, Coimbatore", createdAt: "2024-01-15" },
  { id: "C002", fullName: "Lakshmi Devi", phone: "9876543211", aadhaarNumber: "2345-6789-0123", address: "45, Anna Nagar, Madurai", createdAt: "2024-02-20" },
  { id: "C003", fullName: "Suresh Babu", phone: "9876543212", aadhaarNumber: "3456-7890-1234", address: "78, Gandhi Street, Salem", createdAt: "2024-03-10" },
  { id: "C004", fullName: "Priya Sharma", phone: "9876543213", aadhaarNumber: "4567-8901-2345", address: "23, Nehru Nagar, Trichy", createdAt: "2024-04-05" },
  { id: "C005", fullName: "Mohan Das", phone: "9876543214", aadhaarNumber: "5678-9012-3456", address: "56, Lake View, Erode", createdAt: "2024-05-12" },
  { id: "C006", fullName: "Anitha Rajan", phone: "9876543215", aadhaarNumber: "6789-0123-4567", address: "89, Bazaar Road, Thanjavur", createdAt: "2024-06-18" },
  { id: "C007", fullName: "Venkatesh Iyer", phone: "9876543216", aadhaarNumber: "7890-1234-5678", address: "34, Temple Street, Kumbakonam", createdAt: "2024-07-22" },
  { id: "C008", fullName: "Meena Kumari", phone: "9876543217", aadhaarNumber: "8901-2345-6789", address: "67, Park Avenue, Tirunelveli", createdAt: "2024-08-30" },
];

export const goldRates: GoldRate[] = Array.from({ length: 90 }, (_, i) => {
  const d = new Date("2026-01-12");
  d.setDate(d.getDate() - (89 - i));
  const base22 = 5800 + Math.sin(i * 0.15) * 200 + i * 3;
  return {
    id: `GR${String(i + 1).padStart(3, "0")}`,
    rateDate: d.toISOString().split("T")[0],
    rate22kPerGram: Math.round(base22),
    rate24kPerGram: Math.round(base22 * 1.09),
    rate18kPerGram: Math.round(base22 * 0.82),
    silverRatePerGram: Math.round(base22 * 0.013),
  };
});

export const todayRate = goldRates[goldRates.length - 1];

export const loans: Loan[] = [
  // C001 - Rajesh Kumar (2 active loans, 1 closed)
  { id: "L001", customerId: "C001", goldRateId: "GR088", collateralMetal: "gold", collateralPurity: "22K", collateralWeightGrams: 25, collateralValue: 150000, loanAmount: 120000, interestRatePercent: 12, interestType: "monthly", tenureMonths: 12, startDate: "2025-10-15", dueDate: "2026-10-15", status: "active", notes: "Gold chain + bangles", totalPaid: 24000 },
  { id: "L007", customerId: "C001", goldRateId: "GR075", collateralMetal: "gold", collateralPurity: "24K", collateralWeightGrams: 8, collateralValue: 52000, loanAmount: 40000, interestRatePercent: 10, interestType: "monthly", tenureMonths: 6, startDate: "2026-01-10", dueDate: "2026-07-10", status: "active", notes: "Gold coin (8g)", totalPaid: 12000 },
  { id: "L008", customerId: "C001", goldRateId: "GR040", collateralMetal: "silver", collateralPurity: "925", collateralWeightGrams: 200, collateralValue: 16000, loanAmount: 12000, interestRatePercent: 14, interestType: "monthly", tenureMonths: 4, startDate: "2025-05-01", dueDate: "2025-09-01", status: "closed", notes: "Silver plate set", totalPaid: 12000 },
  // C002 - Lakshmi Devi
  { id: "L002", customerId: "C002", goldRateId: "GR085", collateralMetal: "gold", collateralPurity: "24K", collateralWeightGrams: 10, collateralValue: 68000, loanAmount: 50000, interestRatePercent: 10, interestType: "monthly", tenureMonths: 6, startDate: "2025-12-01", dueDate: "2026-06-01", status: "active", notes: "Gold bar", totalPaid: 10000 },
  // C003 - Suresh Babu
  { id: "L003", customerId: "C003", goldRateId: "GR080", collateralMetal: "silver", collateralPurity: "925", collateralWeightGrams: 500, collateralValue: 40000, loanAmount: 30000, interestRatePercent: 14, interestType: "monthly", tenureMonths: 6, startDate: "2025-08-10", dueDate: "2026-02-10", status: "overdue", notes: "Silver utensils", totalPaid: 5000 },
  { id: "L009", customerId: "C003", goldRateId: "GR082", collateralMetal: "gold", collateralPurity: "22K", collateralWeightGrams: 18, collateralValue: 106000, loanAmount: 80000, interestRatePercent: 11, interestType: "monthly", tenureMonths: 12, startDate: "2025-11-01", dueDate: "2026-11-01", status: "active", notes: "Gold necklace", totalPaid: 20000 },
  // C004 - Priya Sharma
  { id: "L006", customerId: "C004", goldRateId: "GR050", collateralMetal: "gold", collateralPurity: "22K", collateralWeightGrams: 8, collateralValue: 46000, loanAmount: 35000, interestRatePercent: 12, interestType: "monthly", tenureMonths: 6, startDate: "2025-04-01", dueDate: "2025-10-01", status: "closed", notes: "Earrings", totalPaid: 35000 },
  // C005 - Mohan Das
  { id: "L004", customerId: "C005", goldRateId: "GR070", collateralMetal: "gold", collateralPurity: "18K", collateralWeightGrams: 15, collateralValue: 72000, loanAmount: 55000, interestRatePercent: 11, interestType: "monthly", tenureMonths: 12, startDate: "2025-06-01", dueDate: "2026-06-01", status: "active", notes: "Mixed jewellery", totalPaid: 30000 },
  // C007 - Venkatesh Iyer
  { id: "L005", customerId: "C007", goldRateId: "GR060", collateralMetal: "gold", collateralPurity: "22K", collateralWeightGrams: 50, collateralValue: 290000, loanAmount: 230000, interestRatePercent: 10, interestType: "monthly", tenureMonths: 24, startDate: "2025-03-01", dueDate: "2027-03-01", status: "active", notes: "Heavy necklace set", totalPaid: 80000 },
  // C006 - Anitha Rajan
  { id: "L010", customerId: "C006", goldRateId: "GR078", collateralMetal: "gold", collateralPurity: "22K", collateralWeightGrams: 12, collateralValue: 70000, loanAmount: 52000, interestRatePercent: 12, interestType: "monthly", tenureMonths: 8, startDate: "2025-09-15", dueDate: "2026-05-15", status: "active", notes: "Bangles (4 pcs)", totalPaid: 18000 },
  // C008 - Meena Kumari
  { id: "L011", customerId: "C008", goldRateId: "GR085", collateralMetal: "gold", collateralPurity: "22K", collateralWeightGrams: 30, collateralValue: 176000, loanAmount: 140000, interestRatePercent: 10, interestType: "monthly", tenureMonths: 12, startDate: "2025-11-20", dueDate: "2026-11-20", status: "active", notes: "Heavy chain + pendant", totalPaid: 35000 },
];

export const purchases: Purchase[] = [
  // C001 - Rajesh Kumar (3 purchases)
  { id: "P001", customerId: "C001", goldRateId: "GR089", itemType: "Chain", metalType: "gold", purity: "22K", weightGrams: 12, ratePerGram: 5900, makingCharges: 3500, totalAmount: 74300, paymentMode: "cash", purchaseDate: "2026-04-05", notes: "", paidAmount: 74300 },
  { id: "P006", customerId: "C001", goldRateId: "GR070", itemType: "Earrings (pair)", metalType: "gold", purity: "22K", weightGrams: 6, ratePerGram: 5750, makingCharges: 2000, totalAmount: 36500, paymentMode: "UPI", purchaseDate: "2025-12-20", notes: "Gift for wife", paidAmount: 36500 },
  { id: "P007", customerId: "C001", goldRateId: "GR085", itemType: "Ring", metalType: "gold", purity: "18K", weightGrams: 4, ratePerGram: 4820, makingCharges: 1200, totalAmount: 20480, paymentMode: "part", purchaseDate: "2026-03-18", notes: "", paidAmount: 15000 },
  // C002 - Lakshmi Devi
  { id: "P002", customerId: "C002", goldRateId: "GR088", itemType: "Bangles (pair)", metalType: "gold", purity: "22K", weightGrams: 20, ratePerGram: 5880, makingCharges: 5000, totalAmount: 122600, paymentMode: "UPI", purchaseDate: "2026-04-02", notes: "Wedding order", paidAmount: 80000 },
  { id: "P008", customerId: "C002", goldRateId: "GR075", itemType: "Nose Pin", metalType: "gold", purity: "22K", weightGrams: 1.5, ratePerGram: 5850, makingCharges: 800, totalAmount: 9575, paymentMode: "cash", purchaseDate: "2026-01-10", notes: "", paidAmount: 9575 },
  // C003 - Suresh Babu
  { id: "P009", customerId: "C003", goldRateId: "GR082", itemType: "Bracelet", metalType: "gold", purity: "22K", weightGrams: 10, ratePerGram: 5860, makingCharges: 2500, totalAmount: 61100, paymentMode: "part", purchaseDate: "2026-02-14", notes: "Valentine gift", paidAmount: 40000 },
  // C004 - Priya Sharma
  { id: "P003", customerId: "C004", goldRateId: "GR085", itemType: "Ring", metalType: "gold", purity: "18K", weightGrams: 5, ratePerGram: 4820, makingCharges: 1500, totalAmount: 25600, paymentMode: "cash", purchaseDate: "2026-03-25", notes: "", paidAmount: 25600 },
  { id: "P010", customerId: "C004", goldRateId: "GR080", itemType: "Pendant", metalType: "gold", purity: "22K", weightGrams: 3, ratePerGram: 5830, makingCharges: 1000, totalAmount: 18490, paymentMode: "cash", purchaseDate: "2026-02-28", notes: "", paidAmount: 18490 },
  // C005 - Mohan Das
  { id: "P011", customerId: "C005", goldRateId: "GR088", itemType: "Silver Bowl Set", metalType: "silver", purity: "925", weightGrams: 300, ratePerGram: 78, makingCharges: 2000, totalAmount: 25400, paymentMode: "cash", purchaseDate: "2026-03-30", notes: "Pooja items", paidAmount: 25400 },
  // C006 - Anitha Rajan
  { id: "P004", customerId: "C006", goldRateId: "GR080", itemType: "Anklet", metalType: "silver", purity: "925", weightGrams: 100, ratePerGram: 78, makingCharges: 800, totalAmount: 8600, paymentMode: "cash", purchaseDate: "2026-03-15", notes: "", paidAmount: 8600 },
  // C007 - Venkatesh Iyer
  { id: "P012", customerId: "C007", goldRateId: "GR086", itemType: "Chain", metalType: "gold", purity: "24K", weightGrams: 15, ratePerGram: 6400, makingCharges: 4000, totalAmount: 100000, paymentMode: "part", purchaseDate: "2026-04-01", notes: "Heavy chain", paidAmount: 60000 },
  // C008 - Meena Kumari
  { id: "P005", customerId: "C008", goldRateId: "GR087", itemType: "Necklace", metalType: "gold", purity: "24K", weightGrams: 30, ratePerGram: 6410, makingCharges: 8000, totalAmount: 200300, paymentMode: "part", purchaseDate: "2026-04-08", notes: "Custom design", paidAmount: 100000 },
];

export const loanPayments: LoanPayment[] = [
  // L001 payments
  { id: "LP001", loanId: "L001", paymentDate: "2025-11-15", principalPaid: 8000, interestPaid: 1200, totalPaid: 9200, paymentMode: "cash", notes: "" },
  { id: "LP002", loanId: "L001", paymentDate: "2025-12-15", principalPaid: 8000, interestPaid: 1100, totalPaid: 9100, paymentMode: "cash", notes: "" },
  { id: "LP003", loanId: "L001", paymentDate: "2026-01-15", principalPaid: 5000, interestPaid: 700, totalPaid: 5700, paymentMode: "UPI", notes: "" },
  // L007 payments (Rajesh's 2nd loan)
  { id: "LP011", loanId: "L007", paymentDate: "2026-02-10", principalPaid: 5000, interestPaid: 400, totalPaid: 5400, paymentMode: "cash", notes: "" },
  { id: "LP012", loanId: "L007", paymentDate: "2026-03-10", principalPaid: 5000, interestPaid: 350, totalPaid: 5350, paymentMode: "UPI", notes: "" },
  { id: "LP018", loanId: "L007", paymentDate: "2026-04-05", principalPaid: 1000, interestPaid: 250, totalPaid: 1250, paymentMode: "cash", notes: "Partial this month" },
  // L008 payments (Rajesh's closed silver loan)
  { id: "LP013", loanId: "L008", paymentDate: "2025-06-01", principalPaid: 3000, interestPaid: 1400, totalPaid: 4400, paymentMode: "cash", notes: "" },
  { id: "LP014", loanId: "L008", paymentDate: "2025-07-01", principalPaid: 3000, interestPaid: 1050, totalPaid: 4050, paymentMode: "cash", notes: "" },
  { id: "LP015", loanId: "L008", paymentDate: "2025-08-01", principalPaid: 3000, interestPaid: 700, totalPaid: 3700, paymentMode: "UPI", notes: "Final payment incoming" },
  { id: "LP016", loanId: "L008", paymentDate: "2025-08-25", principalPaid: 3000, interestPaid: 0, totalPaid: 3000, paymentMode: "cash", notes: "Closed early" },
  // L002 payments
  { id: "LP004", loanId: "L002", paymentDate: "2026-01-01", principalPaid: 8000, interestPaid: 2000, totalPaid: 10000, paymentMode: "cash", notes: "" },
  // L003 payments
  { id: "LP005", loanId: "L003", paymentDate: "2025-09-10", principalPaid: 3000, interestPaid: 2000, totalPaid: 5000, paymentMode: "cash", notes: "" },
  // L009 payments
  { id: "LP017", loanId: "L009", paymentDate: "2025-12-01", principalPaid: 10000, interestPaid: 3000, totalPaid: 13000, paymentMode: "UPI", notes: "" },
  { id: "LP019", loanId: "L009", paymentDate: "2026-02-01", principalPaid: 5000, interestPaid: 2000, totalPaid: 7000, paymentMode: "cash", notes: "" },
  // L004 payments
  { id: "LP006", loanId: "L004", paymentDate: "2025-07-01", principalPaid: 10000, interestPaid: 5000, totalPaid: 15000, paymentMode: "UPI", notes: "" },
  { id: "LP007", loanId: "L004", paymentDate: "2025-09-01", principalPaid: 10000, interestPaid: 5000, totalPaid: 15000, paymentMode: "cash", notes: "" },
  // L005 payments
  { id: "LP008", loanId: "L005", paymentDate: "2025-05-01", principalPaid: 20000, interestPaid: 5000, totalPaid: 25000, paymentMode: "cash", notes: "" },
  { id: "LP009", loanId: "L005", paymentDate: "2025-07-01", principalPaid: 20000, interestPaid: 5000, totalPaid: 25000, paymentMode: "UPI", notes: "" },
  { id: "LP010", loanId: "L005", paymentDate: "2025-10-01", principalPaid: 25000, interestPaid: 5000, totalPaid: 30000, paymentMode: "cash", notes: "" },
  // L010 payments
  { id: "LP020", loanId: "L010", paymentDate: "2025-10-15", principalPaid: 6000, interestPaid: 2000, totalPaid: 8000, paymentMode: "cash", notes: "" },
  { id: "LP021", loanId: "L010", paymentDate: "2025-12-15", principalPaid: 8000, interestPaid: 2000, totalPaid: 10000, paymentMode: "UPI", notes: "" },
  // L011 payments
  { id: "LP022", loanId: "L011", paymentDate: "2025-12-20", principalPaid: 10000, interestPaid: 2000, totalPaid: 12000, paymentMode: "cash", notes: "" },
  { id: "LP023", loanId: "L011", paymentDate: "2026-01-20", principalPaid: 10000, interestPaid: 1500, totalPaid: 11500, paymentMode: "UPI", notes: "" },
  { id: "LP024", loanId: "L011", paymentDate: "2026-03-20", principalPaid: 10000, interestPaid: 1500, totalPaid: 11500, paymentMode: "cash", notes: "" },
];

export const purchasePayments: PurchasePayment[] = [
  { id: "PP001", purchaseId: "P002", paymentDate: "2026-04-02", amountPaid: 50000, paymentMode: "UPI", notes: "Advance" },
  { id: "PP002", purchaseId: "P002", paymentDate: "2026-04-08", amountPaid: 30000, paymentMode: "cash", notes: "Partial" },
  { id: "PP003", purchaseId: "P005", paymentDate: "2026-04-08", amountPaid: 100000, paymentMode: "cash", notes: "Advance" },
  { id: "PP004", purchaseId: "P007", paymentDate: "2026-03-18", amountPaid: 15000, paymentMode: "cash", notes: "Advance payment" },
  { id: "PP005", purchaseId: "P009", paymentDate: "2026-02-14", amountPaid: 25000, paymentMode: "UPI", notes: "First installment" },
  { id: "PP006", purchaseId: "P009", paymentDate: "2026-03-14", amountPaid: 15000, paymentMode: "cash", notes: "Second installment" },
  { id: "PP007", purchaseId: "P012", paymentDate: "2026-04-01", amountPaid: 60000, paymentMode: "cash", notes: "Advance" },
];

// Helper functions
export function getCustomer(id: string) {
  return customers.find(c => c.id === id);
}

export function getCustomerLoans(customerId: string) {
  return loans.filter(l => l.customerId === customerId);
}

export function getCustomerPurchases(customerId: string) {
  return purchases.filter(p => p.customerId === customerId);
}

export function getLoanPayments(loanId: string) {
  return loanPayments.filter(p => p.loanId === loanId);
}

export function getPurchasePayments(purchaseId: string) {
  return purchasePayments.filter(p => p.purchaseId === purchaseId);
}

export function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(amount);
}

export function totalLoansDisbursed() {
  return loans.reduce((s, l) => s + l.loanAmount, 0);
}

export function totalLoansDue() {
  return loans.filter(l => l.status !== "closed").reduce((s, l) => s + (l.loanAmount - l.totalPaid), 0);
}

export function totalPurchaseRevenue() {
  return purchases.reduce((s, p) => s + p.totalAmount, 0);
}

export function totalPurchaseDue() {
  return purchases.reduce((s, p) => s + (p.totalAmount - p.paidAmount), 0);
}

export function goldHoldings() {
  return loans.filter(l => l.status !== "closed" && l.collateralMetal === "gold").reduce((s, l) => s + l.collateralWeightGrams, 0);
}

export function silverHoldings() {
  return loans.filter(l => l.status !== "closed" && l.collateralMetal === "silver").reduce((s, l) => s + l.collateralWeightGrams, 0);
}
