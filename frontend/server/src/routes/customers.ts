import { Router } from "express";
import { z } from "zod";
import { Customer } from "../models/Customer";
import { Loan } from "../models/Loan";
import { Purchase } from "../models/Purchase";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiError } from "../utils/ApiError";

const router = Router();

const customerSchema = z.object({
  code: z.string().trim().max(20).optional(),
  fullName: z.string().min(1).max(200),
  phone: z.string().min(5).max(20),
  aadhaarNumber: z.string().max(50).optional().default(""),
  address: z.string().max(500).optional().default(""),
});

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const { search } = req.query as { search?: string };
    const filter = search
      ? {
          $or: [
            { fullName: { $regex: search, $options: "i" } },
            { phone: { $regex: search, $options: "i" } },
            { code: { $regex: search, $options: "i" } },
          ],
        }
      : {};
    const customers = await Customer.find(filter).sort({ createdAt: -1 }).limit(500);
    res.json({ customers });
  })
);

router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const customer = await Customer.findById(req.params.id);
    if (!customer) throw new ApiError(404, "Customer not found");
    const [loans, purchases] = await Promise.all([
      Loan.find({ customerId: customer._id }).sort({ startDate: -1 }),
      Purchase.find({ customerId: customer._id }).sort({ purchaseDate: -1 }),
    ]);
    res.json({ customer, loans, purchases });
  })
);

router.post(
  "/",
  asyncHandler(async (req, res) => {
    const data = customerSchema.parse(req.body);
    const customer = await Customer.create(data);
    res.status(201).json({ customer });
  })
);

router.put(
  "/:id",
  asyncHandler(async (req, res) => {
    const data = customerSchema.partial().parse(req.body);
    const customer = await Customer.findByIdAndUpdate(req.params.id, data, {
      new: true,
      runValidators: true,
    });
    if (!customer) throw new ApiError(404, "Customer not found");
    res.json({ customer });
  })
);

router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const customer = await Customer.findByIdAndDelete(req.params.id);
    if (!customer) throw new ApiError(404, "Customer not found");
    res.json({ ok: true });
  })
);

export default router;
