import mongoose from "mongoose";
import { v2 as cloudinary } from "cloudinary";
import Product from "../models/Product.model.js"; 
import Shop from "../models/Shop.model.js";      
import fs from 'fs/promises';

// ➕ Shop Owner Uploads Product (Pending)
export const uploadProduct = async (req, res) => {
  try {
     console.log(req.body)
     const shopDoc = await Shop.findOne({ owner: req.user._id });
     if (!shopDoc) {
      return res.status(404).json({ success: false, message: "No shop found for this user. Create a shop first." });
    }
    const productData = JSON.parse(req.body.productData);
     
    const { productName, price, size, gender, availableCount } = productData;

    if (!productName || !price || !size || !gender || !availableCount) {
      return res.json({ success: false, message: "Required fields missing" });
    }

    // const shopExists = await Shop.findById(shop);
    // if (!shopExists) return res.json({ success: false, message: "Invalid shop ID" });

    if (!req.files || req.files.length === 0) {
      return res.json({ success: false, message: "No images uploaded" });
    }

    const uploadedImages = [];
    for (const file of req.files) {
      const result = await cloudinary.uploader.upload(file.path, {
        resource_type: "image",
        folder: "products_pending", // folder for pending uploads
      });
      uploadedImages.push(result.secure_url);
    }

   
    const newProduct = await Product.create({
      productName,
      price,
      size,
      gender,
      pendingImages: uploadedImages, // store as pending
      shop: shopDoc._id,
      availableCount,
      status: "pending", // initially pending
    });

    res.json({ success: true, message: "Product uploaded and pending admin approval", data: newProduct });
  } catch (error) {
    console.error("Upload error:", error.message);
    res.json({ success: false, message: error.message });
  }
};



// 📦 Get Products by Shop
export const getProductsByShop = async (req, res) => {
  try {
    const { shopId } = req.params;
    const { minPrice, maxPrice, size, gender } = req.query;

    if (!shopId || !mongoose.Types.ObjectId.isValid(shopId)) {
      return res.status(400).json({ success: false, message: "Invalid Shop ID" });
    }

    const shopExists = await Shop.findById(shopId); // check shop
    if (!shopExists) return res.status(404).json({ success: false, message: "Shop not found" });

    let filter = { shop: shopId }; // build filter
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }
    if (size) filter.size = new RegExp(`^${size}$`, "i");
    if (gender) filter.gender = new RegExp(`^${gender}$`, "i");

    const products = await Product.find(filter).populate("shop"); // fetch products
    res.status(200).json({ success: true, count: products.length, data: products });
  } catch (error) {
    console.error("Fetch error:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

//Api --http://localhost:5000/api/products/search?minPrice=1000&maxPrice=3000
// 🔍 Search Products
export const searchProducts = async (req, res) => {
  try {
    const { q, gender, minPrice, maxPrice } = req.query;
    let filter = {}; // build filter

    if (q) filter.productName = { $regex: q, $options: "i" };
    if (gender) filter.gender = new RegExp(`^${gender}$`, "i");
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    const products = await Product.find(filter).populate("shop"); // fetch products
    res.status(200).json({ success: true, count: products.length, data: products });
  } catch (error) {
    console.error("Search error:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// ✏️ Update Product
export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    const userId = req.user.id; // current user

    const product = await Product.findById(id).populate("shop"); // find product
    if (!product) return res.status(404).json({ success: false, message: "Product not found" });

    if (req.user.role === "shopowner" && product.shop.owner.toString() !== userId) {
      return res.status(403).json({ success: false, message: "Not authorized" });
    }

    const updatedProduct = await Product.findByIdAndUpdate(id, updates, { new: true }); // update
    res.status(200).json({ success: true, message: "Product updated", data: updatedProduct });
  } catch (error) {
    console.error("Update error:", error.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// 🗑️ Delete Product
export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id; // current user

    const product = await Product.findById(id).populate("shop"); // find product
    if (!product) return res.status(404).json({ success: false, message: "Product not found" });

    if (req.user.role === "shopowner" && product.shop.owner.toString() !== userId) {
      return res.status(403).json({ success: false, message: "Not authorized" });
    }

    await Product.findByIdAndDelete(id); // delete product
    res.status(200).json({ success: true, message: "Product deleted" });
  } catch (error) {
    console.error("Delete error:", error.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};




