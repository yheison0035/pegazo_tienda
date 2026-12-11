"use client";

import { useEffect, useMemo, useState } from "react";
import { useWebsiteContext } from "@/context/websiteContext";
import { resolveThemePackage } from "./registry";

/**
 * Hook de cliente: devuelve el set de componentes del paquete de tema activo,
 * con fallback a "default".
 *
 * - El paquete real sale de `company.themePackage` (campo de pago: solo lo
 *   activa la plataforma tras la compra).
 * - Modo vista previa: `?themePreview=<id>` fuerza un paquete SIN guardarlo,
 *   para la "tienda demo" de un tema. No persiste; al quitar el parámetro,
 *   vuelve al paquete real.
 */
export function useThemePackage() {
  const { website } = useWebsiteContext();
  const saved = website?.company?.themePackage;

  const [preview, setPreview] = useState(null);
  useEffect(() => {
    if (typeof window === "undefined") return;
    const p = new URLSearchParams(window.location.search).get("themePreview");
    setPreview(p || null);
  }, []);

  const key = preview || saved;
  return useMemo(() => resolveThemePackage(key), [key]);
}
