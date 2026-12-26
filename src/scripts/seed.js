import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { connectDB } from "../config/db.js";
import User from "../models/User.js";
import Rider from "../models/Rider.js";

async function seed() {
  await connectDB();
  const adminEmail = process.env.ADMIN_EMAIL;
  const customerEmail = process.env.CUSTOMER_EMAIL;
  if (!adminEmail || !process.env.ADMIN_PASSWORD || !customerEmail || !process.env.CUSTOMER_PASSWORD) {
    throw new Error("Set ADMIN_EMAIL, ADMIN_PASSWORD, CUSTOMER_EMAIL and CUSTOMER_PASSWORD in .env first.");
  }

  const adminHash = await bcrypt.hash(process.env.ADMIN_PASSWORD, 12);
  const customerHash = await bcrypt.hash(process.env.CUSTOMER_PASSWORD, 12);
  await User.findOneAndUpdate(
    { email: adminEmail.toLowerCase() },
    { name: process.env.ADMIN_NAME || "Demo Admin", email: adminEmail, password: adminHash,
      phone: process.env.ADMIN_PHONE || "0000000000", role: "admin" },
    { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
  );
  await User.findOneAndUpdate(
    { email: customerEmail.toLowerCase() },
    { name: process.env.CUSTOMER_NAME || "Demo Customer", email: customerEmail, password: customerHash,
      phone: process.env.CUSTOMER_PHONE || "0000000000", role: "customer" },
    { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
  );
  if (!(await Rider.exists({ phone: "03009999999" }))) {
    await Rider.create({ name: "Demo Rider", phone: "03009999999", vehicleType: "Bike" });
  }
  console.log("Seed complete. Demo admin, customer and rider are ready.");
}

seed().catch((error) => { console.error(error); process.exitCode = 1; })
  .finally(async () => mongoose.disconnect());
