import express from "express";
import { upload } from "../configs/multer.js";
import { addShop, getAllShops, getShopById, getNearbyShops , updateShop, deleteShop,getMyShop } from "../controllers/shop.controller.js";
import { protect, restrictTo } from "../middlewares/authMiddleware.js";

const shopRouter = express.Router();

// Add Shop : /api/shop/add (Only logged-in shopowners can add shops)
shopRouter.post("/add", protect, restrictTo(["shopowner", "admin", "superadmin"]), upload.array("images"), addShop);


// Get All Shops : /api/shop/shops
shopRouter.get("/shops", getAllShops);

// Get Nearby Shops : /api/shop/nearby
shopRouter.get("/nearby", getNearbyShops);

// Get Shop By Id : /api/shop/:id
shopRouter.get("/:id", getShopById);

// Update Shop : /api/shop/update/:id
// Shop owner OR admin/superadmin can update
shopRouter.put("/update/:id",protect,restrictTo(["shopowner", "admin", "superadmin"]),updateShop
);


// DELETE /api/shop/delete/:id
// Shop owner OR admin/superadmin can delete
shopRouter.delete("/delete/:id",protect,restrictTo(["shopowner", "admin", "superadmin"]),deleteShop
);

shopRouter.get("/mine", protect,restrictTo(["shopowner", "admin", "superadmin"]), getMyShop);


export default shopRouter;