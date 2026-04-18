
// controllers/auth.controller.js
import User from "../models/User.model.js";
import Identity from "../models/Identity.model.js";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import { sendEmail } from "../utils/emailService.js";
import { sendOtp, verifyOtp } from "../utils/otpService.js";

/**
 * Helper: find or create an identity for given email/mobile
 */

// helper: find or create identity but DO NOT assume email/mobile are identical

/**
 * Find or create an Identity, preferring an email match, then mobile.
 * If there are separate identities (one by email, one by mobile), merge them
 * into a single identity (prefer the identity that matches the email).
 *
 * Returns the canonical identity document (mongoose doc).
 */
async function findOrCreateAndMergeIdentity({ email, mobile }) {
  // Normalize inputs
  const normEmail = email ? String(email).trim().toLowerCase() : undefined;
  const normMobile = mobile ? String(mobile).trim() : undefined;

  // 1) Prefer exact email match
  if (normEmail) {
    const byEmail = await Identity.findOne({ email: normEmail });
    if (byEmail) {
      // ensure mobile present if missing
      if (!byEmail.mobile && normMobile) {
        byEmail.mobile = normMobile;
        await byEmail.save();
      }
      return byEmail;
    }
  }

  // 2) No email-match found — try mobile match
  if (normMobile) {
    const byMobile = await Identity.findOne({ mobile: normMobile });
    if (byMobile) {
      // If incoming email exists but identity.email is empty, set it (don't overwrite)
      if (!byMobile.email && normEmail) {
        byMobile.email = normEmail;
        await byMobile.save();
      }
      return byMobile;
    }
  }

  // 3) No identity found by email or mobile — create fresh
  const created = await Identity.create({
    email: normEmail || undefined,
    mobile: normMobile || undefined,
  });
  return created;
}

/**
 * Optional: merge two identities into one canonical identity.
 * - keep 'target' identity, move users from 'source' into 'target'
 * - set verification flags on target: if either had verified true for same contact, prefer true.
 * - preserve token fields sensibly: keep existing tokens on target if present, otherwise copy.
 * - delete the source identity document after moving.
 *
 * This helper is not called automatically above to avoid accidental merges; call only when you
 * detect two distinct identities for the same logical person and want to consolidate.
 */
async function mergeIdentities(targetId, sourceId) {
  if (!targetId || !sourceId || String(targetId) === String(sourceId)) return;

  const target = await Identity.findById(targetId);
  const source = await Identity.findById(sourceId);
  if (!target || !source) return;

  // Move users from source to target and update user.identity refs
  const sourceUsers = Array.isArray(source.users) ? source.users.slice() : [];
  for (const uId of sourceUsers) {
    // attach to target.users if not present
    if (!target.users) target.users = [];
    if (!target.users.find(x => String(x) === String(uId))) {
      target.users.push(uId);
    }
    // update user documents to point to target identity
    await User.updateOne({ _id: uId }, { $set: { identity: target._id } });
  }

  // Consolidate verification flags:
  // If either identity had emailVerified true and emails match (or source.email equals target.email), set true.
  if (!target.emailVerified && source.emailVerified) {
    // If emails match or target.email is empty, we can propagate
    if (!target.email || (target.email && source.email && String(target.email).trim().toLowerCase() === String(source.email).trim().toLowerCase())) {
      target.emailVerified = true;
    }
  }
  if (!target.mobileVerified && source.mobileVerified) {
    if (!target.mobile || (target.mobile && source.mobile && String(target.mobile).trim() === String(source.mobile).trim())) {
      target.mobileVerified = true;
    }
  }

  // If target lacks email but source provides it, copy it (do not overwrite existing)
  if (!target.email && source.email) target.email = source.email;
  if (!target.mobile && source.mobile) target.mobile = source.mobile;

  // Preserve tokens: prefer target's token, else copy source's non-expired token
  if (!target.emailVerificationToken && source.emailVerificationToken && source.emailVerificationTokenExpiry > Date.now()) {
    target.emailVerificationToken = source.emailVerificationToken;
    target.emailVerificationTokenExpiry = source.emailVerificationTokenExpiry;
  }
  if (!target.mobileOtp && source.mobileOtp) {
    target.mobileOtp = source.mobileOtp;
    target.mobileOtpExpiry = source.mobileOtpExpiry;
  }

  await target.save();

  // Delete source identity after migration
  await Identity.deleteOne({ _id: source._id });
  return target;
}

/**
 * registerUser (Identity-based)
 *
 * - links the new user to an Identity (found or created)
 * - inherits verification flags from the Identity
 * - sends verification only if identity not verified
 * - for mobile OTP we still call sendOtp on the user (keeps your existing sendOtp utility)
 */


export const registerUser = async (req, res) => {
  try {
    const { name: rawName, email: rawEmail, mobile: rawMobile, role: rawRole, password } = req.body;

    // normalize
    const name = rawName?.trim();
    const email = rawEmail ? String(rawEmail).trim().toLowerCase() : undefined;
    const mobile = rawMobile ? String(rawMobile).trim() : undefined;
    const role = rawRole ? String(rawRole).trim().toLowerCase() : undefined;

    if (!name || !email || !mobile || !password || !role) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const allowedRoles = ["user", "shopowner", "admin", "superadmin"];
    if (!allowedRoles.includes(role)) return res.status(400).json({ error: "Invalid role" });

    // check exact triple uniqueness
    console.log('Register attempt:', { email, mobile, role });
    const existing = await User.findOne({ email, mobile, role });
    if (existing) return res.status(400).json({ error: "User already exists" });

    // ----- Identity resolution (prefer email, then mobile). Merge if both exist separately -----
    // Normalize inputs already done above
    let identityByEmail = null;
    let identityByMobile = null;

    if (email) identityByEmail = await Identity.findOne({ email });
    if (mobile) identityByMobile = await Identity.findOne({ mobile });

    let identity = null;

    if (identityByEmail) {
      identity = identityByEmail;
      // if mobile missing on identity, set it
      if (!identity.mobile && mobile) {
        identity.mobile = mobile;
        await identity.save();
      }
      // if there also exists a mobile-only identity that's different, merge it into identityByEmail
      if (identityByMobile && String(identityByMobile._id) !== String(identityByEmail._id)) {
        // merge mobile identity into email identity
        // move users from mobile identity to email identity and update user.identity
        const source = identityByMobile;
        const target = identityByEmail;

        const sourceUsers = Array.isArray(source.users) ? source.users.slice() : [];
        for (const uId of sourceUsers) {
          if (!target.users) target.users = [];
          if (!target.users.find(x => String(x) === String(uId))) {
            target.users.push(uId);
          }
          await User.updateOne({ _id: uId }, { $set: { identity: target._id } });
        }

        // consolidate verification flags if appropriate
        if (!target.emailVerified && source.emailVerified) {
          // only propagate if emails match or target has no email
          if (!target.email || (target.email && source.email && String(target.email).trim().toLowerCase() === String(source.email).trim().toLowerCase())) {
            target.emailVerified = true;
          }
        }
        if (!target.mobileVerified && source.mobileVerified) {
          if (!target.mobile || (target.mobile && source.mobile && String(target.mobile).trim() === String(source.mobile).trim())) {
            target.mobileVerified = true;
          }
        }

        // copy missing contact info
        if (!target.mobile && source.mobile) target.mobile = source.mobile;
        if (!target.email && source.email) target.email = source.email;

        // prefer target tokens; copy source token if target lacks one and it's still valid
        if (!target.emailVerificationToken && source.emailVerificationToken && source.emailVerificationTokenExpiry > Date.now()) {
          target.emailVerificationToken = source.emailVerificationToken;
          target.emailVerificationTokenExpiry = source.emailVerificationTokenExpiry;
        }

        await target.save();
        await Identity.deleteOne({ _id: source._id });

        // assign canonical identity
        identity = target;
      }
    } else if (identityByMobile) {
      identity = identityByMobile;
      if (!identity.email && email) {
        identity.email = email;
        await identity.save();
      }
    } else {
      // create fresh identity
      identity = await Identity.create({ email: email || undefined, mobile: mobile || undefined });
    }

    // ----- determine exact matches (normalized) -----
    const identityEmail = identity.email ? String(identity.email).trim().toLowerCase() : undefined;
    const identityMobile = identity.mobile ? String(identity.mobile).trim() : undefined;

    const emailMatches = !!(identityEmail && email && identityEmail === email);
    const mobileMatches = !!(identityMobile && mobile && identityMobile === mobile);

    // create hashed password
    const hashedPassword = await bcrypt.hash(password, 10);

    // decide verification flags to set on the new user:
    // - inherit identity verification only when the contact matches exactly
    const userData = {
      name,
      email,
      mobile,
      role,
      password: hashedPassword,
      identity: identity._id,
      emailVerified: !!(emailMatches && identity.emailVerified),
      mobileVerified: !!(mobileMatches && identity.mobileVerified),
      isBlocked: false,
    };

    const user = await User.create(userData);

    // link user to identity.users if not present
    if (!identity.users || !identity.users.find(id => String(id) === String(user._id))) {
      identity.users = identity.users || [];
      identity.users.push(user._id);
      await identity.save();
    }

    // ----- Email verification: send only if identity not verified for this exact email -----
    let emailSent = false;
    if (!(emailMatches && identity.emailVerified)) {
      // if identity.email is empty, set it to incoming email (so token is associated)
      if (!identity.email && email) {
        identity.email = email;
      }
      const token = crypto.randomBytes(32).toString("hex");
      identity.emailVerificationToken = token;
      identity.emailVerificationTokenExpiry = Date.now() + 24 * 60 * 60 * 1000;
      await identity.save();

      const apiBase = process.env.API_BASE_URL || `http://localhost:${process.env.PORT || 5000}`;
      const verifyUrl = `${apiBase}/api/auth/verify-email/${token}`;

      try {
        await sendEmail(
          email,
          "Verify Email",
          `Click to verify: <a href="${verifyUrl}">${verifyUrl}</a>`
        );
        emailSent = true;
      } catch (err) {
        console.error("Email sending failed:", err.message);
      }
    }

    // ----- Mobile OTP: send only if identity not verified for this exact mobile -----
    let otpSent = false;
    if (!(mobileMatches && identity.mobileVerified)) {
      try {
        await sendOtp(user); // keep per-user OTP behavior
        otpSent = true;
      } catch (err) {
        console.error("OTP sending failed:", err.message);
      }
    }

    // Save user (if sendOtp/sendEmail modified anything)
    await user.save();

    let message = "User registered successfully.";
    if (!otpSent && !(mobileMatches && identity.mobileVerified)) message += " (OTP not sent)";
    if (!emailSent && !(emailMatches && identity.emailVerified)) message += " (Email not sent)";

    return res.status(201).json({ message, userId: user._id });
  } catch (err) {
    console.error("Register Error:", err);
    if (err && err.code === 11000) {
      return res.status(400).json({ error: "A user with the given email/mobile/role already exists (duplicate key)" });
    }
    return res.status(500).json({ error: "Internal server error" });
  }
};


/**
 * role-specific wrappers
 */
export const userRegister = (req, res) => { req.body.role = "user"; return registerUser(req, res); };
export const shopOwnerRegister = (req, res) => { req.body.role = "shopowner"; return registerUser(req, res); };
export const adminRegister = (req, res) => { req.body.role = "admin"; return registerUser(req, res); };
export const superAdminRegister = (req, res) => { req.body.role = "superadmin"; return registerUser(req, res); };

/**
 * Identity-level email verification endpoint
 * (token belongs to Identity.emailVerificationToken)
 */

export const verifyEmailIdentity = async (req, res) => {
  try {
    const token = req.params.token;
    if (!token) {
      return res.status(400).send("❌ Token required");
    }

    const identity = await Identity.findOne({ emailVerificationToken: token });
    if (!identity) {
      return res.status(400).send("❌ Invalid or already used token");
    }

    if (identity.emailVerificationTokenExpiry && identity.emailVerificationTokenExpiry < Date.now()) {
      return res.status(400).send("❌ Verification link has expired");
    }

    // Mark identity verified
    identity.emailVerified = true;
    identity.emailVerificationToken = undefined;
    identity.emailVerificationTokenExpiry = undefined;
    await identity.save();

    // Update linked users (so they inherit verified status)
    if (identity.users && identity.users.length > 0) {
      await User.updateMany(
        { _id: { $in: identity.users } },
        { $set: { emailVerified: true } }
      );
    } else {
      await User.updateMany(
        { email: identity.email },
        { $set: { emailVerified: true } }
      );
    }

    // Respond with a friendly plain message in browser
    return res.send("✅ Email verified successfully!");
  } catch (err) {
    console.error("verifyEmailIdentity error:", err);
    return res.status(500).send("❌ Server error, please try again later.");
  }
};



export const verifyMobile = async (req, res) => {
  try {
    const { mobile, otp } = req.body;
    if (!mobile || !otp) return res.status(400).json({ error: "mobile and otp required" });

    // find a user record with that mobile (client will pass mobile & otp)
    const user = await User.findOne({ mobile });
    if (!user) return res.status(400).json({ error: "User not found" });

    // Verify OTP using your existing utility
    const isValid = await verifyOtp(user, otp);
    if (!isValid) return res.status(400).json({ error: "Invalid OTP" });

    // mark user mobile verified
    user.mobileVerified = true;
    await user.save();

    // update identity.mobileVerified and all linked users
    if (user.identity) {
      const ident = await Identity.findById(user.identity);
      if (ident) {
        ident.mobileVerified = true;
        // clear mobile OTP fields if you store them on identity (optional)
        // ident.mobileOtp = undefined; ident.mobileOtpExpiry = undefined;
        await ident.save();

        // update all users linked to this identity
        if (ident.users && ident.users.length > 0) {
          await User.updateMany({ _id: { $in: ident.users } }, { $set: { mobileVerified: true } });
        } else {
          // fallback: update any users with the same mobile
          await User.updateMany({ mobile: ident.mobile }, { $set: { mobileVerified: true } });
        }
      }
    } else {
      // No identity linked: as fallback, mark all users with same mobile verified
      await User.updateMany({ mobile }, { $set: { mobileVerified: true } });
    }

    return res.json({ message: "Mobile verified successfully" });
  } catch (err) {
    console.error("verifyMobile error:", err);
    res.status(500).json({ error: "Server error" });
  }
};

/**
 * Login (unchanged except use email/mobile verified flags as before)
 */
export const login = async (req, res) => {
  try {
    const { email: rawEmail, password, role } = req.body;

    if (!rawEmail || !password || !role) return res.status(400).json({ error: "email, password and role required" });
    const email = rawEmail ? String(rawEmail).trim().toLowerCase() : undefined;
    
    const query = role ? { email, role } : { email };
    const user = await User.findOne(query);

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(400).json({ error: "Invalid credentials" });
    }

    if (!user.emailVerified || !user.mobileVerified) {
      return res.status(403).json({ error: "Email or mobile not verified" });
    }

    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "7d" });

    res.json({ message: "Login successful", token });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ error: "Server error" });
  }
};

/**
 * Forgot password, resetPassword, resendOtp, resendEmailVerification
 * Keep your existing logic, but adapt where necessary to use identity email token when resending identity email token.
 */

/**
 * Resend identity-level email verification
 */
export const resendEmailVerification = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: "Email is required" });

    const identity = await Identity.findOne({ email: String(email).trim().toLowerCase() });
    if (!identity) return res.status(404).json({ error: "Identity not found" });

    if (identity.emailVerified) return res.status(400).json({ error: "Email is already verified" });

    // new token
    const token = crypto.randomBytes(32).toString("hex");
    identity.emailVerificationToken = token;
    identity.emailVerificationTokenExpiry = Date.now() + 24 * 60 * 60 * 1000;
    await identity.save();

    const apiBase = process.env.API_BASE_URL || `http://localhost:${process.env.PORT || 5000}`;
const verifyUrl = `${apiBase}/api/auth/verify-email/${identity.emailVerificationToken || token}`;

// send the link pointing to /verify-email/:token
try {
  await sendEmail(
    identity.email || email,
    "Verify Email",
    `Click to verify: <a href="${verifyUrl}">${verifyUrl}</a>`
  );
  emailSent = true;
} catch (emailErr) {
  console.error("Email sending failed:", emailErr.message);
}


    return res.json({ message: "Verification email resent" });
  } catch (err) {
    console.error("resendEmailVerification error:", err);
    res.status(500).json({ error: "Server error" });
  }
};

/**
 * Resend OTP for mobile verification (keeps user-level OTP model)
 */
export const resendOtp = async (req, res) => {
  try {
    const { mobile } = req.body;
    if (!mobile) return res.status(400).json({ error: "Mobile required" });

    // find a user with that mobile (client will know which account they are verifying)
    const user = await User.findOne({ mobile });
    if (!user) return res.status(404).json({ error: "User not found" });

    if (user.mobileVerified) return res.status(400).json({ error: "Mobile already verified" });

    await sendOtp(user);
    await user.save();

    res.json({ message: "New OTP sent successfully" });
  } catch (err) {
    console.error("resendOtp error:", err);
    res.status(500).json({ error: "Server error" });
  }
};

// controllers/auth.controller.js (add or replace these two functions)

export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: "Email is required" });

    const normalizedEmail = String(email).trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) return res.status(400).json({ error: "User not found" });

    // Generate reset token and set expiry (1 hour)
    const token = crypto.randomBytes(32).toString("hex");
    user.resetPasswordToken = token;
    user.resetPasswordExpires = Date.now() + 60 * 60 * 1000; // 1 hour
    await user.save();

    // Send reset email (adjust URL to production)
    const resetLink = `http://localhost:5000/api/auth/reset-password/${token}`;
    try {
      await sendEmail(
        user.email,
        "Reset your password",
        `Click the link to reset your password: <a href="${resetLink}">${resetLink}</a>`
      );
    } catch (emailErr) {
      console.error("Password reset email failed:", emailErr.message);
      // We still return success to avoid leaking which emails exist if you prefer.
      return res.status(500).json({ error: "Failed to send reset email" });
    }

    return res.json({ message: "Password reset email sent" });
  } catch (err) {
    console.error("forgotPassword error:", err);
    return res.status(500).json({ error: "Server error" });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { newPassword } = req.body;

    if (!token || !newPassword) {
      return res.status(400).json({ error: "Token and new password are required" });
    }

    // Find user by token and ensure token hasn't expired
    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user) return res.status(400).json({ error: "Invalid or expired token" });

    // Update password and clear token fields
    user.password = await bcrypt.hash(newPassword, 10);
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    return res.json({ message: "Password reset successfully" });
  } catch (err) {
    console.error("resetPassword error:", err);
    return res.status(500).json({ error: "Server error" });
  }
};


