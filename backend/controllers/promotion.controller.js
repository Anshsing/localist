import Shop from "../models/Shop.model.js"; 
import Promotion from "../models/Promotion.model.js";



// Get Promotions + Premium Shops
export const getPromotionsAndPremiumShops = async (req, res) => {
  try {
    // Fetch all active promotions
    const promotions = await Promotion.find({ active: true }).populate("shop");

    // Fetch all premium shops
    const premiumShops = await Shop.find({ premium: true });

    res.status(200).json({
      success: true,
      promotions,
      premiumShops,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
