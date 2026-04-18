import connectCloudinary from './configs/cloudinary.js';
import cors from 'cors';
import express from "express";
import dotenv from "dotenv";  
import connectDB from "./configs/db.js";
import cookieParser from "cookie-parser";
import authRouter from "./routes/auth.route.js";
import userRouter from "./routes/user.route.js";
import shopRouter from './routes/shop.route.js';
import productRouter from './routes/product.route.js';
import clothesRouter from './routes/clothingRequest.route.js';
import promotionRouter from './routes/promotion.route.js';
import adminRouter from './routes/admin.route.js';
import analyticsRouter from "./routes/analytics.routes.js";
import reservationRouter from './routes/reservation.route.js';
import { initSocket } from './socket.js';
import expireWorker from './workers/expireReservation.js';
dotenv.config();

await connectDB();
await connectCloudinary();
const app = express();
const port = process.env.PORT || 5000;

// //  Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true })); // add this
app.use(cors());
app.use(cookieParser());

//auth routes
app.use("/api/auth", authRouter);
app.use("/api/user", userRouter);
app.use("/api/admin", adminRouter);

//shop routes
app.use("/api/shop", shopRouter);
//product routes
app.use("/api/products", productRouter);

//clothing request routes
app.use("/api/clothes", clothesRouter);

//Promotion routes
app.use("/api/promotions", promotionRouter); 

// add Reservation
app.use('/api/reservations', reservationRouter);


// analytics routes
app.use("/api/analytics", analyticsRouter);


app.get("/", (req, res) => res.send("API is Working "));


// Start Server
const server=app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});

// initialize socket.io
initSocket(server);

// start expiry worker
expireWorker.start();