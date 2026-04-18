

// // backend/scripts/create-indexes.js
// import mongoose from "mongoose";
// import dotenv from "dotenv";
// dotenv.config();

// // adjust import path relative to scripts/ folder
// import User from "../models/User.model.js";

// async function run() {
//   try {
//     await mongoose.connect(process.env.MONGODB_URI);
//     console.log("✅ Connected to DB");

//     // create compound unique index
//     try {
//       await User.collection.createIndex(
//         { email: 1, mobile: 1, role: 1 },
//         { unique: true, name: "unique_email_mobile_role" }
//       );
//       console.log("✅ Created compound unique index: unique_email_mobile_role");
//     } catch (err) {
//       console.error("❌ Failed to create compound index:", err.message);
//     }

//     await mongoose.disconnect();
//     console.log("🔌 Disconnected from DB");
//   } catch (err) {
//     console.error("❌ Error in create-indexes script:", err.message);
//     process.exit(1);
//   }
// }

// run();


// backend/scripts/create-indexes.js
import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

// import models so schemas are registered
import User from "../models/User.model.js";

const MONGO_URI = process.env.MONGODB_URI || process.env.MONGO_URI;

async function run() {
  if (!MONGO_URI) {
    console.error("❌ MONGODB_URI (or MONGO_URI) not set in env");
    process.exit(1);
  }

  try {
    await mongoose.connect(MONGO_URI);
    console.log("✅ Connected to DB");

    // Unique email per role (only when email is a string)
    try {
      await User.collection.createIndex(
        { email: 1, role: 1 },
        {
          unique: true,
          partialFilterExpression: { email: { $type: "string" } },
          name: "unique_email_per_role",
        }
      );
      console.log("✅ Created/ensured index: unique_email_per_role (email + role)");
    } catch (err) {
      console.error("❌ unique_email_per_role failed:", err.message || err);
    }

    // Unique mobile per role (only when mobile is a string)
    try {
      await User.collection.createIndex(
        { mobile: 1, role: 1 },
        {
          unique: true,
          partialFilterExpression: { mobile: { $type: "string" } },
          name: "unique_mobile_per_role",
        }
      );
      console.log("✅ Created/ensured index: unique_mobile_per_role (mobile + role)");
    } catch (err) {
      console.error("❌ unique_mobile_per_role failed:", err.message || err);
    }

    // Show current indexes for verification
    try {
      const indexes = await User.collection.getIndexes({ full: true });
      console.log("Current indexes on users collection:");
      console.log(indexes);
    } catch (idxErr) {
      console.warn("⚠️ Could not list indexes:", idxErr.message || idxErr);
    }

    await mongoose.disconnect();
    console.log("🔌 Disconnected from DB");
    process.exit(0);
  } catch (err) {
    console.error("❌ Error in create-indexes script:", err.message || err);
    try { await mongoose.disconnect(); } catch (_) {}
    process.exit(1);
  }
}

run();
