// models/Identity.model.js
import mongoose from "mongoose";

const identitySchema = new mongoose.Schema({
  email: { type: String, trim: true, lowercase: true },
  mobile: { type: String, trim: true },

  emailVerified: { type: Boolean, default: false },
  mobileVerified: { type: Boolean, default: false },

  // identity-level email verification token (single token shared by all linked accounts)
  emailVerificationToken: String,
  emailVerificationTokenExpiry: Date,

  // track linked users (optional, convenience)
  users: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
}, { timestamps: true });

// Optional: unique partial indexes if you want one identity per email/mobile
// (sparse ensures docs without field are ignored)
identitySchema.index({ email: 1 }, { unique: true, sparse: true });
identitySchema.index({ mobile: 1 }, { unique: true, sparse: true });

const Identity = mongoose.model("Identity", identitySchema);
export default Identity;
