


import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    productName: { type: String, required: true },
    price: { type: Number, required: true },
    size: { type: String },
    gender: { type: String, enum: ["Men", "Women", "Kids", "Unisex"] },

    // Final approved images
    images: [String],

    // Temporary uploaded images pending admin approval
    pendingImages: [String],

    shop: { type: mongoose.Schema.Types.ObjectId, ref: "Shop", required: true },
    availableCount: { type: Number, default: 0 },
    impressions: { type: Number, default: 0 },
    clicks: { type: Number, default: 0 },

    status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
    rejectionReason: String,
  },
  { timestamps: true }
);

const Product = mongoose.models.Product || mongoose.model("Product", productSchema);
export default Product;

