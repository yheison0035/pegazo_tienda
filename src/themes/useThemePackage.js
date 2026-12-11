"use client";

import { useMemo } from "react";
import { useWebsiteContext } from "@/context/websiteContext";
import { resolveThemePackage } from "./registry";

/**
 * Hook de cliente: devuelve el set de componentes del paquete de tema activo
 * (según `company.themePackage`), con fallback a "default". Usar en las páginas
 * para elegir qué diseño renderizar.
 */
export function useThemePackage() {
  const { website } = useWebsiteContext();
  // Reutilizamos el campo `theme` (el mismo que elige la paleta): su valor
  // elige también el paquete de diseño. Los valores de solo-color existentes
  // (clasico, moderno, …) no están en el registro, así que caen al default.
  const key = website?.company?.theme;
  return useMemo(() => resolveThemePackage(key), [key]);
}
