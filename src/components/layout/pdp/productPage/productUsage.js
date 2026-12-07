"use client";

import { isVideoUrl, videoPlayUrl, videoPosterUrl } from "@/utils/media";

// Sección "Cómo se usa": bloques editables (imagen o video + título y texto)
// que el dueño carga desde el CRM (producto estrella). Pensada como las páginas
// de venta: media grande y filas alternadas. Si el producto no tiene bloques,
// no se renderiza nada (la ficha queda igual que siempre).
export default function ProductUsage({ product }) {
  const blocks = Array.isArray(product?.content?.usage)
    ? product.content.usage.filter((b) => b && b.url)
    : [];

  if (blocks.length === 0) return null;

  return (
    <section className="mt-10 sm:mt-14 overflow-hidden rounded-2xl border border-(--border-soft) bg-(--bg-page) p-5 sm:p-8">
      <div className="mb-8 text-center sm:mb-12">
        <h3 className="text-xl sm:text-3xl font-bold text-(--text-primary)">
          Cómo se usa
        </h3>
        <p className="mx-auto mt-2 max-w-xl text-sm sm:text-base text-(--text-muted)">
          Mira de qué forma le sacas el máximo provecho.
        </p>
      </div>

      <div className="space-y-10 sm:space-y-16">
        {blocks.map((b, i) => {
          const isVideo = b.type === "video" || isVideoUrl(b.url);
          // Alterna el lado de la media para un ritmo visual tipo landing.
          const reverse = i % 2 === 1;

          return (
            <div
              key={i}
              className={`flex flex-col gap-5 sm:gap-10 sm:items-center ${
                reverse ? "sm:flex-row-reverse" : "sm:flex-row"
              }`}
            >
              {/* Media grande */}
              <div className="w-full sm:w-1/2 flex-none overflow-hidden rounded-2xl border border-(--border-soft) bg-(--bg-soft) shadow-(--shadow-sm)">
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
                    className="aspect-[4/3] w-full object-cover"
                  />
                )}
              </div>

              {/* Texto */}
              <div className="w-full sm:w-1/2 min-w-0">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-(--brand-accent)/10 text-sm font-bold text-(--brand-accent)">
                  {i + 1}
                </span>
                {b.title && (
                  <h4 className="mt-3 text-lg sm:text-2xl font-semibold text-(--text-primary)">
                    {b.title}
                  </h4>
                )}
                {b.text && (
                  <p className="mt-2 text-sm sm:text-lg leading-relaxed text-(--text-secondary) whitespace-pre-line">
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
