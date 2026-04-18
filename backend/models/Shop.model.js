import mongoose from "mongoose";

const shopSchema = new mongoose.Schema(
  {
    shopName: { type: String, required: true },
    description: { type: [String], required: true },
    categories: [String],
    amenities: {
      trialRoom: { type: Boolean, default: false },
      drinkingWater: { type: Boolean, default: false },
      ac: { type: Boolean, default: false },
      parking: { type: Boolean, default: false },
    },
    opening: { type: String },
    closing: { type: String },
    image: { type: [String], required: true },
    address: {
      street: String,
      area: String,
      city: String,
      state: String,
      pincode: String,
    },
    location: {
      type: { type: String, enum: ["Point"], default: "Point" },
      coordinates: { type: [Number], required: true }, // [lng, lat]
    },
    impressions: { type: Number, default: 0 },
    clicks: { type: Number, default: 0 },
    premium: { type: Boolean, default: false },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
    rejectionReason: String,
  },
  { timestamps: true }
);

// Geo Index
shopSchema.index({ location: "2dsphere" });

const Shop = mongoose.models.Shop || mongoose.model("Shop", shopSchema);
export default Shop;
