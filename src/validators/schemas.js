import { z } from "zod";

const phone = z.string().trim().min(7).max(20);
const address = z.object({
  name: z.string().trim().min(2).max(100),
  phone,
  city: z.string().trim().min(2).max(100),
  address: z.string().trim().min(5).max(300),
});

export const registerSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(100),
    email: z
      .string()
      .email()
      .transform((v) => v.toLowerCase()),
    password: z.string().min(8).max(100),
    phone,
  }),
});

export const loginSchema = z.object({
  body: z.object({
    email: z
      .string()
      .email()
      .transform((v) => v.toLowerCase()),
    password: z.string().min(1),
  }),
});

export const shipmentSchema = z.object({
  body: z.object({
    sender: address,
    receiver: address,
    packageDetails: z.object({
      category: z.string().trim().min(2).max(80),
      weightKg: z.coerce.number().positive().max(100),
      deliveryType: z.enum(["Standard", "Express"]),
    }),
    codAmount: z.coerce.number().min(0).optional().default(0),
  }),
});

export const statusSchema = z.object({
  params: z.object({
    id: z.string().regex(/^[a-f\d]{24}$/i, "Invalid shipment ID"),
  }),
  body: z.object({
    status: z.enum([
      "Pending",
      "Picked Up",
      "In Transit",
      "Out for Delivery",
      "Delivered",
      "Cancelled",
    ]),
    note: z.string().trim().max(500).optional().default(""),
  }),
});
export const idParamSchema = z.object({
  params: z.object({ id: z.string().regex(/^[a-f\d]{24}$/i) }),
});
export const riderSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(100),
    phone,
    vehicleType: z.enum(["Bike", "Car", "Van"]).optional(),
  }),
});
export const assignRiderSchema = z.object({
  params: z.object({
    id: z.string().regex(/^[a-f0-9]{24}$/i),
  }),
  body: z.object({
    riderId: z.string().regex(/^[a-f0-9]{24}$/i),
  }),
});
export const codSchema = z.object({
  params: z.object({ id: z.string().regex(/^[a-f\d]{24}$/i) }),
  body: z.object({ codStatus: z.enum(["Collected", "Remitted"]) }),
});
