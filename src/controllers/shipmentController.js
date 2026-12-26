import Shipment from "../models/Shipment.js";
import { calculateShippingPrice } from "../utils/priceCalculator.js";
import { generateTrackingId } from "../utils/generateTrackingId.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const createShipment = asyncHandler(async (req, res) => {
  const { sender, receiver, packageDetails, codAmount = 0 } = req.body;
  let trackingId;
  for (let attempt = 0; attempt < 5; attempt++) {
    trackingId = generateTrackingId();
    if (!(await Shipment.exists({ trackingId }))) break;
    trackingId = null;
  }
  if (!trackingId) throw new AppError("Could not generate a tracking ID. Please retry.", 503);

  const price = calculateShippingPrice(packageDetails);
  const shipment = await Shipment.create({
    trackingId, user: req.user._id, sender, receiver, packageDetails, price,
    codAmount, codStatus: codAmount > 0 ? "Pending" : "Not Required",
    history: [{ status: "Pending", note: "Booking confirmed", timestamp: new Date() }]
  });
  res.status(201).json({ success: true, message: "Shipment booked successfully.", shipment });
});

export const getMyShipments = asyncHandler(async (req, res) => {
  const filter = { user: req.user._id };
  if (req.query.status) filter.status = req.query.status;
  const shipments = await Shipment.find(filter).sort({ createdAt: -1 });
  res.json({ success: true, count: shipments.length, shipments });
});

export const trackShipment = asyncHandler(async (req, res) => {
  const shipment = await Shipment.findOne({ trackingId: req.params.trackingId })
    .select("trackingId status history sender.city receiver.city packageDetails.deliveryType createdAt updatedAt");
  if (!shipment) throw new AppError("Shipment not found.", 404);
  res.json({ success: true, tracking: shipment });
});

export const cancelShipment = asyncHandler(async (req, res) => {
  const shipment = await Shipment.findOne({ _id: req.params.id, user: req.user._id });
  if (!shipment) throw new AppError("Shipment not found.", 404);
  if (shipment.status !== "Pending") throw new AppError("Only Pending shipments can be cancelled.", 400);
  shipment.status = "Cancelled";
  shipment.history.push({ status: "Cancelled", note: "Cancelled by customer" });
  await shipment.save();
  res.json({ success: true, message: "Shipment cancelled.", shipment });
});
