import mongoose from "mongoose";

const riderSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  phone: { type: String, required: true, trim: true },
  vehicleType: { type: String, enum: ["Bike", "Car", "Van"], default: "Bike" },
  active: { type: Boolean, default: true }
}, { timestamps: true });

export default mongoose.model("Rider", riderSchema);
