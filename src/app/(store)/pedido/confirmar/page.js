import { Suspense } from "react";
import ConfirmClient from "./confirmClient";

// Página a la que llega el cliente desde el enlace del WhatsApp/correo para
// confirmar su pedido (contra entrega). No se indexa.
export const metadata = {
  title: "Confirmar pedido",
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <Suspense fallback={null}>
      <ConfirmClient />
    </Suspense>
  );
}
