
import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },

    // normalize at schema level (helps when documents are created directly)
    email: { type: String, required: true, trim: true, lowercase: true },
    mobile: { type: String, required: true, trim: true },
    password: { type: String, required: true },

    // reference to identity
    identity: { type: mongoose.Schema.Types.ObjectId, ref: "Identity" },

    resetPasswordToken: String,
    resetPasswordExpires: Date,

    emailVerified: { type: Boolean, default: false },
    mobileVerified: { type: Boolean, default: false },

    role: {
      type: String,
      enum: ["user", "shopowner", "admin", "superadmin"],
      default: "user",
    },

    profileImage: String,
    address: {
      street: String,
      city: String,
      state: String,
      pincode: String,
    },

    // per-user OTP fields (your existing sendOtp/verifyOtp likely uses these)
    otp: String,
    otpExpiry: Date,

    // keep these for backwards compatibility per-user, but email verification is identity-level
    emailVerificationToken: String,
    emailVerificationTokenExpiry: Date,

    isBlocked: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// A compound unique index on (email, mobile, role) to enforce triple uniqueness
userSchema.index({ email: 1, mobile: 1, role: 1 }, { unique: true, name: 'unique_email_mobile_role' });

const User = mongoose.model("User", userSchema);
export default User;
