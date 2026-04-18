import express from "express";
import {
  incrementShopImpression,
  incrementProductImpression,
  incrementShopClick,
  incrementProductClick,
} from "../controllers/analytics.controller.js";

const router = express.Router();

// Impressions
router.post("/shops/impression", incrementShopImpression);
router.post("/products/impression", incrementProductImpression);

// Clicks
router.post("/shops/:shopId/click", incrementShopClick);
router.post("/products/:productId/click", incrementProductClick);

export default router;
