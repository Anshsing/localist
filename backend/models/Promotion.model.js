import mongoose from "mongoose";

const promotionSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: String,
    image: String,
    type: { 
      type: String, 
      enum: ["banner", "discount", "featured"], 
      required: true 
    },
    shop: { type: mongoose.Schema.Types.ObjectId, ref: "Shop" },
    startDate: Date,
    endDate: Date,
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const Promotion =  mongoose.model("Promotion", promotionSchema);
export default Promotion;
