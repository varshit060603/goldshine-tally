import { Router } from "express";
import { z } from "zod";
import { Purchase } from "../models/Purchase";
import { PurchasePayment } from "../models/PurchasePayment";
import { Customer } from "../models/Customer";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiError } from "../utils/ApiError";

const router = Router();

const objectId = z.string().regex(/^[a-f\d]{24}$/i, "Invalid id");
const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

const purchaseSchema = z.object({
  customerId: objectId,
  goldRateId: objectId.optional(),
  itemType: z.string().min(1),
  metalType: z.enum(["gold", "silver"]),
  purity: z.string().min(1),
  weightGrams: z.number().nonnegative(),
  ratePerGram: z.number().nonnegative(),
  makingCharges: z.number().nonnegative().default(0),
  totalAmount: z.number().nonnegative(),
  paymentMode: z.string().default("cash"),
  purchaseDate: z.string().regex(dateRegex),
  notes: z.string().default(""),
  paidAmount: z.number().nonnegative().default(0),
});

const paymentSchema = z.object({
  paymentDate: z.string().regex(dateRegex),
  amountPaid: z.number().positive(),
  paymentMode: z.string().default("cash"),
  notes: z.string().default(""),
});

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const { customerId } = req.query as { customerId?: string };
    const filter: Record<string, unknown> = {};
    if (customerId) filter.customerId = customerId;
    const purchases = await Purchase.find(filter).sort({ purchaseDate: -1 }).limit(1000);
    res.json({ purchases });
  })
);

router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const purchase = await Purchase.findById(req.params.id);
    if (!purchase) throw new ApiError(404, "Purchase not found");
    const payments = await PurchasePayment.find({ purchaseId: purchase._id }).sort({ paymentDate: 1 });
    res.json({ purchase, payments });
  })
);

router.post(
  "/",
  asyncHandler(async (req, res) => {
    const data = purchaseSchema.parse(req.body);
    const customer = await Customer.findById(data.customerId);
    if (!customer) throw new ApiError(400, "Customer does not exist");
    const purchase = await Purchase.create(data);
    res.status(201).json({ purchase });
  })
);

router.put(
  "/:id",
  asyncHandler(async (req, res) => {
    const data = purchaseSchema.partial().parse(req.body);
    const purchase = await Purchase.findByIdAndUpdate(req.params.id, data, {
      new: true,
      runValidators: true,
    });
    if (!purchase) throw new ApiError(404, "Purchase not found");
    res.json({ purchase });
  })
);

router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const purchase = await Purchase.findByIdAndDelete(req.params.id);
    if (!purchase) throw new ApiError(404, "Purchase not found");
    await PurchasePayment.deleteMany({ purchaseId: purchase._id });
    res.json({ ok: true });
  })
);

// --- Purchase payments ---

router.get(
  "/:id/payments",
  asyncHandler(async (req, res) => {
    const payments = await PurchasePayment.find({ purchaseId: req.params.id }).sort({ paymentDate: 1 });
    res.json({ payments });
  })
);

router.post(
  "/:id/payments",
  asyncHandler(async (req, res) => {
    const purchase = await Purchase.findById(req.params.id);
    if (!purchase) throw new ApiError(404, "Purchase not found");

    const data = paymentSchema.parse(req.body);
    const payment = await PurchasePayment.create({ ...data, purchaseId: purchase._id });
    purchase.paidAmount = (purchase.paidAmount || 0) + data.amountPaid;
    await purchase.save();

    res.status(201).json({ payment, purchase });
  })
);

router.delete(
  "/:purchaseId/payments/:paymentId",
  asyncHandler(async (req, res) => {
    const payment = await PurchasePayment.findOneAndDelete({
      _id: req.params.paymentId,
      purchaseId: req.params.purchaseId,
    });
    if (!payment) throw new ApiError(404, "Payment not found");

    const purchase = await Purchase.findById(req.params.purchaseId);
    if (purchase) {
      purchase.paidAmount = Math.max(0, (purchase.paidAmount || 0) - payment.amountPaid);
      await purchase.save();
    }
    res.json({ ok: true });
  })
);

export default router;
