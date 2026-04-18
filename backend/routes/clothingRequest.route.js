import express from "express";
import { upload } from "../configs/multer.js";
import { addClothes , getUserClothingRequests ,cancelClothingRequest  } from "../controllers/clothingRequest.controller.js";

const clothesRouter = express.Router();

// Add new clothing request
clothesRouter.post("/add", upload.array("images"), addClothes);


// List user's requests
clothesRouter.get("/requests/user/:userId", getUserClothingRequests);


// Cancel a request
clothesRouter.delete("/request/:id", cancelClothingRequest);



export default clothesRouter;