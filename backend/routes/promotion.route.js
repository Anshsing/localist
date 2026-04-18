import express from "express";
import { getPromotionsAndPremiumShops } from "../controllers/promotion.controller.js";

const promotionRouter = express.Router();

// GET /api/promotions → returns active promotions + premium shops
promotionRouter.get("/", getPromotionsAndPremiumShops);

export default promotionRouter;
