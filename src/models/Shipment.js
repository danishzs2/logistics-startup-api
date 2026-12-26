import mongoose from "mongoose";

const addressSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  phone: { type: String, required: true, trim: true },
  city: { type: String, required: true, trim: true },
  address: { type: String, required: true, trim: true }
}, { _id: false });

const historySchema = new mongoose.Schema({
  status: { type: String, required: true },
  note: { type: String, default: "" },
  timestamp: { type: Date, default: Date.now }
}, { _id: false });

const shipmentSchema = new mongoose.Schema({
  trackingId: { type: String, required: true, unique: true, index: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  sender: { type: addressSchema, required: true },
  receiver: { type: addressSchema, required: true },
  packageDetails: {
    category: { type: String, required: true, trim: true },
    weightKg: { type: Number, required: true, min: 0.1, max: 100 },
    deliveryType: { type: String, enum: ["Standard", "Express"], required: true }
  },
  price: { type: Number, required: true, min: 0 },
  status: {
    type: String,
    enum: ["Pending", "Picked Up", "In Transit", "Out for Delivery", "Delivered", "Cancelled"],
    default: "Pending",
    index: true
  },
  history: { type: [historySchema], default: [] },
  rider: { type: mongoose.Schema.Types.ObjectId, ref: "Rider", default: null },
  codAmount: { type: Number, default: 0, min: 0 },
  codStatus: { type: String, enum: ["Not Required", "Pending", "Collected", "Remitted"], default: "Not Required" }
}, { timestamps: true });

shipmentSchema.index({ trackingId: 1 }, { unique: true });
shipmentSchema.index({ status: 1, createdAt: -1 });

export default mongoose.model("Shipment", shipmentSchema);
