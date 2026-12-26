import { Router } from "express";
import { createShipment, getMyShipments, trackShipment, cancelShipment } from "../controllers/shipmentController.js";
import { protect } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validate.js";
import { shipmentSchema, idParamSchema } from "../validators/schemas.js";

const router = Router();
router.get("/track/:trackingId", trackShipment);
router.post("/", protect, validate(shipmentSchema), createShipment);
router.get("/my-shipments", protect, getMyShipments);
router.patch("/:id/cancel", protect, validate(idParamSchema), cancelShipment);
export default router;
