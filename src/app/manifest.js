import { getWebsiteConfig } from "@/lib/website.server";
import { getTheme } from "@/styles/themes";
import { siteName, siteDescription } from "@/lib/seo";
import { getLogo } from "@/lib/website";

// El manifest es DINÁMICO por dominio: la misma app sirve a varias empresas y
// cada una instala su propia PWA (su nombre, sus colores y su logo). Por eso se
// resuelve en cada petición leyendo la cabecera de host (getWebsiteConfig).
export const dynamic = "force-dynamic";

// Genera una URL de icono cuadrado a partir del logo. Si el logo está en
// Cloudinary, usa sus transformaciones para obtener un PNG cuadrado con fondo
// blanco del tamaño pedido (y, para "maskable", con zona segura de ~10%). Si no
// es de Cloudinary, devuelve el logo tal cual.
function iconUrl(logo, size, { maskable = false } = {}) {
  const isCloudinary =
    typeof logo === "string" &&
    logo.includes("res.cloudinary.com") &&
    logo.includes("/upload/");

  if (!isCloudinary) return logo;

  const transform = maskable
    ? // Primero encaja el logo en el ~80% y luego rellena hasta el tamaño final
      // → deja un margen de seguridad para las máscaras de Android.
      `c_pad,b_white,w_${Math.round(size * 0.8)},h_${Math.round(size * 0.8)},f_png/c_pad,b_white,w_${size},h_${size}`
    : `c_pad,b_white,w_${size},h_${size},f_png`;

  return logo.replace("/upload/", `/upload/${transform}/`);
}

export default async function manifest() {
  const website = await getWebsiteConfig();
  const company = website?.company;

  const name = siteName(website);
  const short =
    company?.websiteName?.trim() ||
    company?.name?.trim() ||
    name;
  const shortName = short.length > 12 ? short.slice(0, 12).trim() : short;

  const theme = getTheme(company?.theme);
  const themeColor =
    company?.primaryColor || theme.tokens["--brand-primary"] || "#111111";

  const logo = getLogo(website); // URL del logo o "/logo.png" de respaldo

  return {
    name,
    short_name: shortName,
    description: siteDescription(website),
    id: "/",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#ffffff",
    theme_color: themeColor,
    lang: "es-CO",
    dir: "ltr",
    categories: ["shopping"],
    icons: [
      {
        src: iconUrl(logo, 192),
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: iconUrl(logo, 512),
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: iconUrl(logo, 512, { maskable: true }),
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
