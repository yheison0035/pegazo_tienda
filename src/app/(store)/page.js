"use client";

import { useWebsiteContext } from "@/context/websiteContext";
import { storeH1 } from "@/lib/seo";
import { useThemePackage } from "@/themes/useThemePackage";

export default function Home() {
  const { website } = useWebsiteContext();
  // El diseño sale del paquete de tema activo (default = diseño actual).
  const T = useThemePackage();

  return (
    <>
      {/* H1 de la home (nombre + tipo de negocio): va sr-only para no alterar el
          diseño del hero, pero da a buscadores la señal on-page principal. */}
      <h1 className="sr-only">{storeH1(website)}</h1>
      <T.Header />
      <T.Home />
      <T.Footer />
    </>
  );
}
