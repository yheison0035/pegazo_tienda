"use client";

import { useThemePackage } from "./useThemePackage";

/**
 * Renderiza un slot del paquete de tema activo. Pensado para páginas de
 * servidor (categoría, ficha), que no pueden usar hooks: le pasan el nombre del
 * slot y sus props, y este componente cliente resuelve el paquete desde el
 * contexto y renderiza el componente correspondiente.
 *
 *   <ThemeSlot slot="CategoryView" category={category} initialCatalog={catalog} />
 */
export default function ThemeSlot({ slot, ...props }) {
  const T = useThemePackage();
  const Comp = T[slot];
  if (!Comp) return null;
  return <Comp {...props} />;
}
