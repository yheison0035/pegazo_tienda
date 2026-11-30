"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import ProductImage from "@/components/ui/productImage";
import FavoriteButton from "@/components/ui/favoriteButton";
import { isOutOfStock } from "@/utils/stock";

// Resalta en el nombre la parte que coincide con lo buscado (como ML).
function highlight(name, term) {
  const t = String(term || "").trim();
  if (!t) return name;
  const i = name.toLowerCase().indexOf(t.toLowerCase());
  if (i === -1) return name;
  return (
    <>
      {name.slice(0, i)}
      <mark className="bg-transparent font-bold text-(--brand-accent)">
        {name.slice(i, i + t.length)}
      </mark>
      {name.slice(i + t.length)}
    </>
  );
}

// Fila de resultado del buscador: limpia y 100% clickeable (lleva al producto).
export default function SearchItem({ product, term, active, onHover, onPick }) {
  const soldOut = isOutOfStock(product);
  const ref = useRef(null);

  // Cuando se marca con el teclado, se asegura de quedar visible en la lista.
  useEffect(() => {
    if (active) ref.current?.scrollIntoView({ block: "nearest" });
  }, [active]);

  return (
    <Link
      ref={ref}
      href={`/${product.category}/${product.slug}`}
      prefetch
      onClick={() => onPick?.(product.name)}
      onMouseEnter={onHover}
      aria-selected={active || undefined}
      className={`group flex items-center gap-4 border-b border-(--border-soft) px-4 py-3 transition last:border-0 ${
        active ? "bg-(--bg-soft)" : "hover:bg-(--bg-soft)"
      }`}
    >
      {/* Imagen */}
      <div className="relative h-16 w-16 flex-none overflow-hidden rounded-lg border border-(--border-soft) bg-(--bg-page)">
        <ProductImage
          product={product}
          className={`h-full w-full object-contain p-1.5 transition group-hover:scale-105 ${
            soldOut ? "opacity-45 grayscale" : ""
          }`}
        />
        {soldOut && (
          <span className="absolute inset-x-0 bottom-0 bg-(--text-muted)/90 py-0.5 text-center text-[9px] font-bold uppercase text-white">
            Agotado
          </span>
        )}
      </div>

      {/* Info */}
      <div className="min-w-0 flex-1">
        <h3 className="line-clamp-1 text-sm font-medium text-(--text-primary) transition group-hover:text-(--brand-accent)">
          {highlight(product.name, term)}
        </h3>
        {product.brand && (
          <p className="line-clamp-1 text-xs text-(--text-muted)">
            {product.brand}
          </p>
        )}
        <div className="mt-1 flex flex-wrap items-center gap-2">
          {product.oldPrice && product.oldPrice > product.price && (
            <span className="text-xs text-(--text-muted) line-through">
              ${product.oldPrice.toLocaleString()}
            </span>
          )}
          <span className="text-base font-bold text-(--text-primary)">
            ${product.price.toLocaleString()}
          </span>
          {product.discount > 0 && (
            <span className="rounded bg-(--success) px-1.5 py-0.5 text-[11px] font-bold text-white">
              {product.discount}% OFF
            </span>
          )}
        </div>
      </div>

      {/* Favorito */}
      <FavoriteButton product={product} variant="plain" />

      {/* Flecha */}
      <span className="flex-none text-(--text-muted) transition group-hover:translate-x-0.5 group-hover:text-(--brand-accent)">
        →
      </span>
    </Link>
  );
}
