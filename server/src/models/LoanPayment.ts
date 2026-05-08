import { Schema, model, InferSchemaType } from "mongoose";

const loanPaymentSchema = new Schema(
  {
    loanId: { type: Schema.Types.ObjectId, ref: "Loan", required: true, index: true },
    paymentDate: { type: String, required: true }, // YYYY-MM-DD
    principalPaid: { type: Number, required: true, min: 0 },
    interestPaid: { type: Number, required: true, min: 0 },
    totalPaid: { type: Number, required: true, min: 0 },
    paymentMode: { type: String, default: "cash" },
    notes: { type: String, default: "" },
  },
  { timestamps: true }
);

loanPaymentSchema.set("toJSON", {
  transform: (_doc, ret: Record<string, unknown>) => {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

export type LoanPaymentType = InferSchemaType<typeof loanPaymentSchema>;
export const LoanPayment = model("LoanPayment", loanPaymentSchema);
