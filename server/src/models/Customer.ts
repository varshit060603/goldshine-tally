import { Schema, model, InferSchemaType } from "mongoose";

const customerSchema = new Schema(
  {
    code: { type: String, unique: true, sparse: true, index: true }, // e.g. C001 (optional human id)
    fullName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true, index: true },
    aadhaarNumber: { type: String, trim: true },
    address: { type: String, trim: true },
  },
  { timestamps: true }
);

customerSchema.set("toJSON", {
  transform: (_doc, ret: Record<string, unknown>) => {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

export type CustomerType = InferSchemaType<typeof customerSchema>;
export const Customer = model("Customer", customerSchema);
