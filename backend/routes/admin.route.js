import express from "express";
import { upload } from "../configs/multer.js";
import * as adminController from "../controllers/admin.controller.js";
import { protect, restrictTo } from "../middlewares/authMiddleware.js";


const adminRouter = express.Router();

// Only admin/superadmin can access
adminRouter.use(protect);
adminRouter.use(restrictTo("admin", "superadmin"));



// ----- ADMIN Blocking (superadmin only) -----
adminRouter.put("/admin/:id/block", restrictTo("superadmin"), adminController.blockAdmin);
adminRouter.put("/admin/:id/unblock", restrictTo("superadmin"), adminController.unblockAdmin);



// ----- SHOP -----
adminRouter.get("/shops/pending", adminController.getPendingShops);
adminRouter.put("/shop/:id/approve", adminController.approveShop);
adminRouter.put("/shop/:id/reject", adminController.rejectShop);

// ----- PRODUCT -----
adminRouter.get("/products/pending", adminController.getPendingProducts);
adminRouter.put("/product/:id/approve", upload.array("images", 5), adminController.approveProduct);
adminRouter.put("/product/:id/reject", adminController.rejectProduct);

// ----- USER -----
adminRouter.put("/user/:id/block", adminController.blockUser);
adminRouter.put("/user/:id/unblock", adminController.unblockUser);


//-----Shop Blocking -----
adminRouter.put("/shop/:id/block", adminController.blockShop);
adminRouter.put("/shop/:id/unblock", adminController.unblockShop);


//-----Product Blocking -----
adminRouter.put("/product/:id/block", adminController.blockProduct);
adminRouter.put("/product/:id/unblock", adminController.unblockProduct);






export default adminRouter;
    