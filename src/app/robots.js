import { getSiteUrl } from "@/lib/website.server";

export const dynamic = "force-dynamic";

export default async function robots() {
  const baseUrl = await getSiteUrl();

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/api/",
          // Páginas transaccionales / privadas (sin valor para buscadores).
          "/checkout",
          "/mi-cuenta",
          "/editar",
          "/restablecer",
          // Resultados de búsqueda y filtros: generan URLs duplicadas/pobres.
          // Se bloquean para concentrar la fuerza SEO en categorías y fichas.
          "/*?*buscar=",
          "/*?*colors=",
          "/*?*brands=",
          "/*?*sort=",
          "/*?*page=",
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
