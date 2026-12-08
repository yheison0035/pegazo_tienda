import CatalogClient from "@/components/layout/catalog/catalogClient";
import JsonLd from "@/components/seo/jsonLd";
import RichHtml from "@/components/ui/richHtml";
import {
  fetchFromApi,
  getSiteUrl,
  getWebsiteConfig,
} from "@/lib/website.server";
import {
  buildBreadcrumbSchema,
  buildItemListSchema,
  categoryKeywords,
  humanize,
  siteDescription,
  siteName,
} from "@/lib/seo";

/** Novedades y ofertas son listados especiales, no categorías del inventario. */
function catalogQuery(category) {
  if (category === "novedades") return "mode=new";
  if (category === "ofertas") return "mode=offers";
  if (category === "mas-vendidos") return "mode=bestsellers";

  return `mode=category&category=${encodeURIComponent(category)}`;
}

function categoryTitle(category) {
  if (category === "novedades") return "Novedades";
  if (category === "ofertas") return "Ofertas";
  if (category === "mas-vendidos") return "Más vendidos";

  return humanize(category);
}

/** El listado se pide en el servidor para que los productos salgan en el HTML. */
async function loadCatalog(category) {
  const response = await fetchFromApi(
    `/ecommerce/catalog?${catalogQuery(category)}`,
  ).catch(() => null);

  return response?.success ? response : null;
}

export default async function CatalogPage(props) {
  const params = await props.params;
  const category = params.category;

  const [siteUrl, catalog] = await Promise.all([
    getSiteUrl(),
    loadCatalog(category),
  ]);

  const name = categoryTitle(category);

  const breadcrumb = buildBreadcrumbSchema(siteUrl, [
    { name, url: `${siteUrl}/${category}` },
  ]);

  const itemList = buildItemListSchema({
    products: catalog?.data,
    category,
    siteUrl,
    name,
  });

  // Texto SEO del componente "categorySeo" (si la plataforma lo habilitó). El
  // body cae a la descripción de la categoría cuando no hay texto SEO extenso.
  const seo = catalog?.category?.seo || null;
  const introText = seo?.intro;
  const bodyHtml = seo?.body || catalog?.category?.description;

  return (
    <>
      <JsonLd schema={breadcrumb} />
      <JsonLd schema={itemList} />

      {/* H1 de la categoría: señal on-page clave para buscadores. Va sr-only
          para no alterar el diseño (las migas ya muestran la categoría). */}
      <h1 className="sr-only">{name}</h1>

      {introText && (
        <div className="mx-auto w-full max-w-[1440px] px-4 pt-4">
          <p className="whitespace-pre-line text-(--text-secondary)">
            {introText}
          </p>
        </div>
      )}

      <CatalogClient category={category} initialCatalog={catalog} />

      {bodyHtml && (
        <div className="mx-auto w-full max-w-[1440px] px-4 pb-10">
          <div className="rounded-2xl border border-(--border-soft) bg-(--bg-page) p-5 text-(--text-secondary) sm:p-6">
            <RichHtml html={bodyHtml} />
          </div>
        </div>
      )}
    </>
  );
}

export async function generateMetadata(props) {
  const params = await props.params;
  const category = params?.category;

  const [siteUrl, website] = await Promise.all([
    getSiteUrl(),
    getWebsiteConfig(),
  ]);

  const name = siteName(website);
  const baseDescription = siteDescription(website);
  const logo = website?.company?.logo;

  if (!category) {
    return {
      title: name,
      description: baseDescription,
      alternates: { canonical: siteUrl },
    };
  }

  const categoryName = categoryTitle(category);
  const url = `${siteUrl}/${category}`;

  // Con el número real de productos la descripción es más útil en resultados.
  const catalog = await loadCatalog(category);
  const total = catalog?.total || 0;

  // Meta título/descripción del componente "categorySeo" (si el dueño los
  // escribió). Tienen prioridad sobre los generados automáticamente.
  const seo = catalog?.category?.seo || null;

  const description = seo?.metaDescription
    ? seo.metaDescription
    : total
      ? `${categoryName} en ${name}: ${total} ${
          total === 1 ? "producto disponible" : "productos disponibles"
        }. ${baseDescription}`
      : `${categoryName} en ${name}. ${baseDescription}`;

  // Si el dueño definió meta título, se usa TAL CUAL (absolute, sin la plantilla
  // "%s | Sitio"); si no, el nombre de la categoría con la plantilla del layout.
  const metaTitle = seo?.metaTitle
    ? { absolute: seo.metaTitle }
    : categoryName;

  return {
    title: metaTitle,
    description,
    keywords: categoryKeywords(website, categoryName),
    alternates: { canonical: url },
    // Categoría sin productos = página pobre: no se indexa (pero se siguen los
    // enlaces). Cuando vuelve a tener stock, se indexa sola.
    ...(total === 0 ? { robots: { index: false, follow: true } } : {}),
    openGraph: {
      title: `${categoryName} | ${name}`,
      description,
      url,
      siteName: name,
      locale: "es_CO",
      type: "website",
      images: logo ? [{ url: logo, alt: name }] : [],
    },
    twitter: {
      card: "summary_large_image",
      title: `${categoryName} | ${name}`,
      description,
      images: logo ? [logo] : [],
    },
  };
}
