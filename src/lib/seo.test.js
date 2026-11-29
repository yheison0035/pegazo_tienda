import { describe, it, expect } from "vitest";
import {
  locationKeywords,
  siteKeywords,
  categoryKeywords,
  productKeywords,
  storeH1,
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
