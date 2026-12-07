"use client";

import { isVideoUrl, videoPlayUrl, videoPosterUrl } from "@/utils/media";

// Sección "Cómo se usa": bloques editables (imagen o video + título y texto)
// que el dueño carga desde el CRM (producto estrella). Si el producto no tiene
// bloques, no se renderiza nada (la ficha queda igual que siempre).
export default function ProductUsage({ product }) {
  const blocks = Array.isArray(product?.content?.usage)
    ? product.content.usage.filter((b) => b && b.url)
    : [];

  if (blocks.length === 0) return null;

  return (
    <section className="mt-10 sm:mt-14 bg-white border border-(--border-soft) rounded-2xl p-4 sm:p-6">
      <h3 className="text-lg sm:text-xl font-semibold mb-6">Cómo se usa</h3>

      <div className="space-y-8 sm:space-y-12">
        {blocks.map((b, i) => {
          const isVideo = b.type === "video" || isVideoUrl(b.url);
          // Alterna el lado de la imagen para un ritmo visual tipo landing.
          const reverse = i % 2 === 1;

          return (
            <div
              key={i}
              className={`flex flex-col gap-4 sm:gap-6 sm:items-center ${
                reverse ? "sm:flex-row-reverse" : "sm:flex-row"
              }`}
            >
              <div className="w-full sm:w-1/2 flex-none overflow-hidden rounded-xl border border-(--border-soft) bg-(--bg-soft)">
                {isVideo ? (
                  <video
                    src={videoPlayUrl(b.url)}
                    poster={videoPosterUrl(b.url)}
                    controls
                    playsInline
                    preload="metadata"
                    className="aspect-video w-full object-cover"
                  />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={b.url}
                    alt={b.title || `Uso ${i + 1}`}
                    loading="lazy"
                    className="aspect-video w-full object-cover"
                  />
                )}
              </div>

              <div className="w-full sm:w-1/2 min-w-0">
                {b.title && (
                  <h4 className="text-base sm:text-lg font-semibold text-(--text-primary)">
                    {b.title}
                  </h4>
                )}
                {b.text && (
                  <p className="mt-2 text-sm sm:text-base leading-relaxed text-(--text-secondary) whitespace-pre-line">
                    {b.text}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
