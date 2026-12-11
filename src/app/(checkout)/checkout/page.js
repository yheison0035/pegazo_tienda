"use client";

import { useThemePackage } from "@/themes/useThemePackage";

// El cuerpo del checkout vive en el paquete de tema activo (default = diseño
// actual). Así un tema puede traer su propio checkout sin duplicar la lógica de
// pago, que sigue en los contextos/hooks compartidos.
export default function CheckoutPage() {
  const T = useThemePackage();
  const Checkout = T.CheckoutView;
  return <Checkout />;
}
