import { describe, it, expect } from "vitest";
import { unslugify } from "./unslugify";
import { humanize } from "@/lib/seo";

describe("unslugify", () => {
  it("respeta tildes y ñ al poner mayúsculas", () => {
    expect(unslugify("Hidrolavadora Portátil Inalámbrica")).toBe("Hidrolavadora Portátil Inalámbrica");
    expect(unslugify("hidrolavadora-portátil-inalámbrica")).toBe("Hidrolavadora Portátil Inalámbrica");
    expect(unslugify("ÚTILES DE BAÑO")).toBe("Útiles De Baño");
  });
  it("devuelve vacío sin texto", () => {
    expect(unslugify("")).toBe("");
    expect(unslugify(undefined)).toBe("");
  });
});

describe("humanize", () => {
  it("convierte el slug sin romper tildes", () => {
    expect(humanize("belleza-mujer")).toBe("Belleza Mujer");
    expect(humanize("cocina-eléctrica")).toBe("Cocina Eléctrica");
  });
});
