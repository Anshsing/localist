import jwt from "jsonwebtoken";
import User from "../models/User.model.js";




export const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[0] === 'Bearer'
      ? authHeader.split(' ')[1]
      : undefined;

    if (!token) {
      console.log('❌ No token provided');
      return res.status(401).json({ error: 'Token missing' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log('✅ Decoded token:', decoded);

    // FIX: use decoded.id, not decoded._id
    const user = await User.findById(decoded.id).select('+password');
    if (!user) {
      console.log('❌ No user found for token id:', decoded.id);
      return res.status(401).json({ error: 'Invalid token' });
    }

    req.user = user;
    next();
  } catch (err) {
    console.log('❌ Token verification error:', err.message);
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
};





/**
 * Middleware to restrict access to specific roles.
 * Example: restrictTo(["admin", "superadmin"])
 */
export const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: "Access denied" });
    }
    next();
  };
};


