import { notFound } from "next/navigation";
import Link from "next/link";
import {
  fetchFromApi,
  getSiteUrl,
  getWebsiteConfig,
} from "@/lib/website.server";
import { siteName } from "@/lib/seo";
import Container from "@/components/layout/container";
import Footer from "@/components/layout/footer";
import Header from "@/components/layout/header";
import JsonLd from "@/components/seo/jsonLd";

async function loadPosts() {
  const res = await fetchFromApi("/blog/public/posts");
  return res?.data || [];
}

export default async function BlogIndexPage() {
  const [website, posts, siteUrl] = await Promise.all([
    getWebsiteConfig(),
    loadPosts(),
    getSiteUrl(),
  ]);

  // El blog solo existe si la tienda lo activó.
  if (!website?.settings?.blogEnabled) return notFound();

  const name = siteName(website);

  // Datos estructurados: listado de artículos (Blog + ItemList).
  const schema =
    posts.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "Blog",
          name: `Blog de ${name}`,
          url: `${siteUrl}/blog`,
          blogPost: posts.map((p) => ({
            "@type": "BlogPosting",
            headline: p.title,
            url: `${siteUrl}/blog/${p.slug}`,
            ...(p.coverImage ? { image: p.coverImage } : {}),
            ...(p.publishedAt ? { datePublished: p.publishedAt } : {}),
            ...(p.excerpt ? { description: p.excerpt } : {}),
          })),
        }
      : null;

  return (
    <>
      <Header />
      <JsonLd schema={schema} />
      <Container>
        <main className="px-4 py-10 md:pt-49 pt-70">
          <div className="mx-auto w-full max-w-6xl">
            <header className="mb-8">
              <h1 className="text-3xl font-bold text-(--text-primary)">Blog</h1>
              <div className="mt-2 h-1 w-16 rounded-full bg-(--brand-accent)" />
              <p className="mt-3 text-(--text-secondary)">
                Consejos, novedades e ideas de {name}.
              </p>
            </header>

            {posts.length === 0 ? (
              <p className="text-(--text-muted)">
                Todavía no hay artículos publicados. Vuelve pronto.
              </p>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {posts.map((p) => (
                  <PostCard key={p.slug} post={p} />
                ))}
              </div>
            )}
          </div>
        </main>
      </Container>
      <Footer />
    </>
  );
}

function PostCard({ post }) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-(--border-soft) bg-(--bg-page) shadow-sm transition hover:shadow-md"
    >
      <div className="aspect-[16/10] w-full overflow-hidden bg-(--bg-soft)">
        {post.coverImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={post.coverImage}
            alt={post.title}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
            loading="lazy"
          />
        ) : null}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h2 className="line-clamp-2 text-lg font-semibold text-(--text-primary)">
          {post.title}
        </h2>
        {post.excerpt ? (
          <p className="mt-2 line-clamp-3 text-sm text-(--text-secondary)">
            {post.excerpt}
          </p>
        ) : null}
        <span className="mt-4 text-sm font-semibold text-(--brand-accent)">
          Leer más →
        </span>
      </div>
    </Link>
  );
}

export async function generateMetadata() {
  const [siteUrl, website] = await Promise.all([
    getSiteUrl(),
    getWebsiteConfig(),
  ]);

  if (!website?.settings?.blogEnabled) {
    return { title: "Página no encontrada", robots: { index: false } };
  }

  const name = siteName(website);
  const title = `Blog | ${name}`;
  const description = `Consejos, novedades e ideas de ${name}.`;
  const url = `${siteUrl}/blog`;

  return {
    title: "Blog",
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: name,
      locale: "es_CO",
      type: "website",
    },
  };
}
