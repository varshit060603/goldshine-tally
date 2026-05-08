import { Router } from "express";
import { Customer } from "../models/Customer";
import { Loan } from "../models/Loan";
import { Purchase } from "../models/Purchase";
import { GoldRate } from "../models/GoldRate";
import { asyncHandler } from "../utils/asyncHandler";

const router = Router();

router.get(
  "/",
  asyncHandler(async (_req, res) => {
    const [customers, loans, purchases, todayRate] = await Promise.all([
      Customer.countDocuments(),
      Loan.find({}, {
        loanAmount: 1,
        totalPaid: 1,
        status: 1,
        collateralMetal: 1,
        collateralWeightGrams: 1,
      }).lean(),
      Purchase.find({}, { totalAmount: 1, paidAmount: 1, metalType: 1, weightGrams: 1 }).lean(),
      GoldRate.findOne().sort({ rateDate: -1 }).lean(),
    ]);

    const totalLoansDisbursed = loans.reduce((s, l) => s + (l.loanAmount || 0), 0);
    const totalLoansDue = loans
      .filter((l) => l.status !== "closed")
      .reduce((s, l) => s + ((l.loanAmount || 0) - (l.totalPaid || 0)), 0);

    const totalPurchaseRevenue = purchases.reduce((s, p) => s + (p.totalAmount || 0), 0);
    const totalPurchaseDue = purchases.reduce(
      (s, p) => s + ((p.totalAmount || 0) - (p.paidAmount || 0)),
      0
    );

    const goldHoldings = loans
      .filter((l) => l.status !== "closed" && l.collateralMetal === "gold")
      .reduce((s, l) => s + (l.collateralWeightGrams || 0), 0);
    const silverHoldings = loans
      .filter((l) => l.status !== "closed" && l.collateralMetal === "silver")
      .reduce((s, l) => s + (l.collateralWeightGrams || 0), 0);

    const activeLoans = loans.filter((l) => l.status === "active").length;
    const overdueLoans = loans.filter((l) => l.status === "overdue").length;

    res.json({
      counts: {
        customers,
        purchases: purchases.length,
        loans: loans.length,
        activeLoans,
        overdueLoans,
      },
      totals: {
        loansDisbursed: totalLoansDisbursed,
        loansDue: totalLoansDue,
        purchaseRevenue: totalPurchaseRevenue,
        purchaseDue: totalPurchaseDue,
      },
      holdings: { goldGrams: goldHoldings, silverGrams: silverHoldings },
      todayRate,
    });
  })
);

export default router;
