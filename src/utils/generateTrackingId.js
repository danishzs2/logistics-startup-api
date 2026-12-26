import crypto from "node:crypto";

export function generateTrackingId() {
  return `TRK-${crypto.randomInt(100000, 999999)}`;
}
