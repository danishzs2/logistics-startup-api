export function calculateShippingPrice({ weightKg, deliveryType }) {
  const base = Number(process.env.BASE_SHIPPING_PRICE ?? 250);
  const perKg = Number(process.env.PRICE_PER_KG ?? 80);
  const expressMultiplier = Number(process.env.EXPRESS_MULTIPLIER ?? 1.5);
  const standardPrice = base + (weightKg * perKg);
  return Math.round(deliveryType === "Express" ? standardPrice * expressMultiplier : standardPrice);
}
