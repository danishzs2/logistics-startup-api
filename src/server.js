import "dotenv/config";
import app from "./app.js";
import { connectDB } from "./config/db.js";

const port = process.env.PORT || 4000;

try {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error("JWT_SECRET must be set and contain at least 32 characters.");
  }
  await connectDB();
  app.listen(port, () => console.log(`API listening on port ${port}`));
} catch (error) {
  console.error("Failed to start server:", error.message);
  process.exit(1);
}
