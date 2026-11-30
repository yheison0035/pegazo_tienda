"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ClockIcon,
  XMarkIcon,
  FireIcon,
  TagIcon,
  SparklesIcon,
  Squares2X2Icon,
} from "@heroicons/react/24/outline";
import useSections from "@/lib/utils/api/hooks/useSections";
import useCategories from "@/lib/utils/api/hooks/useCategories";
import { mapSearchProduct } from "@/utils/mapSearchProduct";
import SearchItem from "./searchItem";

// Caché a nivel de módulo: los datos del panel (categorías y secciones) no
// cambian entre aperturas, así evitamos volver a pedirlos cada vez que el
// cliente enfoca el buscador.
let CACHE = null;

// Panel que se muestra al ENFOCAR el buscador sin haber escrito (como Mercado
// Libre): búsquedas recientes, categorías y lo más buscado / ofertas /
// novedades. Al escribir, SearchBar oculta este panel y muestra resultados.
export default function SearchPanel({
  onPickTerm,
  onClose,
  recent,
  onRemoveRecent,
  onClearRecent,
  embedded = false,
}) {
  const { getBestSellers, getOffers, getNews } = useSections();
  const { getCategories } = useCategories();
  const [data, setData] = useState(CACHE);

  useEffect(() => {
    if (CACHE) return;
    let alive = true;
    (async () => {
      const safe = async (fn) => {
        try {
          const r = await fn();
          return Array.isArray(r?.data) ? r.data : [];
        } catch {
          return [];
        }
      };
      const [categories, best, offers, news] = await Promise.all([
        safe(getCategories),
        safe(getBestSellers),
        safe(getOffers),
        safe(getNews),
      ]);
      const payload = { categories, best, offers, news };
      CACHE = payload;
      if (alive) setData(payload);
    })();
    return () => {
      alive = false;
    };
  }, [getBestSellers, getOffers, getNews, getCategories]);

  const categories = (data?.categories || []).slice(0, 8);
  const best = (data?.best || []).slice(0, 4);
  const offers = (data?.offers || []).slice(0, 4);
  const news = (data?.news || []).slice(0, 4);

  const wrap = embedded
    ? "w-full rounded-2xl border border-(--border-soft) bg-(--bg-page)"
    : "absolute top-full z-999 mt-2 max-h-[75vh] w-full overflow-y-auto rounded-2xl border border-(--border-soft) bg-(--bg-page) shadow-(--shadow-lg)";

  return (
    <div className={wrap}>
      {/* Búsquedas recientes */}
      {recent.length > 0 && (
        <section className="px-4 pt-4">
          <div className="mb-2 flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-(--text-muted)">
              <ClockIcon className="h-4 w-4" />
              Búsquedas recientes
            </span>
            <button
              type="button"
              onClick={onClearRecent}
              className="text-xs font-medium text-(--text-muted) transition hover:text-(--danger) cursor-pointer"
            >
              Borrar
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {recent.map((term) => (
              <span
                key={term}
                className="group flex items-center gap-1 rounded-full border border-(--border-soft) bg-(--bg-soft) py-1 pl-3 pr-1.5 text-sm text-(--text-secondary)"
              >
                <button
                  type="button"
                  onClick={() => onPickTerm(term)}
                  className="transition hover:text-(--brand-accent) cursor-pointer"
                >
                  {term}
                </button>
                <button
                  type="button"
                  onClick={() => onRemoveRecent(term)}
                  aria-label={`Quitar ${term}`}
                  className="rounded-full p-0.5 text-(--text-muted) transition hover:bg-(--danger)/10 hover:text-(--danger) cursor-pointer"
                >
                  <XMarkIcon className="h-3.5 w-3.5" />
                </button>
              </span>
            ))}
          </div>
        </section>
      )}

      {/* Categorías */}
      {categories.length > 0 && (
        <section className="px-4 pt-4">
          <span className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-(--text-muted)">
            <Squares2X2Icon className="h-4 w-4" />
            Explora categorías
          </span>
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <Link
                key={c.id ?? c.slug}
                href={`/${c.slug}`}
                onClick={onClose}
                className="rounded-full border border-(--border-soft) px-3 py-1 text-sm text-(--text-secondary) transition hover:border-(--brand-accent) hover:text-(--brand-accent)"
              >
                {c.name}
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Lo más buscado */}
      <PanelSection
        title="Lo más buscado"
        href="/mas-vendidos"
        icon={<FireIcon className="h-4 w-4 text-(--cta-primary)" />}
        items={best}
        onClose={onClose}
      />
      {/* Ofertas */}
      <PanelSection
        title="Ofertas"
        href="/ofertas"
        icon={<TagIcon className="h-4 w-4 text-(--success)" />}
        items={offers}
        onClose={onClose}
      />
      {/* Novedades */}
      <PanelSection
        title="Novedades"
        href="/novedades"
        icon={<SparklesIcon className="h-4 w-4 text-(--brand-accent)" />}
        items={news}
        onClose={onClose}
      />

      <div className="h-2" />
    </div>
  );
}

function PanelSection({ title, href, icon, items, onClose }) {
  if (!items || items.length === 0) return null;
  return (
    <section className="mt-4 border-t border-(--border-soft) pt-3">
      <div className="mb-1 flex items-center justify-between px-4">
        <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-(--text-muted)">
          {icon}
          {title}
        </span>
        <Link
          href={href}
          onClick={onClose}
          className="text-xs font-semibold text-(--brand-accent) transition hover:underline"
        >
          Ver todos
        </Link>
      </div>
      <div>
        {items.map((p) => (
          <div key={p.id} onClick={onClose}>
            <SearchItem product={mapSearchProduct(p)} />
          </div>
        ))}
      </div>
    </section>
  );
}
