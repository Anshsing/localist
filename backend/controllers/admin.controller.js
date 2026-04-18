import Shop from "../models/Shop.model.js";
import Product from "../models/Product.model.js";
import User from "../models/User.model.js";
import { v2 as cloudinary } from "cloudinary";

// ----- SHOP MANAGEMENT -----
export const getPendingShops = async (req, res) => {
  try {
    const shops = await Shop.find({ status: "pending" });
    res.status(200).json({ success: true, shops });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const approveShop = async (req, res) => {
  try {
    const { id } = req.params;
    const shop = await Shop.findByIdAndUpdate(id, { status: "approved" }, { new: true });
    res.status(200).json({ success: true, message: "Shop approved", shop });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const rejectShop = async (req, res) => {
  try {
    const { id } = req.params;
    const shop = await Shop.findByIdAndUpdate(id, { status: "rejected" }, { new: true });
    res.status(200).json({ success: true, message: "Shop rejected", shop });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};



// ----- PRODUCT MANAGEMENT -----
export const getPendingProducts = async (req, res) => {
  try {
    const products = await Product.find({ status: "pending" });
    res.status(200).json({ success: true, products });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// export const approveProduct = async (req, res) => {
//   try {
//     const { id } = req.params;
//     const product = await Product.findByIdAndUpdate(id, { status: "approved" }, { new: true });
//     res.status(200).json({ success: true, message: "Product approved", product });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message });
//   }
// };

export const approveProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    // Ensure admin uploads new images
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Admin must upload modified images to approve product"
      });
    }

    const uploadedImages = [];
    for (const file of req.files) {
      const result = await cloudinary.uploader.upload(file.path, {
        folder: "products", // final approved folder
        resource_type: "image"
      });
      uploadedImages.push(result.secure_url);
    }

    
    product.images = uploadedImages;
    product.pendingImages = [];
    product.status = "approved";

    await product.save();

    res.status(200).json({
      success: true,
      message: "Product approved with admin images",
      product,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};


export const rejectProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findByIdAndUpdate(id, { status: "rejected" }, { new: true });
    res.status(200).json({ success: true, message: "Product rejected", product });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};




// ----- USER MANAGEMENT -----
export const blockUser = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findByIdAndUpdate(id, { isBlocked: true }, { new: true });
    res.status(200).json({ success: true, message: "User blocked", user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const unblockUser = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findByIdAndUpdate(id, { isBlocked: false }, { new: true });
    res.status(200).json({ success: true, message: "User unblocked", user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};


// Block Shop 

export const blockShop = async (req, res) => {
  try {
    const { id } = req.params;
    const shop = await Shop.findByIdAndUpdate(id, { isBlocked: true }, { new: true });

    if (!shop) return res.status(404).json({ success: false, message: "Shop not found" });

    res.status(200).json({ success: true, message: "Shop blocked", shop });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};



// Unblock Shop
export const unblockShop = async (req, res) => {
  try {
    const { id } = req.params;
    const shop = await Shop.findByIdAndUpdate(id, { isBlocked: false }, { new: true });

    if (!shop) return res.status(404).json({ success: false, message: "Shop not found" });

    res.status(200).json({ success: true, message: "Shop unblocked", shop });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};


// Block Product

export const blockProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findByIdAndUpdate(id, { isBlocked: true }, { new: true });

    if (!product) return res.status(404).json({ success: false, message: "Product not found" });

    res.status(200).json({ success: true, message: "Product blocked", product });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};


// Unblock Product
export const unblockProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findByIdAndUpdate(id, { isBlocked: false }, { new: true });

    if (!product) return res.status(404).json({ success: false, message: "Product not found" });

    res.status(200).json({ success: true, message: "Product unblocked", product });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};






// ----- ADMIN MANAGEMENT (Only superadmin can block/unblock admins) -----
export const blockAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    const admin = await User.findById(id);

    if (!admin || admin.role !== "admin") {
      return res.status(404).json({ success: false, message: "Admin not found" });
    }

    admin.isBlocked = true;
    await admin.save();

    res.status(200).json({ success: true, message: "Admin blocked", admin });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const unblockAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    const admin = await User.findById(id);

    if (!admin || admin.role !== "admin") {
      return res.status(404).json({ success: false, message: "Admin not found" });
    }

    admin.isBlocked = false;
    await admin.save();

    res.status(200).json({ success: true, message: "Admin unblocked", admin });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
