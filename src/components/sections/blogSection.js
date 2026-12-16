"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Band from "@/components/layout/sectionBand";
import { getBlogPosts } from "@/lib/utils/api/routes/blog";

// Bloque "Del blog" del inicio: muestra los últimos artículos publicados.
// Solo aparece si la tienda tiene el blog activado (blogEnabled) y hay artículos.
export default function BlogSection() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { data } = await getBlogPosts();
        if (active) setPosts(Array.isArray(data) ? data.slice(0, 3) : []);
      } catch {
        if (active) setPosts([]);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  if (!loading && posts.length === 0) return null;

  return (
    <Band bg="page">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-(--text-primary)">
            Del blog
          </h2>
          <p className="mt-1 text-sm text-(--text-secondary)">
            Consejos, novedades e ideas
          </p>
        </div>
        <Link
          href="/blog"
          className="shrink-0 text-sm font-semibold text-(--brand-accent) hover:underline"
        >
          Ver todo
        </Link>
      </div>

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-72 animate-pulse rounded-2xl bg-(--bg-soft)"
            />
          ))}
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((p) => (
            <BlogCard key={p.slug} post={p} />
          ))}
        </div>
      )}
    </Band>
  );
}

function BlogCard({ post }) {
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
        <h3 className="line-clamp-2 text-lg font-semibold text-(--text-primary)">
          {post.title}
        </h3>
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
