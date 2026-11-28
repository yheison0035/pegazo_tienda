import { describe, it, expect } from "vitest";
import {
  clampPercent,
  onlineDiscountAmount,
  checkoutTotals,
} from "./checkoutPricing";

describe("checkoutPricing · descuento por pago en línea", () => {
  it("aplica el % al subtotal solo cuando el pago es en línea", () => {
    expect(onlineDiscountAmount(100000, "online", 5)).toBe(5000);
    expect(onlineDiscountAmount(100000, "cod", 5)).toBe(0);
  });

  it("sin % no hay descuento", () => {
    expect(onlineDiscountAmount(100000, "online", 0)).toBe(0);
    expect(onlineDiscountAmount(100000, "online", undefined)).toBe(0);
  });

  it("redondea a pesos", () => {
    expect(onlineDiscountAmount(99999, "online", 5)).toBe(5000);
  });

  it("clampPercent acota a [0,100]", () => {
    expect(clampPercent(-10)).toBe(0);
    expect(clampPercent(150)).toBe(100);
    expect(clampPercent(5)).toBe(5);
  });
});

describe("checkoutPricing · totales del checkout", () => {
  it("envío normal + contra entrega: total = subtotal + envío (sin descuento)", () => {
    const r = checkoutTotals({
      subtotal: 100000,
      shippingCost: 12000,
      shippingIncluded: false,
      paymentMethod: "cod",
      discountPercent: 5,
    });
    expect(r).toEqual({
      subtotal: 100000,
      shippingCost: 12000,
      discountAmount: 0,
      total: 112000,
    });
  });

  it("envío incluido: no se cobra envío", () => {
    const r = checkoutTotals({
      subtotal: 100000,
      shippingCost: 12000, // se ignora
      shippingIncluded: true,
      paymentMethod: "cod",
      discountPercent: 0,
    });
    expect(r.shippingCost).toBe(0);
    expect(r.total).toBe(100000);
  });

  it("pago en línea + envío incluido: total = subtotal − 5%", () => {
    const r = checkoutTotals({
      subtotal: 100000,
      shippingCost: 12000,
      shippingIncluded: true,
      paymentMethod: "online",
      discountPercent: 5,
    });
    expect(r.discountAmount).toBe(5000);
    expect(r.total).toBe(95000);
  });

  it("pago en línea + envío cobrado: total = subtotal + envío − descuento", () => {
    const r = checkoutTotals({
      subtotal: 100000,
      shippingCost: 12000,
      shippingIncluded: false,
      paymentMethod: "online",
      discountPercent: 5,
    });
    expect(r.discountAmount).toBe(5000);
    expect(r.total).toBe(107000); // 100000 + 12000 - 5000
  });

  it("el total nunca es negativo", () => {
    const r = checkoutTotals({
      subtotal: 1000,
      shippingCost: 0,
      shippingIncluded: false,
      paymentMethod: "online",
      discountPercent: 100,
    });
    expect(r.total).toBe(0);
  });
});
