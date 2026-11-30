"use client";

import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import { mapSearchProduct } from "@/utils/mapSearchProduct";
import SearchItem from "./searchItem";

export default function SearchResults({
  results,
  loading,
  searched,
  term,
  activeIndex = -1,
  onHoverItem,
  onPick,
}) {
  const shown = results.slice(0, 8);
  const more = results.length - shown.length;

  return (
    <div className="absolute top-full z-999 mt-2 w-full overflow-hidden rounded-2xl border border-(--border-soft) bg-(--bg-page) shadow-(--shadow-lg)">
      <div className="flex items-center justify-between border-b border-(--border-soft) bg-(--bg-soft) px-4 py-2.5">
        <span className="text-xs font-semibold uppercase tracking-wide text-(--text-muted)">
          Productos
        </span>
        {results.length > 0 && (
          <span className="rounded-full bg-(--bg-page) px-2 py-0.5 text-xs font-medium text-(--text-secondary)">
            {results.length} {results.length === 1 ? "resultado" : "resultados"}
          </span>
        )}
      </div>

      {/* Buscando… (sólo mientras aún no hay respuesta) */}
      {loading && results.length === 0 && !searched && (
        <div className="space-y-3 px-4 py-4">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex items-center gap-4">
              <div className="h-16 w-16 flex-none animate-pulse rounded-lg bg-(--bg-soft)" />
              <div className="flex-1 space-y-2">
                <div className="h-3 w-3/4 animate-pulse rounded bg-(--bg-soft)" />
                <div className="h-3 w-1/3 animate-pulse rounded bg-(--bg-soft)" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Sin resultados */}
      {searched && results.length === 0 && (
        <div className="flex flex-col items-center gap-2 px-4 py-8 text-center">
          <MagnifyingGlassIcon className="h-8 w-8 text-(--text-muted)" />
          <p className="text-sm font-medium text-(--text-primary)">
            No encontramos “{term}”
          </p>
          <p className="text-xs text-(--text-muted)">
            Revisa la ortografía o prueba con otra palabra.
          </p>
        </div>
      )}

      {/* Resultados */}
      {results.length > 0 && (
        <div className="max-h-[70vh] overflow-y-auto">
          {shown.map((product, i) => (
            <SearchItem
              key={product.id}
              product={mapSearchProduct(product)}
              term={term}
              active={i === activeIndex}
              onHover={() => onHoverItem?.(i)}
              onPick={onPick}
            />
          ))}
        </div>
      )}

      {more > 0 && (
        <div className="border-t border-(--border-soft) bg-(--bg-soft) px-4 py-2.5 text-center text-xs text-(--text-muted)">
          Escribe más para afinar tu búsqueda ({more} más)
        </div>
      )}
    </div>
  );
}
