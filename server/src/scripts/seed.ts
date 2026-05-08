/**
 * Seeds the MongoDB Atlas database with the same demo data the frontend uses
 * (mirrors src/data/dummy.ts). Re-runnable: it clears collections first.
 *
 * Usage: npm run seed
 */
import bcrypt from "bcryptjs";
import { Types } from "mongoose";
import { env } from "../config/env";
import { connectDB, disconnectDB } from "../config/db";
import { User } from "../models/User";
import { Customer } from "../models/Customer";
import { GoldRate } from "../models/GoldRate";
import { Loan } from "../models/Loan";
import { LoanPayment } from "../models/LoanPayment";
import { Purchase } from "../models/Purchase";
import { PurchasePayment } from "../models/PurchasePayment";

const customers = [
  { code: "C001", fullName: "Rajesh Kumar", phone: "9876543210", aadhaarNumber: "1234-5678-9012", address: "12, MG Road, Coimbatore" },
  { code: "C002", fullName: "Lakshmi Devi", phone: "9876543211", aadhaarNumber: "2345-6789-0123", address: "45, Anna Nagar, Madurai" },
  { code: "C003", fullName: "Suresh Babu", phone: "9876543212", aadhaarNumber: "3456-7890-1234", address: "78, Gandhi Street, Salem" },
  { code: "C004", fullName: "Priya Sharma", phone: "9876543213", aadhaarNumber: "4567-8901-2345", address: "23, Nehru Nagar, Trichy" },
  { code: "C005", fullName: "Mohan Das", phone: "9876543214", aadhaarNumber: "5678-9012-3456", address: "56, Lake View, Erode" },
  { code: "C006", fullName: "Anitha Rajan", phone: "9876543215", aadhaarNumber: "6789-0123-4567", address: "89, Bazaar Road, Thanjavur" },
  { code: "C007", fullName: "Venkatesh Iyer", phone: "9876543216", aadhaarNumber: "7890-1234-5678", address: "34, Temple Street, Kumbakonam" },
  { code: "C008", fullName: "Meena Kumari", phone: "9876543217", aadhaarNumber: "8901-2345-6789", address: "67, Park Avenue, Tirunelveli" },
];

function buildGoldRates(refDate = "2026-01-12") {
  const rates: {
    rateDate: string;
    rate22kPerGram: number;
    rate24kPerGram: number;
    rate18kPerGram: number;
    silverRatePerGram: number;
  }[] = [];
  for (let i = 0; i < 90; i++) {
    const d = new Date(refDate);
    d.setDate(d.getDate() - (89 - i));
    const base22 = 5800 + Math.sin(i * 0.15) * 200 + i * 3;
    rates.push({
      rateDate: d.toISOString().split("T")[0],
      rate22kPerGram: Math.round(base22),
      rate24kPerGram: Math.round(base22 * 1.09),
      rate18kPerGram: Math.round(base22 * 0.82),
      silverRatePerGram: Math.round(base22 * 0.013),
    });
  }
  return rates;
}

async function run() {
  await connectDB(env.mongoUri, env.mongoDb);
  // eslint-disable-next-line no-console
  console.log(`[seed] connected to ${env.mongoDb}`);

  await Promise.all([
    Customer.deleteMany({}),
    GoldRate.deleteMany({}),
    Loan.deleteMany({}),
    LoanPayment.deleteMany({}),
    Purchase.deleteMany({}),
    PurchasePayment.deleteMany({}),
  ]);

  // Demo user
  const demoEmail = "demo@goldshine.local";
  await User.deleteOne({ email: demoEmail });
  await User.create({
    name: "Demo Owner",
    email: demoEmail,
    passwordHash: await bcrypt.hash("demo1234", 10),
    shop: "Shri Lakshmi Gold & Pawn — Coimbatore",
  });

  // Customers
  const insertedCustomers = await Customer.insertMany(customers);
  const customerIdByCode = new Map<string, Types.ObjectId>(
    insertedCustomers.map((c) => [c.code as string, c._id])
  );

  // Gold rates
  const rateDocs = await GoldRate.insertMany(buildGoldRates());
  const rateByIndex = (i: number) => rateDocs[i - 1]?._id; // GR001 -> index 1

  // Loans (mirrors dummy.ts)
  const loanRows = [
    { code: "L001", cust: "C001", grIdx: 88, collateralMetal: "gold", collateralPurity: "22K", collateralWeightGrams: 25, collateralValue: 150000, loanAmount: 120000, interestRatePercent: 12, tenureMonths: 12, startDate: "2025-10-15", dueDate: "2026-10-15", status: "active", notes: "Gold chain + bangles", totalPaid: 24000 },
    { code: "L007", cust: "C001", grIdx: 75, collateralMetal: "gold", collateralPurity: "24K", collateralWeightGrams: 8, collateralValue: 52000, loanAmount: 40000, interestRatePercent: 10, tenureMonths: 6, startDate: "2026-01-10", dueDate: "2026-07-10", status: "active", notes: "Gold coin (8g)", totalPaid: 12000 },
    { code: "L008", cust: "C001", grIdx: 40, collateralMetal: "silver", collateralPurity: "925", collateralWeightGrams: 200, collateralValue: 16000, loanAmount: 12000, interestRatePercent: 14, tenureMonths: 4, startDate: "2025-05-01", dueDate: "2025-09-01", status: "closed", notes: "Silver plate set", totalPaid: 12000 },
    { code: "L002", cust: "C002", grIdx: 85, collateralMetal: "gold", collateralPurity: "24K", collateralWeightGrams: 10, collateralValue: 68000, loanAmount: 50000, interestRatePercent: 10, tenureMonths: 6, startDate: "2025-12-01", dueDate: "2026-06-01", status: "active", notes: "Gold bar", totalPaid: 10000 },
    { code: "L003", cust: "C003", grIdx: 80, collateralMetal: "silver", collateralPurity: "925", collateralWeightGrams: 500, collateralValue: 40000, loanAmount: 30000, interestRatePercent: 14, tenureMonths: 6, startDate: "2025-08-10", dueDate: "2026-02-10", status: "overdue", notes: "Silver utensils", totalPaid: 5000 },
    { code: "L009", cust: "C003", grIdx: 82, collateralMetal: "gold", collateralPurity: "22K", collateralWeightGrams: 18, collateralValue: 106000, loanAmount: 80000, interestRatePercent: 11, tenureMonths: 12, startDate: "2025-11-01", dueDate: "2026-11-01", status: "active", notes: "Gold necklace", totalPaid: 20000 },
    { code: "L006", cust: "C004", grIdx: 50, collateralMetal: "gold", collateralPurity: "22K", collateralWeightGrams: 8, collateralValue: 46000, loanAmount: 35000, interestRatePercent: 12, tenureMonths: 6, startDate: "2025-04-01", dueDate: "2025-10-01", status: "closed", notes: "Earrings", totalPaid: 35000 },
    { code: "L004", cust: "C005", grIdx: 70, collateralMetal: "gold", collateralPurity: "18K", collateralWeightGrams: 15, collateralValue: 72000, loanAmount: 55000, interestRatePercent: 11, tenureMonths: 12, startDate: "2025-06-01", dueDate: "2026-06-01", status: "active", notes: "Mixed jewellery", totalPaid: 30000 },
    { code: "L005", cust: "C007", grIdx: 60, collateralMetal: "gold", collateralPurity: "22K", collateralWeightGrams: 50, collateralValue: 290000, loanAmount: 230000, interestRatePercent: 10, tenureMonths: 24, startDate: "2025-03-01", dueDate: "2027-03-01", status: "active", notes: "Heavy necklace set", totalPaid: 80000 },
    { code: "L010", cust: "C006", grIdx: 78, collateralMetal: "gold", collateralPurity: "22K", collateralWeightGrams: 12, collateralValue: 70000, loanAmount: 52000, interestRatePercent: 12, tenureMonths: 8, startDate: "2025-09-15", dueDate: "2026-05-15", status: "active", notes: "Bangles (4 pcs)", totalPaid: 18000 },
    { code: "L011", cust: "C008", grIdx: 85, collateralMetal: "gold", collateralPurity: "22K", collateralWeightGrams: 30, collateralValue: 176000, loanAmount: 140000, interestRatePercent: 10, tenureMonths: 12, startDate: "2025-11-20", dueDate: "2026-11-20", status: "active", notes: "Heavy chain + pendant", totalPaid: 35000 },
  ];

  const loanDocs = await Loan.insertMany(
    loanRows.map((l) => ({
      customerId: customerIdByCode.get(l.cust)!,
      goldRateId: rateByIndex(l.grIdx),
      collateralMetal: l.collateralMetal,
      collateralPurity: l.collateralPurity,
      collateralWeightGrams: l.collateralWeightGrams,
      collateralValue: l.collateralValue,
      loanAmount: l.loanAmount,
      interestRatePercent: l.interestRatePercent,
      interestType: "monthly",
      tenureMonths: l.tenureMonths,
      startDate: l.startDate,
      dueDate: l.dueDate,
      status: l.status,
      notes: l.notes,
      totalPaid: l.totalPaid,
    }))
  );
  const loanIdByCode = new Map<string, Types.ObjectId>(
    loanRows.map((l, i) => [l.code, loanDocs[i]._id])
  );

  // Loan payments
  const lp = [
    { loan: "L001", paymentDate: "2025-11-15", principalPaid: 8000, interestPaid: 1200, totalPaid: 9200, paymentMode: "cash" },
    { loan: "L001", paymentDate: "2025-12-15", principalPaid: 8000, interestPaid: 1100, totalPaid: 9100, paymentMode: "cash" },
    { loan: "L001", paymentDate: "2026-01-15", principalPaid: 5000, interestPaid: 700, totalPaid: 5700, paymentMode: "UPI" },
    { loan: "L007", paymentDate: "2026-02-10", principalPaid: 5000, interestPaid: 400, totalPaid: 5400, paymentMode: "cash" },
    { loan: "L007", paymentDate: "2026-03-10", principalPaid: 5000, interestPaid: 350, totalPaid: 5350, paymentMode: "UPI" },
    { loan: "L007", paymentDate: "2026-04-05", principalPaid: 1000, interestPaid: 250, totalPaid: 1250, paymentMode: "cash", notes: "Partial this month" },
    { loan: "L008", paymentDate: "2025-06-01", principalPaid: 3000, interestPaid: 1400, totalPaid: 4400, paymentMode: "cash" },
    { loan: "L008", paymentDate: "2025-07-01", principalPaid: 3000, interestPaid: 1050, totalPaid: 4050, paymentMode: "cash" },
    { loan: "L008", paymentDate: "2025-08-01", principalPaid: 3000, interestPaid: 700, totalPaid: 3700, paymentMode: "UPI", notes: "Final payment incoming" },
    { loan: "L008", paymentDate: "2025-08-25", principalPaid: 3000, interestPaid: 0, totalPaid: 3000, paymentMode: "cash", notes: "Closed early" },
    { loan: "L002", paymentDate: "2026-01-01", principalPaid: 8000, interestPaid: 2000, totalPaid: 10000, paymentMode: "cash" },
    { loan: "L003", paymentDate: "2025-09-10", principalPaid: 3000, interestPaid: 2000, totalPaid: 5000, paymentMode: "cash" },
    { loan: "L009", paymentDate: "2025-12-01", principalPaid: 10000, interestPaid: 3000, totalPaid: 13000, paymentMode: "UPI" },
    { loan: "L009", paymentDate: "2026-02-01", principalPaid: 5000, interestPaid: 2000, totalPaid: 7000, paymentMode: "cash" },
    { loan: "L004", paymentDate: "2025-07-01", principalPaid: 10000, interestPaid: 5000, totalPaid: 15000, paymentMode: "UPI" },
    { loan: "L004", paymentDate: "2025-09-01", principalPaid: 10000, interestPaid: 5000, totalPaid: 15000, paymentMode: "cash" },
    { loan: "L005", paymentDate: "2025-05-01", principalPaid: 20000, interestPaid: 5000, totalPaid: 25000, paymentMode: "cash" },
    { loan: "L005", paymentDate: "2025-07-01", principalPaid: 20000, interestPaid: 5000, totalPaid: 25000, paymentMode: "UPI" },
    { loan: "L005", paymentDate: "2025-10-01", principalPaid: 25000, interestPaid: 5000, totalPaid: 30000, paymentMode: "cash" },
    { loan: "L010", paymentDate: "2025-10-15", principalPaid: 6000, interestPaid: 2000, totalPaid: 8000, paymentMode: "cash" },
    { loan: "L010", paymentDate: "2025-12-15", principalPaid: 8000, interestPaid: 2000, totalPaid: 10000, paymentMode: "UPI" },
    { loan: "L011", paymentDate: "2025-12-20", principalPaid: 10000, interestPaid: 2000, totalPaid: 12000, paymentMode: "cash" },
    { loan: "L011", paymentDate: "2026-01-20", principalPaid: 10000, interestPaid: 1500, totalPaid: 11500, paymentMode: "UPI" },
    { loan: "L011", paymentDate: "2026-03-20", principalPaid: 10000, interestPaid: 1500, totalPaid: 11500, paymentMode: "cash" },
  ];
  await LoanPayment.insertMany(
    lp.map((p) => ({
      loanId: loanIdByCode.get(p.loan)!,
      paymentDate: p.paymentDate,
      principalPaid: p.principalPaid,
      interestPaid: p.interestPaid,
      totalPaid: p.totalPaid,
      paymentMode: p.paymentMode,
      notes: p.notes || "",
    }))
  );

  // Purchases
  const purchaseRows = [
    { code: "P001", cust: "C001", grIdx: 89, itemType: "Chain", metalType: "gold", purity: "22K", weightGrams: 12, ratePerGram: 5900, makingCharges: 3500, totalAmount: 74300, paymentMode: "cash", purchaseDate: "2026-04-05", paidAmount: 74300 },
    { code: "P006", cust: "C001", grIdx: 70, itemType: "Earrings (pair)", metalType: "gold", purity: "22K", weightGrams: 6, ratePerGram: 5750, makingCharges: 2000, totalAmount: 36500, paymentMode: "UPI", purchaseDate: "2025-12-20", notes: "Gift for wife", paidAmount: 36500 },
    { code: "P007", cust: "C001", grIdx: 85, itemType: "Ring", metalType: "gold", purity: "18K", weightGrams: 4, ratePerGram: 4820, makingCharges: 1200, totalAmount: 20480, paymentMode: "part", purchaseDate: "2026-03-18", paidAmount: 15000 },
    { code: "P002", cust: "C002", grIdx: 88, itemType: "Bangles (pair)", metalType: "gold", purity: "22K", weightGrams: 20, ratePerGram: 5880, makingCharges: 5000, totalAmount: 122600, paymentMode: "UPI", purchaseDate: "2026-04-02", notes: "Wedding order", paidAmount: 80000 },
    { code: "P008", cust: "C002", grIdx: 75, itemType: "Nose Pin", metalType: "gold", purity: "22K", weightGrams: 1.5, ratePerGram: 5850, makingCharges: 800, totalAmount: 9575, paymentMode: "cash", purchaseDate: "2026-01-10", paidAmount: 9575 },
    { code: "P009", cust: "C003", grIdx: 82, itemType: "Bracelet", metalType: "gold", purity: "22K", weightGrams: 10, ratePerGram: 5860, makingCharges: 2500, totalAmount: 61100, paymentMode: "part", purchaseDate: "2026-02-14", notes: "Valentine gift", paidAmount: 40000 },
    { code: "P003", cust: "C004", grIdx: 85, itemType: "Ring", metalType: "gold", purity: "18K", weightGrams: 5, ratePerGram: 4820, makingCharges: 1500, totalAmount: 25600, paymentMode: "cash", purchaseDate: "2026-03-25", paidAmount: 25600 },
    { code: "P010", cust: "C004", grIdx: 80, itemType: "Pendant", metalType: "gold", purity: "22K", weightGrams: 3, ratePerGram: 5830, makingCharges: 1000, totalAmount: 18490, paymentMode: "cash", purchaseDate: "2026-02-28", paidAmount: 18490 },
    { code: "P011", cust: "C005", grIdx: 88, itemType: "Silver Bowl Set", metalType: "silver", purity: "925", weightGrams: 300, ratePerGram: 78, makingCharges: 2000, totalAmount: 25400, paymentMode: "cash", purchaseDate: "2026-03-30", notes: "Pooja items", paidAmount: 25400 },
    { code: "P004", cust: "C006", grIdx: 80, itemType: "Anklet", metalType: "silver", purity: "925", weightGrams: 100, ratePerGram: 78, makingCharges: 800, totalAmount: 8600, paymentMode: "cash", purchaseDate: "2026-03-15", paidAmount: 8600 },
    { code: "P012", cust: "C007", grIdx: 86, itemType: "Chain", metalType: "gold", purity: "24K", weightGrams: 15, ratePerGram: 6400, makingCharges: 4000, totalAmount: 100000, paymentMode: "part", purchaseDate: "2026-04-01", notes: "Heavy chain", paidAmount: 60000 },
    { code: "P005", cust: "C008", grIdx: 87, itemType: "Necklace", metalType: "gold", purity: "24K", weightGrams: 30, ratePerGram: 6410, makingCharges: 8000, totalAmount: 200300, paymentMode: "part", purchaseDate: "2026-04-08", notes: "Custom design", paidAmount: 100000 },
  ];
  const purchaseDocs = await Purchase.insertMany(
    purchaseRows.map((p) => ({
      customerId: customerIdByCode.get(p.cust)!,
      goldRateId: rateByIndex(p.grIdx),
      itemType: p.itemType,
      metalType: p.metalType,
      purity: p.purity,
      weightGrams: p.weightGrams,
      ratePerGram: p.ratePerGram,
      makingCharges: p.makingCharges,
      totalAmount: p.totalAmount,
      paymentMode: p.paymentMode,
      purchaseDate: p.purchaseDate,
      notes: p.notes || "",
      paidAmount: p.paidAmount,
    }))
  );
  const purchaseIdByCode = new Map<string, Types.ObjectId>(
    purchaseRows.map((p, i) => [p.code, purchaseDocs[i]._id])
  );

  // Purchase payments
  const pp = [
    { purchase: "P002", paymentDate: "2026-04-02", amountPaid: 50000, paymentMode: "UPI", notes: "Advance" },
    { purchase: "P002", paymentDate: "2026-04-08", amountPaid: 30000, paymentMode: "cash", notes: "Partial" },
    { purchase: "P005", paymentDate: "2026-04-08", amountPaid: 100000, paymentMode: "cash", notes: "Advance" },
    { purchase: "P007", paymentDate: "2026-03-18", amountPaid: 15000, paymentMode: "cash", notes: "Advance payment" },
    { purchase: "P009", paymentDate: "2026-02-14", amountPaid: 25000, paymentMode: "UPI", notes: "First installment" },
    { purchase: "P009", paymentDate: "2026-03-14", amountPaid: 15000, paymentMode: "cash", notes: "Second installment" },
    { purchase: "P012", paymentDate: "2026-04-01", amountPaid: 60000, paymentMode: "cash", notes: "Advance" },
  ];
  await PurchasePayment.insertMany(
    pp.map((p) => ({
      purchaseId: purchaseIdByCode.get(p.purchase)!,
      paymentDate: p.paymentDate,
      amountPaid: p.amountPaid,
      paymentMode: p.paymentMode,
      notes: p.notes,
    }))
  );

  // eslint-disable-next-line no-console
  console.log("[seed] complete");
  // eslint-disable-next-line no-console
  console.log(`[seed] demo login: ${demoEmail} / demo1234`);
  await disconnectDB();
}

run().catch(async (err) => {
  // eslint-disable-next-line no-console
  console.error("[seed] failed", err);
  await disconnectDB().catch(() => undefined);
  process.exit(1);
});
