import { Router } from "express";
import {
  getStats, getAllShipments, updateShipmentStatus, deleteShipment,
  createRider, getRiders, assignRider, updateCodStatus
} from "../controllers/adminController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validate.js";
import { statusSchema, idParamSchema, riderSchema, assignRiderSchema, codSchema } from "../validators/schemas.js";

const router = Router();
router.use(protect, authorize("admin"));
router.get("/stats", getStats);
router.get("/shipments", getAllShipments);
router.patch("/shipments/:id/status", validate(statusSchema), updateShipmentStatus);
router.delete("/shipments/:id", validate(idParamSchema), deleteShipment);
router.post("/riders", validate(riderSchema), createRider);
router.get("/riders", getRiders);
router.patch("/shipments/:id/assign-rider", validate(assignRiderSchema), assignRider);
router.patch("/shipments/:id/cod", validate(codSchema), updateCodStatus);
export default router;
