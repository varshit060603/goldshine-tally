import { Schema, model, InferSchemaType } from "mongoose";

const purchaseSchema = new Schema(
  {
    customerId: { type: Schema.Types.ObjectId, ref: "Customer", required: true, index: true },
    goldRateId: { type: Schema.Types.ObjectId, ref: "GoldRate" },
    itemType: { type: String, required: true },
    metalType: { type: String, enum: ["gold", "silver"], required: true },
    purity: { type: String, required: true },
    weightGrams: { type: Number, required: true, min: 0 },
    ratePerGram: { type: Number, required: true, min: 0 },
    makingCharges: { type: Number, default: 0, min: 0 },
    totalAmount: { type: Number, required: true, min: 0 },
    paymentMode: { type: String, default: "cash" },
    purchaseDate: { type: String, required: true }, // YYYY-MM-DD
    notes: { type: String, default: "" },
    paidAmount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

purchaseSchema.set("toJSON", {
  transform: (_doc, ret: Record<string, unknown>) => {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

export type PurchaseType = InferSchemaType<typeof purchaseSchema>;
export const Purchase = model("Purchase", purchaseSchema);
