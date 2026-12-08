import {
  fetchFromApi,
  getSiteUrl,
  getWebsiteConfig,
} from "@/lib/website.server";
import { siteName, siteDescription } from "@/lib/seo";
import { stripHtml } from "@/utils/sanitizeHtml";

/**
 * Feed de productos para Google Merchant Center (Shopping gratis y Ads).
 *
 * Es un XML (RSS 2.0 con el namespace g:) con todos los productos de la tienda
 * del dominio. El dueño lo registra una sola vez en Merchant Center como feed
 * programado por URL; Google lo re-lee solo y mantiene el catálogo al día.
 */
export const dynamic = "force-dynamic";

const CURRENCY = "COP";

// Escapa texto para XML (los títulos/descripciones pueden traer & < > " ').
function esc(value) {
  return (value ?? "")
    .toString()
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

// Normaliza y recorta un texto (Google limita título y descripción).
function clip(text, max) {
  const t = (text || "").toString().replace(/\s+/g, " ").trim();
  return t.length > max ? `${t.slice(0, max - 1)}…` : t;
}

function money(value) {
  return `${Math.round(Number(value) || 0)} ${CURRENCY}`;
}

function item(product, baseUrl) {
  const link = `${baseUrl}/${product.category}/${product.slug}`;
  const hasBrand = !!product.brand;
  const hasGtin = !!product.gtin;
  const description =
    clip(stripHtml(product.description), 2000) || clip(product.name, 2000);

  const parts = [
    `<g:id>${esc(product.id)}</g:id>`,
    `<g:title>${esc(clip(product.name, 150))}</g:title>`,
    `<g:description>${esc(description)}</g:description>`,
    `<g:link>${esc(link)}</g:link>`,
    product.image ? `<g:image_link>${esc(product.image)}</g:image_link>` : "",
    // Imágenes adicionales (Google admite hasta 10 por producto).
    ...(Array.isArray(product.additionalImages)
      ? product.additionalImages
          .slice(0, 10)
          .map((url) => `<g:additional_image_link>${esc(url)}</g:additional_image_link>`)
      : []),
    `<g:availability>${esc(product.availability)}</g:availability>`,
    `<g:price>${esc(money(product.price))}</g:price>`,
    product.salePrice != null
      ? `<g:sale_price>${esc(money(product.salePrice))}</g:sale_price>`
      : "",
    `<g:condition>new</g:condition>`,
    product.categoryName
      ? `<g:product_type>${esc(product.categoryName)}</g:product_type>`
      : "",
    hasBrand ? `<g:brand>${esc(product.brand)}</g:brand>` : "",
    hasGtin ? `<g:gtin>${esc(product.gtin)}</g:gtin>` : "",
    // Google exige declarar explícitamente si el producto no tiene marca ni GTIN.
    !hasBrand && !hasGtin ? `<g:identifier_exists>no</g:identifier_exists>` : "",
  ];

  return `<item>${parts.filter(Boolean).join("")}</item>`;
}

export async function GET() {
  const [baseUrl, website] = await Promise.all([
    getSiteUrl(),
    getWebsiteConfig(),
  ]);

  const res =
    (await fetchFromApi("/ecommerce/feed/products").catch(() => null)) || null;

  // El backend responde { enabled, items }. Compatibilidad: si llega un array
  // (deploy viejo), se trata como feed habilitado.
  const enabled = Array.isArray(res) ? true : res?.enabled === true;
  const products = Array.isArray(res) ? res : res?.items || [];

  // Componente apagado para este negocio: el feed no existe.
  if (!enabled) {
    return new Response("Not found", { status: 404 });
  }

  const items = (Array.isArray(products) ? products : [])
    .filter((p) => p && p.slug && p.category)
    .map((p) => item(p, baseUrl))
    .join("");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
<channel>
<title>${esc(siteName(website))}</title>
<link>${esc(baseUrl)}</link>
<description>${esc(siteDescription(website))}</description>
${items}
</channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
