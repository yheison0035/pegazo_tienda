"use client";

import { useThemePackage } from "@/themes/useThemePackage";

// El cuerpo de "Mi cuenta" vive en el paquete de tema activo (default = diseño
// actual). Un tema puede traer su propia cuenta; la lógica (sesión, pedidos,
// favoritos, direcciones) sigue en los contextos/hooks compartidos.
export default function MiCuentaPage() {
  const T = useThemePackage();
  const Account = T.AccountView;
  return <Account />;
}
