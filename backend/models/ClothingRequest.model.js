import mongoose from "mongoose";

const clothingRequestSchema = new mongoose.Schema(
  {
    description: { type: String, required: true },
    preferredType: { type: String },
    sizeAndGender: { type: String }, // e.g., "M-Women"

    shop: { type: mongoose.Schema.Types.ObjectId, ref: "Shop", required: true },
    requestedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },

    status: { type: String, enum: ["pending", "accepted", "declined"], default: "pending" },
  },
  { timestamps: true }
);

const ClothingRequest = mongoose.model("ClothingRequest", clothingRequestSchema);

export default ClothingRequest;
