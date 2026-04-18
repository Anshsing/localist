import express from "express";
import { upload } from "../configs/multer.js"; 
import { uploadProduct, getProductsByShop, searchProducts, updateProduct, deleteProduct } from "../controllers/product.controller.js";
import { protect, restrictTo } from "../middlewares/authMiddleware.js"; 

const productRouter = express.Router();

// ➕ Upload Product : /api/products/add (Only logged-in shopowners can add products)
productRouter.post("/add", protect, restrictTo(["shopowner"]), upload.array("images"), uploadProduct); 

// 📦 Get Products by Shop : 
// Example: /api/products/shop/:shopId?minPrice=10&maxPrice=100&size=M
productRouter.get("/shop/:shopId", getProductsByShop);  

// 🔍 Search Products : /api/products/search
// Example: /api/products/search?query=shirt&minPrice=10&maxPrice=100&size=M&gender
productRouter.get("/search", searchProducts);


// ✏️ Update Product : /api/products/update/:id
// Only shop owner or admin can update
productRouter.put("/update/:id", protect, restrictTo(["shopowner", "admin"]), updateProduct); 


// 🗑️ Delete Product : /api/products/delete/:id
// Only shop owner or admin can delete
productRouter.delete("/delete/:id", protect, restrictTo(["shopowner", "admin"]), deleteProduct); 

export default productRouter;

