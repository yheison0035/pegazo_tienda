import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

// Tests del storefront. Por ahora cubren la lógica pura (precios del checkout),
// que es la parte crítica para que el cliente no tenga errores al comprar.
export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.{js,jsx}"],
  },
});
