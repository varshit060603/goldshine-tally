import { Schema, model, InferSchemaType } from "mongoose";

const purchasePaymentSchema = new Schema(
  {
    purchaseId: { type: Schema.Types.ObjectId, ref: "Purchase", required: true, index: true },
    paymentDate: { type: String, required: true }, // YYYY-MM-DD
    amountPaid: { type: Number, required: true, min: 0 },
    paymentMode: { type: String, default: "cash" },
    notes: { type: String, default: "" },
  },
  { timestamps: true }
);

purchasePaymentSchema.set("toJSON", {
  transform: (_doc, ret: Record<string, unknown>) => {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

export type PurchasePaymentType = InferSchemaType<typeof purchasePaymentSchema>;
export const PurchasePayment = model("PurchasePayment", purchasePaymentSchema);
