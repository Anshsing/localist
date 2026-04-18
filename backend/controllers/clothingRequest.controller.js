import { v2 as cloudinary } from "cloudinary";
import ClothingRequest from "../models/ClothingRequest.model.js";

export const addClothes = async (req, res) => {
  try {
    const clothesData = JSON.parse(req.body.clothesData);
    console.log("Parsed clothesData:", clothesData);

    const { description, preferredType, sizeAndGender, shop, requestedBy } = clothesData;

    // Validate required fields
    if (!preferredType || !sizeAndGender) {
      return res.json({ success: false, message: "preferredType and sizeAndGender are required" });
    }

    // Validate image
    if (!req.files || req.files.length === 0) {
      return res.json({ success: false, message: "No images uploaded" });
    }

    // Upload all images to Cloudinary
    const uploadedImages = await Promise.all(
      req.files.map(async (file) => {
        const result = await cloudinary.uploader.upload(file.path, {
          resource_type: "image",
          folder: "clothingRequests"
        });
        return result.secure_url;
      })
    );

    // Save to DB
    const newClothingRequest = await ClothingRequest.create({
      image: uploadedImages, //  store as array
      description,
      preferredType,
      sizeAndGender,
      shop: shop || null, // optional relation
      requestedBy: requestedBy || null // optional relation
    });

    res.json({
      success: true,
      message: "Clothing request added successfully",
      data: newClothingRequest
    });
  } catch (error) {
    console.error("Error in addClothes:", error.message);
    res.json({ success: false, message: error.message });
  }
};


// Get all clothing requests for a specific user
export const getUserClothingRequests = async (req, res) => {
  try {
    const { userId } = req.params;

    const requests = await ClothingRequest.find({ requestedBy: userId })
      .populate("shop", "name location") // optional: populate shop details
      .populate("requestedBy", "name email"); // optional: populate user details

    res.json({
      success: true,
      data: requests,
    });
  } catch (error) {
    console.error("Error in getUserClothingRequests:", error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};





// Cancel a clothing request by ID
export const cancelClothingRequest = async (req, res) => {
  try {
    const { id } = req.params;

    const request = await ClothingRequest.findById(id);
    if (!request) {
      return res.status(404).json({ success: false, message: "Request not found" });
    }

    await request.deleteOne(); // or request.remove()

    res.json({
      success: true,
      message: "Clothing request cancelled successfully",
    });
  } catch (error) {
    console.error("Error in cancelClothingRequest:", error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

