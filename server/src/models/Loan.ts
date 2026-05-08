import { Schema, model, InferSchemaType, Types } from "mongoose";

const loanSchema = new Schema(
  {
    customerId: { type: Schema.Types.ObjectId, ref: "Customer", required: true, index: true },
    goldRateId: { type: Schema.Types.ObjectId, ref: "GoldRate" },
    collateralMetal: { type: String, enum: ["gold", "silver"], required: true },
    collateralPurity: { type: String, required: true }, // 18K / 22K / 24K / 925
    collateralWeightGrams: { type: Number, required: true, min: 0 },
    collateralValue: { type: Number, required: true, min: 0 },
    loanAmount: { type: Number, required: true, min: 0 },
    interestRatePercent: { type: Number, required: true, min: 0 },
    interestType: { type: String, default: "monthly" },
    tenureMonths: { type: Number, required: true, min: 1 },
    startDate: { type: String, required: true }, // YYYY-MM-DD
    dueDate: { type: String, required: true },
    status: { type: String, enum: ["active", "closed", "overdue"], default: "active", index: true },
    notes: { type: String, default: "" },
    totalPaid: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

loanSchema.set("toJSON", {
  transform: (_doc, ret: Record<string, unknown>) => {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

export type LoanType = InferSchemaType<typeof loanSchema> & { _id: Types.ObjectId };
export const Loan = model("Loan", loanSchema);
