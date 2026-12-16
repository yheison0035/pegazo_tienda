import { notFound } from "next/navigation";
import Link from "next/link";
import {
  fetchFromApi,
  getSiteUrl,
  getWebsiteConfig,
} from "@/lib/website.server";
import { siteName, buildBreadcrumbSchema } from "@/lib/seo";
import Container from "@/components/layout/container";
import Footer from "@/components/layout/footer";
import Header from "@/components/layout/header";
import RichHtml from "@/components/ui/richHtml";
import JsonLd from "@/components/seo/jsonLd";

async function loadPost(slug) {
  const res = await fetchFromApi(`/blog/public/posts/${encodeURIComponent(slug)}`);
  return res?.data || null;
}

function formatDate(value) {
  if (!value) return "";
  try {
    return new Date(value).toLocaleDateString("es-CO", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  } catch {
    return "";
  }
}

export default async function BlogPostPage({ params }) {
  const { slug } = await params;
  const [website, post, siteUrl] = await Promise.all([
    getWebsiteConfig(),
    loadPost(slug),
    getSiteUrl(),
  ]);

  if (!website?.settings?.blogEnabled || !post) return notFound();

  const name = siteName(website);
  const url = `${siteUrl}/blog/${post.slug}`;

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    url,
    mainEntityOfPage: url,
    ...(post.coverImage ? { image: post.coverImage } : {}),
    ...(post.excerpt ? { description: post.excerpt } : {}),
    ...(post.publishedAt
      ? { datePublished: post.publishedAt, dateModified: post.publishedAt }
      : {}),
    publisher: { "@type": "Organization", name },
    author: { "@type": "Organization", name },
  };

  const breadcrumb = buildBreadcrumbSchema(siteUrl, [
    { name: "Blog", url: `${siteUrl}/blog` },
    { name: post.title, url },
  ]);

  return (
    <>
      <Header />
      <JsonLd schema={articleSchema} />
      <JsonLd schema={breadcrumb} />
      <Container>
        <main className="px-4 py-10 md:pt-49 pt-70">
          <article className="mx-auto w-full max-w-3xl">
            <nav className="mb-6 text-sm text-(--text-muted)">
              <Link href="/blog" className="hover:text-(--brand-accent)">
                ← Volver al blog
              </Link>
            </nav>

            <h1 className="text-3xl font-bold leading-tight text-(--text-primary) sm:text-4xl">
              {post.title}
            </h1>
            {post.publishedAt ? (
              <p className="mt-3 text-sm text-(--text-muted)">
                {formatDate(post.publishedAt)}
              </p>
            ) : null}
            <div className="mt-3 h-1 w-16 rounded-full bg-(--brand-accent)" />

            {post.coverImage ? (
              <div className="mt-6 overflow-hidden rounded-2xl bg-(--bg-soft)">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={post.coverImage}
                  alt={post.title}
                  className="max-h-[480px] w-full object-cover"
                />
              </div>
            ) : null}

            {post.excerpt ? (
              <p className="mt-6 text-lg text-(--text-secondary)">
                {post.excerpt}
              </p>
            ) : null}

            {post.content ? (
              <div className="mt-6 text-(--text-secondary)">
                <RichHtml html={post.content} />
              </div>
            ) : null}
          </article>
        </main>
      </Container>
      <Footer />
    </>
  );
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const [siteUrl, website, post] = await Promise.all([
    getSiteUrl(),
    getWebsiteConfig(),
    loadPost(slug),
  ]);

  if (!website?.settings?.blogEnabled || !post) {
    return { title: "Página no encontrada", robots: { index: false } };
  }

  const name = siteName(website);
  const title = post.metaTitle || post.title;
  const description =
    post.metaDescription ||
    post.excerpt ||
    `${post.title} — Blog de ${name}.`;
  const url = `${siteUrl}/blog/${post.slug}`;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: `${title} | ${name}`,
      description,
      url,
      siteName: name,
      locale: "es_CO",
      type: "article",
      ...(post.coverImage ? { images: [{ url: post.coverImage }] } : {}),
    },
  };
}
