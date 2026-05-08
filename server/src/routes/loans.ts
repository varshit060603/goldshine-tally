import { Router } from "express";
import { z } from "zod";
import { Loan } from "../models/Loan";
import { LoanPayment } from "../models/LoanPayment";
import { Customer } from "../models/Customer";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiError } from "../utils/ApiError";

const router = Router();

const objectId = z.string().regex(/^[a-f\d]{24}$/i, "Invalid id");
const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

const loanSchema = z.object({
  customerId: objectId,
  goldRateId: objectId.optional(),
  collateralMetal: z.enum(["gold", "silver"]),
  collateralPurity: z.string().min(1),
  collateralWeightGrams: z.number().nonnegative(),
  collateralValue: z.number().nonnegative(),
  loanAmount: z.number().nonnegative(),
  interestRatePercent: z.number().nonnegative(),
  interestType: z.string().default("monthly"),
  tenureMonths: z.number().int().positive(),
  startDate: z.string().regex(dateRegex),
  dueDate: z.string().regex(dateRegex),
  status: z.enum(["active", "closed", "overdue"]).default("active"),
  notes: z.string().default(""),
});

const paymentSchema = z.object({
  paymentDate: z.string().regex(dateRegex),
  principalPaid: z.number().nonnegative(),
  interestPaid: z.number().nonnegative(),
  totalPaid: z.number().nonnegative(),
  paymentMode: z.string().default("cash"),
  notes: z.string().default(""),
});

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const { customerId, status } = req.query as { customerId?: string; status?: string };
    const filter: Record<string, unknown> = {};
    if (customerId) filter.customerId = customerId;
    if (status) filter.status = status;
    const loans = await Loan.find(filter).sort({ startDate: -1 }).limit(1000);
    res.json({ loans });
  })
);

router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const loan = await Loan.findById(req.params.id);
    if (!loan) throw new ApiError(404, "Loan not found");
    const payments = await LoanPayment.find({ loanId: loan._id }).sort({ paymentDate: 1 });
    res.json({ loan, payments });
  })
);

router.post(
  "/",
  asyncHandler(async (req, res) => {
    const data = loanSchema.parse(req.body);
    const customer = await Customer.findById(data.customerId);
    if (!customer) throw new ApiError(400, "Customer does not exist");
    const loan = await Loan.create({ ...data, totalPaid: 0 });
    res.status(201).json({ loan });
  })
);

router.put(
  "/:id",
  asyncHandler(async (req, res) => {
    const data = loanSchema.partial().parse(req.body);
    const loan = await Loan.findByIdAndUpdate(req.params.id, data, {
      new: true,
      runValidators: true,
    });
    if (!loan) throw new ApiError(404, "Loan not found");
    res.json({ loan });
  })
);

router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const loan = await Loan.findByIdAndDelete(req.params.id);
    if (!loan) throw new ApiError(404, "Loan not found");
    await LoanPayment.deleteMany({ loanId: loan._id });
    res.json({ ok: true });
  })
);

// --- Loan payments ---

router.get(
  "/:id/payments",
  asyncHandler(async (req, res) => {
    const payments = await LoanPayment.find({ loanId: req.params.id }).sort({ paymentDate: 1 });
    res.json({ payments });
  })
);

router.post(
  "/:id/payments",
  asyncHandler(async (req, res) => {
    const loan = await Loan.findById(req.params.id);
    if (!loan) throw new ApiError(404, "Loan not found");

    const data = paymentSchema.parse(req.body);
    const payment = await LoanPayment.create({ ...data, loanId: loan._id });

    loan.totalPaid = (loan.totalPaid || 0) + data.totalPaid;
    if (loan.totalPaid >= loan.loanAmount) loan.status = "closed";
    await loan.save();

    res.status(201).json({ payment, loan });
  })
);

router.delete(
  "/:loanId/payments/:paymentId",
  asyncHandler(async (req, res) => {
    const payment = await LoanPayment.findOneAndDelete({
      _id: req.params.paymentId,
      loanId: req.params.loanId,
    });
    if (!payment) throw new ApiError(404, "Payment not found");

    const loan = await Loan.findById(req.params.loanId);
    if (loan) {
      loan.totalPaid = Math.max(0, (loan.totalPaid || 0) - payment.totalPaid);
      if (loan.status === "closed" && loan.totalPaid < loan.loanAmount) loan.status = "active";
      await loan.save();
    }
    res.json({ ok: true });
  })
);

export default router;
