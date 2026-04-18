// backend/scripts/list-model-indexes.js
import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

// Import models so their schemas are registered
import "../models/User.model.js";
import "../models/Identity.model.js";
// import any other models that might define email/mobile indexes
// import "../models/Another.model.js";

async function run() {
  const mongoUri = process.env.MONGO_URI || process.env.MONGODB_URI;
  if (!mongoUri) {
    console.error("Set MONGO_URI or MONGODB_URI in .env");
    process.exit(1);
  }

  await mongoose.connect(mongoUri);

  console.log("=== Mongoose models and their schema.indexes() ===\n");

  const modelNames = mongoose.modelNames();
  for (const name of modelNames) {
    const model = mongoose.model(name);
    console.log(`Model: ${name}`);
    try {
      const schemaIndexes = model.schema.indexes(); // arrays of [keys, options]
      if (schemaIndexes.length === 0) {
        console.log("  (no schema.index declarations)");
      } else {
        for (const [keys, opts] of schemaIndexes) {
          console.log("  - keys:", JSON.stringify(keys), "opts:", JSON.stringify(opts || {}));
        }
      }
    } catch (err) {
      console.error("  Error reading schema.indexes()", err);
    }
    console.log("");
  }

  await mongoose.disconnect();
  process.exit(0);
}

run().catch(err => { console.error(err); process.exit(1); });
