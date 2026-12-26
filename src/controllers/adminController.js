import Shipment from "../models/Shipment.js";
import Rider from "../models/Rider.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const getStats = asyncHandler(async (req, res) => {
  const [statusCounts, revenue] = await Promise.all([
    Shipment.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    Shipment.aggregate([{ $match: { status: "Delivered" } }, { $group: { _id: null, total: { $sum: "$price" } } }])
  ]);
  const counts = Object.fromEntries(statusCounts.map((item) => [item._id, item.count]));
  const total = statusCounts.reduce((sum, item) => sum + item.count, 0);
  res.json({ success: true, stats: {
    total, pending: counts.Pending || 0, inTransit: counts["In Transit"] || 0,
    delivered: counts.Delivered || 0, revenue: revenue[0]?.total || 0, byStatus: counts
  } });
});

export const getAllShipments = asyncHandler(async (req, res) => {
  const { status, search, page = 1, limit = 10 } = req.query;
  const filter = {};
  if (status) filter.status = status;
  if (search) {
    const regex = new RegExp(search.replace(/[.*+?^${}()|[\\]\\\\]/g, "\\\\$&"), "i");
    filter.$or = [{ trackingId: regex }, { "sender.name": regex }, { "receiver.name": regex }];
  }
  const pageNum = Math.max(1, Number(page));
  const limitNum = Math.min(100, Math.max(1, Number(limit)));
  const [shipments, total] = await Promise.all([
    Shipment.find(filter).populate("user", "name email").populate("rider", "name phone vehicleType")
      .sort({ createdAt: -1 }).skip((pageNum - 1) * limitNum).limit(limitNum),
    Shipment.countDocuments(filter)
  ]);
  res.json({ success: true, pagination: { total, page: pageNum, limit: limitNum, pages: Math.ceil(total / limitNum) }, shipments });
});

export const updateShipmentStatus = asyncHandler(async (req, res) => {
  const shipment = await Shipment.findById(req.params.id);
  if (!shipment) throw new AppError("Shipment not found.", 404);
  if (shipment.status === "Cancelled" || shipment.status === "Delivered") {
    throw new AppError(`A ${shipment.status} shipment cannot be updated.`, 400);
  }
  shipment.status = req.body.status;
  shipment.history.push({ status: req.body.status, note: req.body.note || "Status updated by admin" });
  await shipment.save();
  res.json({ success: true, message: "Shipment status updated.", shipment });
});

export const deleteShipment = asyncHandler(async (req, res) => {
  const shipment = await Shipment.findByIdAndDelete(req.params.id);
  if (!shipment) throw new AppError("Shipment not found.", 404);
  res.json({ success: true, message: "Shipment deleted." });
});

export const createRider = asyncHandler(async (req, res) => {
  const rider = await Rider.create(req.body);
  res.status(201).json({ success: true, rider });
});

export const getRiders = asyncHandler(async (req, res) => {
  const riders = await Rider.find().sort({ createdAt: -1 });
  res.json({ success: true, count: riders.length, riders });
});

export const assignRider = asyncHandler(async (req, res) => {
  const [shipment, rider] = await Promise.all([
    Shipment.findById(req.params.id), Rider.findById(req.body.riderId)
  ]);
  if (!shipment) throw new AppError("Shipment not found.", 404);
  if (!rider || !rider.active) throw new AppError("Active rider not found.", 404);
  shipment.rider = rider._id;
  shipment.history.push({ status: shipment.status, note: `Assigned to rider ${rider.name}` });
  await shipment.save();
  await shipment.populate("rider", "name phone vehicleType");
  res.json({ success: true, message: "Rider assigned.", shipment });
});

export const updateCodStatus = asyncHandler(async (req, res) => {
  const shipment = await Shipment.findById(req.params.id);
  if (!shipment) throw new AppError("Shipment not found.", 404);
  if (shipment.codAmount <= 0) throw new AppError("This shipment has no Cash on Delivery amount.", 400);
  if (req.body.codStatus === "Remitted" && shipment.codStatus !== "Collected") {
    throw new AppError("COD must be collected before it can be remitted.", 400);
  }
  shipment.codStatus = req.body.codStatus;
  shipment.history.push({ status: shipment.status, note: `COD payment marked ${req.body.codStatus}` });
  await shipment.save();
  res.json({ success: true, message: "COD status updated.", shipment });
});
