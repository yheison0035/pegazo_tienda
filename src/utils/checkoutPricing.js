// Matemática del checkout en un único lugar (fuente de verdad del FRONT para
// mostrar; el backend recalcula y manda el total final). Lo usan el contexto del
// checkout y el resumen para no duplicar fórmulas ni descuadrarse.

// Acota el % de descuento a [0,100].
export function clampPercent(percent) {
  const n = Number(percent) || 0;
  return Math.max(0, Math.min(100, n));
}

// Descuento (en pesos) por pagar en línea: % del subtotal, redondeado. Solo
// aplica cuando el método es "online"; en contra entrega es 0.
export function onlineDiscountAmount(subtotal, paymentMethod, percent) {
  const pct = clampPercent(percent);
  if (paymentMethod !== "online" || pct <= 0) return 0;
  const base = Math.max(0, Number(subtotal) || 0);
  return Math.round((base * pct) / 100);
}

// Totales del checkout:
//   - shippingCost: 0 si el envío está incluido en el precio; si no, el que venga.
//   - discountAmount: descuento por pago en línea.
//   - total: subtotal + envío − descuento (nunca negativo).
export function checkoutTotals({
  subtotal = 0,
  shippingCost = 0,
  shippingIncluded = false,
  paymentMethod = "online",
  discountPercent = 0,
}) {
  const sub = Math.max(0, Number(subtotal) || 0);
  const ship = shippingIncluded ? 0 : Math.max(0, Number(shippingCost) || 0);
  const discountAmount = onlineDiscountAmount(sub, paymentMethod, discountPercent);
  const total = Math.max(0, sub + ship - discountAmount);
  return { subtotal: sub, shippingCost: ship, discountAmount, total };
}
