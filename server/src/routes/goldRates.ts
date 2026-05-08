import { Router } from "express";
import { z } from "zod";
import { GoldRate } from "../models/GoldRate";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiError } from "../utils/ApiError";

const router = Router();

const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

const rateSchema = z.object({
  rateDate: z.string().regex(dateRegex, "Use YYYY-MM-DD"),
  rate22kPerGram: z.number().nonnegative(),
  rate24kPerGram: z.number().nonnegative(),
  rate18kPerGram: z.number().nonnegative(),
  silverRatePerGram: z.number().nonnegative(),
});

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const { from, to, limit } = req.query as { from?: string; to?: string; limit?: string };
    const filter: Record<string, unknown> = {};
    if (from || to) {
      filter.rateDate = {};
      if (from) (filter.rateDate as Record<string, string>).$gte = from;
      if (to) (filter.rateDate as Record<string, string>).$lte = to;
    }
    const rates = await GoldRate.find(filter)
      .sort({ rateDate: 1 })
      .limit(Math.min(Number(limit) || 365, 1000));
    res.json({ rates });
  })
);

router.get(
  "/today",
  asyncHandler(async (_req, res) => {
    const rate = await GoldRate.findOne().sort({ rateDate: -1 });
    if (!rate) throw new ApiError(404, "No rates available");
    res.json({ rate });
  })
);

router.post(
  "/",
  asyncHandler(async (req, res) => {
    const data = rateSchema.parse(req.body);
    const rate = await GoldRate.findOneAndUpdate(
      { rateDate: data.rateDate },
      data,
      { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
    );
    res.status(201).json({ rate });
  })
);

router.put(
  "/:id",
  asyncHandler(async (req, res) => {
    const data = rateSchema.partial().parse(req.body);
    const rate = await GoldRate.findByIdAndUpdate(req.params.id, data, {
      new: true,
      runValidators: true,
    });
    if (!rate) throw new ApiError(404, "Rate not found");
    res.json({ rate });
  })
);

router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const rate = await GoldRate.findByIdAndDelete(req.params.id);
    if (!rate) throw new ApiError(404, "Rate not found");
    res.json({ ok: true });
  })
);

export default router;
