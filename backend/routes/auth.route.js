
// backend/routes/auth.route.js
import express from "express";
const authRouter = express.Router();

import * as auth from "../controllers/auth.controller.js";

/**
 * Helper: small wrapper that sets role in req.body then calls the shared login handler.
 */
function makeLoginWrapper(roleName) {
  return (req, res, next) => {
    req.body = req.body || {};
    req.body.role = roleName;
    return auth.login(req, res, next);
  };
}

/**
 * Registration
 */
authRouter.post("/user/register", auth.userRegister);
authRouter.post("/shopowner/register", auth.shopOwnerRegister);
authRouter.post("/admin/register", auth.adminRegister);
authRouter.post("/superadmin/register", auth.superAdminRegister);

/**
 * Email & Mobile Verification
 */
authRouter.get("/verify-email/:token", auth.verifyEmailIdentity); // user clicks link in email
authRouter.post("/verify-otp", auth.verifyMobile);

/**
 * Login (role-specific wrappers)
 */
authRouter.post("/user/login", makeLoginWrapper("user"));
authRouter.post("/shopowner/login", makeLoginWrapper("shopowner"));
authRouter.post("/admin/login", makeLoginWrapper("admin"));
authRouter.post("/superadmin/login", makeLoginWrapper("superadmin"));

/**
 * Password reset
 */
authRouter.post("/forgot-password", auth.forgotPassword);
authRouter.post("/reset-password/:token", auth.resetPassword);

/**
 * Resend verification
 */
authRouter.post("/resend-otp", auth.resendOtp);
authRouter.post("/resend-email-verification", auth.resendEmailVerification);



export default authRouter;

