import { describe, it, expect } from "vitest";
import {
  locationKeywords,
  siteKeywords,
  categoryKeywords,
  productKeywords,
  storeH1,
  buildProductSchema,
} from "./seo";

const website = (over = {}) => ({
  company: { name: "Europeatv Store", type: "ECOMMERCE", ...(over.company || {}) },
  settings: { ...(over.settings || {}) },
});

describe("seo · keywords de ubicación", () => {
  it("usa ciudad y departamento del local si existen", () => {
    const w = website({
      settings: { ecommerceLocal: { city: "Bogotá", department: "Cundinamarca" } },
    });
    expect(locationKeywords(w)).toEqual(["Bogotá", "Cundinamarca"]);
  });

  it("sin local no hay keywords de ubicación", () => {
    expect(locationKeywords(website())).toEqual([]);
  });

  it("no duplica ciudad y departamento iguales", () => {
    const w = website({
      settings: { ecommerceLocal: { city: "Medellín", department: "Medellín" } },
    });
    expect(locationKeywords(w)).toEqual(["Medellín"]);
  });
});

describe("seo · keywords del sitio (home)", () => {
  it("incluye vertical + nombre + ubicación, sin duplicados", () => {
    const w = website({
      settings: { ecommerceLocal: { city: "Cali", department: "Valle" } },
    });
    const kw = siteKeywords(w);
    expect(kw).toContain("ecommerce");
    expect(kw).toContain("Europeatv Store");
    expect(kw).toContain("Cali");
    // Sin duplicados (case-insensitive).
    const lower = kw.map((k) => k.toLowerCase());
    expect(new Set(lower).size).toBe(lower.length);
  });
});

describe("seo · keywords de categoría", () => {
  it("arma long-tail con intención de compra y ubicación", () => {
    const w = website({
      settings: { ecommerceLocal: { city: "Bogotá", department: "Cundinamarca" } },
    });
    const kw = categoryKeywords(w, "Televisores");
    expect(kw).toContain("Televisores");
    expect(kw).toContain("comprar televisores");
    expect(kw).toContain("televisores online");
    expect(kw).toContain("Televisores Bogotá");
    expect(kw).toContain("Europeatv Store");
  });

  it("sin categoría cae a vertical + negocio", () => {
    const kw = categoryKeywords(website(), "");
    expect(kw).toContain("Europeatv Store");
    expect(kw.length).toBeGreaterThan(0);
  });
});

describe("seo · keywords de producto", () => {
  it("incluye nombre, marca, categoría e intención de compra", () => {
    const w = website();
    const kw = productKeywords(w, {
      product: { name: "Smart TV 50", brand: "Samsung" },
      category: "televisores",
    });
    expect(kw).toContain("Smart TV 50");
    expect(kw).toContain("comprar smart tv 50");
    expect(kw).toContain("Samsung");
    expect(kw).toContain("Televisores");
  });

  it("funciona sin marca ni categoría", () => {
    const kw = productKeywords(website(), { product: { name: "Audífonos X" } });
    expect(kw).toContain("Audífonos X");
    expect(kw).toContain("comprar audífonos x");
  });
});

describe("seo · H1 de la home", () => {
  it("combina nombre y vertical", () => {
    expect(storeH1(website())).toBe("Europeatv Store · Tienda online");
  });

  it("sin website usa un nombre genérico", () => {
    expect(storeH1(undefined)).toBe("Tienda online");
  });
});

describe("seo · schema de producto (rich snippets)", () => {
  const product = {
    id: 42,
    name: "Smart TV 50",
    slug: "smart-tv-50",
    price: 1500000,
    images: ["https://cdn/x.jpg"],
    brand: "Samsung",
    colors: [{ stock: 3 }],
  };
  const args = (over = {}) => ({
    product,
    category: "televisores",
    siteUrl: "https://tienda.co",
    website: website(over),
    ...over.args,
  });

  it("incluye marca, categoría humanizada, precio y disponibilidad", () => {
    const s = buildProductSchema(args());
    expect(s["@type"]).toBe("Product");
    expect(s.brand).toEqual({ "@type": "Brand", name: "Samsung" });
    expect(s.category).toBe("Televisores");
    expect(s.offers.price).toBe(1500000);
    expect(s.offers.availability).toBe("https://schema.org/InStock");
  });

  it("declara envío gratis SOLO si el precio incluye el envío", () => {
    const withIncluded = buildProductSchema(
      args({ company: { storeShipping: { shippingIncluded: true } } }),
    );
    expect(withIncluded.offers.shippingDetails?.shippingRate?.value).toBe(0);

    const withoutIncluded = buildProductSchema(args());
    expect(withoutIncluded.offers.shippingDetails).toBeUndefined();
  });

  it("incluye política de devolución (retracto 5 días por defecto)", () => {
    const s = buildProductSchema(args());
    expect(s.offers.hasMerchantReturnPolicy.merchantReturnDays).toBe(5);
    expect(s.offers.hasMerchantReturnPolicy.applicableCountry).toBe("CO");
  });

  it("respeta el plazo de devolución configurado por el dueño", () => {
    const s = buildProductSchema(args({ settings: { returnDays: 30 } }));
    expect(s.offers.hasMerchantReturnPolicy.merchantReturnDays).toBe(30);
  });

  it("marca agotado cuando no hay stock", () => {
    const s = buildProductSchema({
      ...args(),
      product: { ...product, colors: [{ stock: 0 }] },
    });
    expect(s.offers.availability).toBe("https://schema.org/OutOfStock");
  });
});
