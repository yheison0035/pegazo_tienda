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
function isCloudinaryLogo(logo) {
  return (
    typeof logo === "string" &&
    logo.includes("res.cloudinary.com") &&
    logo.includes("/upload/")
  );
}

function iconUrl(src, size, { maskable = false } = {}) {
  if (!isCloudinaryLogo(src)) return src;

  // En Android el icono se recorta con una MÁSCARA (círculo/squircle). Para
  // "maskable" el fondo debe llenar todo el lienzo y el logo quedar en la "zona
  // segura" central (~62%): así el resultado es un círculo limpio y nunca un
  // rectángulo recortado. Primero encaja el logo pequeño y centrado, luego
  // rellena de blanco hasta el tamaño final.
  const transform = maskable
    ? `c_fit,w_${Math.round(size * 0.62)},h_${Math.round(size * 0.62)},f_png/c_pad,b_white,w_${size},h_${size},g_center`
    : `c_pad,b_white,w_${size},h_${size},f_png`;

  return src.replace("/upload/", `/upload/${transform}/`);
}

// "Screenshot" de marca: el logo centrado sobre fondo blanco en formato de
// pantalla (móvil o escritorio). Enriquece el diálogo de instalación de Chrome.
// Solo con logos de Cloudinary (que permiten generar la imagen al vuelo).
function screenshotUrl(logo, w, h) {
  if (!isCloudinaryLogo(logo)) return null;
  const transform = `c_fit,h_${Math.round(h * 0.28)},f_png/c_pad,b_white,w_${w},h_${h}`;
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

  // Fuente del icono de la app: se prefiere el FAVICON (suele ser un "mark"
  // cuadrado, ideal para un icono) sobre el logo (que a veces es horizontal y
  // se vería rectangular). Si el favicon no es transformable, se usa el logo.
  const logo = getLogo(website); // URL del logo o "/logo.png" de respaldo
  const mark = isCloudinaryLogo(company?.favicon) ? company.favicon : logo;

  const shortcutIcon = [
    { src: iconUrl(mark, 96), sizes: "96x96", type: "image/png" },
  ];

  // Atajos del ícono de la app (mantener pulsado en Android / clic derecho en
  // escritorio). Apuntan a secciones reales de la tienda.
  const shortcuts = [
    {
      name: "Ofertas",
      short_name: "Ofertas",
      url: "/ofertas",
      icons: shortcutIcon,
    },
    {
      name: "Novedades",
      short_name: "Novedades",
      url: "/novedades",
      icons: shortcutIcon,
    },
    {
      name: "Lo más vendido",
      short_name: "Más vendido",
      url: "/mas-vendidos",
      icons: shortcutIcon,
    },
    {
      name: "Mi cuenta",
      short_name: "Mi cuenta",
      url: "/mi-cuenta",
      icons: shortcutIcon,
    },
  ];

  const screenshots = [
    screenshotUrl(mark, 1080, 1920) && {
      src: screenshotUrl(mark, 1080, 1920),
      sizes: "1080x1920",
      type: "image/png",
      form_factor: "narrow",
      label: `${name} — compra online`,
    },
    screenshotUrl(mark, 1920, 1080) && {
      src: screenshotUrl(mark, 1920, 1080),
      sizes: "1920x1080",
      type: "image/png",
      form_factor: "wide",
      label: `${name} — compra online`,
    },
  ].filter(Boolean);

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
    shortcuts,
    screenshots,
    icons: [
      {
        src: iconUrl(mark, 192),
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: iconUrl(mark, 512),
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: iconUrl(mark, 192, { maskable: true }),
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: iconUrl(mark, 512, { maskable: true }),
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
