/**
 * Registro de paquetes de tema.
 *
 * Es un objeto estático (importable en servidor y cliente) que mapea la clave
 * del paquete -> su set de componentes. Para añadir un tema: impórtalo aquí y
 * agrégalo a PACKAGES.
 *
 * Ver `src/themes/contract.md`.
 */

import defaultTheme from "./default";

const PACKAGES = {
  default: defaultTheme,
  // neon: neonTheme,
  // minimal: minimalTheme,
  // ...
};

export const DEFAULT_PACKAGE = "default";

export const AVAILABLE_PACKAGES = Object.keys(PACKAGES);

/**
 * Devuelve el set de componentes del paquete pedido, con los slots faltantes
 * rellenados desde el paquete default (así un tema puede ser parcial).
 */
export function resolveThemePackage(key) {
  const pkg = (key && PACKAGES[key]) || PACKAGES[DEFAULT_PACKAGE];
  if (pkg === PACKAGES[DEFAULT_PACKAGE]) return pkg;
  return { ...PACKAGES[DEFAULT_PACKAGE], ...pkg };
}
