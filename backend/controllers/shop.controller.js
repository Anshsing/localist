import { v2 as cloudinary } from "cloudinary";
import Shop from "../models/Shop.model.js";
import Product from "../models/Product.model.js";
import fs from 'fs/promises'; 


// ---------------------------- Add Shop ----------------------------

// controllers/shop.controller.js
export const addShop = async (req, res) => {
  try {
    // Debugging — you can remove these logs later
    console.log('content-type:', req.headers['content-type']);
    console.log('req.body keys:', Object.keys(req.body || {}));
    console.log('req.files length:', Array.isArray(req.files) ? req.files.length : 0);

    // 1) safe parse shopData
    let shopData = req.body.shopData;
    if (!shopData) {
      return res.status(400).json({ success: false, message: "Missing 'shopData' in form-data (Text JSON)." });
    }
    if (typeof shopData === 'string') {
      try {
        shopData = JSON.parse(shopData);
      } catch (err) {
        return res.status(400).json({ success: false, message: 'Invalid JSON in shopData', details: err.message });
      }
    }

    // 2) validate required fields
    if (!shopData.shopName) {
      return res.status(400).json({ success: false, message: 'shopName is required' });
    }
    if (!shopData.description || (typeof shopData.description === 'string' && !shopData.description.trim())) {
      return res.status(400).json({ success: false, message: 'description is required (string or array)' });
    }
    if (!Array.isArray(shopData.description)) shopData.description = [String(shopData.description)];

    // 3) validate coordinates at shopData.location.coordinates
    const coordsRaw = shopData?.location?.coordinates;
    if (!coordsRaw || !Array.isArray(coordsRaw) || coordsRaw.length !== 2) {
      return res.status(400).json({
        success: false,
        message: 'location.coordinates is required and must be an array of 2 values: [lng, lat]'
      });
    }
    const lng = parseFloat(coordsRaw[0]);
    const lat = parseFloat(coordsRaw[1]);
    if (Number.isNaN(lng) || Number.isNaN(lat)) {
      return res.status(400).json({ success: false, message: 'location.coordinates must be numeric values or numeric strings' });
    }

    // 4) files (upload.array('images') -> req.files is array)
    const files = Array.isArray(req.files) ? req.files : [];
    if (!files.length) {
      return res.status(400).json({ success: false, message: 'No images uploaded. Use form-data key "images" as File(s).' });
    }

    // 5) upload files to Cloudinary (expects disk storage -> file.path)
    const imagesUrl = await Promise.all(
      files.map(async (file) => {
        if (!file.path) throw new Error('Uploaded file missing path (multer storage misconfigured).');

        let result;
        try {
          // upload to Cloudinary - optional: set folder to 'shops'
          result = await cloudinary.uploader.upload(file.path, { resource_type: 'image', folder: 'shops' });
          return result.secure_url;
        } finally {
          // always attempt to remove the temp file, upload success or failure
          try {
            await fs.unlink(file.path);
          } catch (unlinkErr) {
            console.warn('Failed to delete temp upload file:', file.path, unlinkErr?.message || unlinkErr);
          }
        }
      })
    );

    // 6) owner from req.user (protect middleware) or shopData.owner fallback
    const ownerId = req.user?._id || shopData.owner;
    if (!ownerId) {
      return res.status(400).json({ success: false, message: 'owner is required (authenticate or include owner in shopData)' });
    }

    // 7) build and create shop
    const newShop = await Shop.create({
      shopName: shopData.shopName,
      description: shopData.description,
      categories: Array.isArray(shopData.categories)
        ? shopData.categories
        : (shopData.categories ? String(shopData.categories).split(',').map(s => s.trim()) : []),
      amenities: shopData.amenities || {},
      opening: shopData.opening,
      closing: shopData.closing,
      image: imagesUrl,
      address: (typeof shopData.address === 'object' ? shopData.address : { street: shopData.address }),
      location: { type: 'Point', coordinates: [lng, lat] },
      owner: ownerId,
      status: 'pending',
    });

    return res.status(201).json({ success: true, message: 'Shop Added Successfully', data: newShop });
  } catch (error) {
    console.error('Error in addShop:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};


// ---------------------------- Get All Shops ----------------------------
export const getAllShops = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    let filter = {};

    if (req.query.categories) {
      filter.categories = {
        $in: req.query.categories
          .split(",")
          .map((c) => new RegExp(`^${c}$`, "i")),
      };
    }
    if (req.query.premium) {
      filter.premium = req.query.premium === "true";
    }
    if (req.query.status) {
      filter.status = req.query.status;
    }

    const total = await Shop.countDocuments(filter);

    const shops = await Shop.find(filter)
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: shops.length,
      total,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      data: shops,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ---------------------------- Get Shop By Id ----------------------------
export const getShopById = async (req, res) => {
  try {
    const shopId = req.params.id;
    const includeProducts = req.query.includeProducts === "true";

    const shop = await Shop.findById(shopId);
    if (!shop) {
      return res
        .status(404)
        .json({ success: false, message: "Shop not found" });
    }

    let products = [];
    if (includeProducts) {
      products = await Product.find({ shop: shopId });
    }

    res.json({
      success: true,
      data: {
        ...shop.toObject(),
        products: includeProducts ? products : undefined,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ---------------------------- Get Nearby Shops ----------------------------
export const getNearbyShops = async (req, res) => {
  try {
    const { lat, lng, radius = 3000 } = req.query;

    if (!lat || !lng) {
      return res.status(400).json({
        success: false,
        message: "Latitude and Longitude are required",
      });
    }

    const shops = await Shop.find({
      location: {
        $near: {
          $geometry: {
            type: "Point",
            coordinates: [parseFloat(lng), parseFloat(lat)],
          },
          $maxDistance: parseInt(radius),
        },
      },
    });

    res.json({ success: true, count: shops.length, data: shops });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// ---------------------------- Update Shop ----------------------------
export const updateShop = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const shop = await Shop.findById(id);
    if (!shop) {
      return res
        .status(404)
        .json({ success: false, message: "Shop not found" });
    }

    // Check ownership (only owner OR admin/superadmin can update)
    if (
      req.user.role === "shopowner" &&
      shop.owner.toString() !== req.user._id.toString()
    ) {
      return res
        .status(403)
        .json({ success: false, message: "You are not the owner of this shop" });
    }

    // Handle nested address updates
    if (
      updates.street ||
      updates.area ||
      updates.city ||
      updates.state ||
      updates.pincode
    ) {
      updates.address = {
        street: updates.street || shop.address.street,
        area: updates.area || shop.address.area,
        city: updates.city || shop.address.city,
        state: updates.state || shop.address.state,
        pincode: updates.pincode || shop.address.pincode,
      };
      delete updates.street;
      delete updates.area;
      delete updates.city;
      delete updates.state;
      delete updates.pincode;
    }

    const updatedShop = await Shop.findByIdAndUpdate(id, { $set: updates }, { new: true });

    res.status(200).json({
      success: true,
      message: "Shop updated successfully",
      data: updatedShop,
    });
  } catch (error) {
    console.error("Error updating shop:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// ---------------------------- Delete Shop ----------------------------
export const deleteShop = async (req, res) => {
  try {
    const { id } = req.params;

    const shop = await Shop.findById(id);
    if (!shop) {
      return res
        .status(404)
        .json({ success: false, message: "Shop not found" });
    }

    // Check ownership (only owner OR admin/superadmin can delete)
    if (
      req.user.role === "shopowner" &&
      shop.owner.toString() !== req.user._id.toString()
    ) {
      return res
        .status(403)
        .json({ success: false, message: "You are not the owner of this shop" });
    }

    await Shop.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: "Shop deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting shop:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

export const getMyShop=async (req, res) => {
  const shop = await Shop.find({ owner: req.user._id });
  if (!shop) {
    return res.status(404).json({ success: false, message: "No shop found for this user" });
  }
  res.json({ success: true, data: shop });
}
