import express from 'express';
import { updateProfile,getLoggedInUser } from '../controllers/user.controller.js';
import { protect } from '../middlewares/authMiddleware.js';

const userRouter = express.Router();
userRouter.get("/me", protect, getLoggedInUser);
userRouter.patch('/update-profile', protect, updateProfile);

export default userRouter;
