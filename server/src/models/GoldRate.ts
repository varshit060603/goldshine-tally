import { Schema, model, InferSchemaType } from "mongoose";

const goldRateSchema = new Schema(
  {
    rateDate: { type: String, required: true, unique: true, index: true }, // YYYY-MM-DD
    rate22kPerGram: { type: Number, required: true, min: 0 },
    rate24kPerGram: { type: Number, required: true, min: 0 },
    rate18kPerGram: { type: Number, required: true, min: 0 },
    silverRatePerGram: { type: Number, required: true, min: 0 },
  },
  { timestamps: true }
);

goldRateSchema.set("toJSON", {
  transform: (_doc, ret: Record<string, unknown>) => {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

export type GoldRateType = InferSchemaType<typeof goldRateSchema>;
export const GoldRate = model("GoldRate", goldRateSchema);
