import Shop from "../models/Shop.model.js";
import Product from "../models/Product.model.js";
import mongoose from "mongoose";

// =================== IMPRESSIONS ===================

// Increment Shop impressions
export const incrementShopImpression = async (req, res) => {
  try {
    await Shop.updateMany({}, { $inc: { impressions: 1 } });
    res.json({ success: true, message: "Shop impressions incremented" });
  } catch (error) {
    console.error("Error in incrementShopImpression:", error.message);
    res.json({ success: false, message: error.message });
  }
};

// Increment Product impressions
export const incrementProductImpression = async (req, res) => {
  try {
    await Product.updateMany({}, { $inc: { impressions: 1 } });
    res.json({ success: true, message: "Product impressions incremented" });
  } catch (error) {
    console.error("Error in incrementProductImpression:", error.message);
    res.json({ success: false, message: error.message });
  }
};

// =================== CLICKS ===================

// Increment Shop click
export const incrementShopClick = async (req, res) => {
  try {
    const { shopId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(shopId)) {
      return res.json({ success: false, message: "Invalid shopId" });
    }

    const shop = await Shop.findByIdAndUpdate(
      shopId,
      { $inc: { clicks: 1 } },
      { new: true }
    );

    if (!shop) {
      return res.json({ success: false, message: "Shop not found" });
    }

    res.json({ success: true, message: "Shop click incremented", data: shop });
  } catch (error) {
    console.error("Error in incrementShopClick:", error.message);
    res.json({ success: false, message: error.message });
  }
};

// Increment Product click
export const incrementProductClick = async (req, res) => {
  try {
    const { productId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.json({ success: false, message: "Invalid productId" });
    }

    const product = await Product.findByIdAndUpdate(
      productId,
      { $inc: { clicks: 1 } },
      { new: true }
    );

    if (!product) {
      return res.json({ success: false, message: "Product not found" });
    }

    res.json({ success: true, message: "Product click incremented", data: product });
  } catch (error) {
    console.error("Error in incrementProductClick:", error.message);
    res.json({ success: false, message: error.message });
  }
};
