"use client";

import { useRouter } from "next/navigation";
import { slugifyCategory } from "@/utils/slugify";
import { useNav } from "@/context/navigationContext";
import {
  Squares2X2Icon,
  SparklesIcon,
  ScissorsIcon,
  FaceSmileIcon,
  FireIcon,
  TrophyIcon,
  WrenchScrewdriverIcon,
  CloudIcon,
  PuzzlePieceIcon,
  VideoCameraIcon,
  HeartIcon,
  TvIcon,
} from "@heroicons/react/24/outline";

/**
 * Mapa de iconos por nombre de categoría
 * (usa exactamente los mismos nombres que vienen del backend)
 */
const CATEGORY_ICON_MAP = {
  ASEO: SparklesIcon,
  BARBERIA: ScissorsIcon,
  "BELLEZA MUJER": FaceSmileIcon,
  COCINA: FireIcon,
  DEPORTES: TrophyIcon,
  HERRAMIENTAS: WrenchScrewdriverIcon,
  HUMIFICADORES: CloudIcon,
  JUGUETERIA: PuzzlePieceIcon,
  "PROYECTORES Y VIDEO": VideoCameraIcon,
  "SALUD Y BIENESTAR": HeartIcon,
  STREAMING: TvIcon,
};

// Imagen representativa de la categoría: la primera foto de producto disponible.
// Da un catálogo visual (ideal para cuadros/arte y mejor para cualquier tienda).
// Si no hay fotos todavía, se cae al diseño con icono.
function categoryCover(category) {
  const products = Array.isArray(category?.products) ? category.products : [];
  for (const p of products) {
    if (p?.image) return p.image;
  }
  return null;
}

export default function CategoryCard({ category }) {
  // Los hooks van antes de cualquier return: si no, React se queja de que el
  // orden cambia entre renders.
  const router = useRouter();
  const { setActiveCategory } = useNav();

  if (!category || !category.name) return null;

  const Icon = CATEGORY_ICON_MAP[category.name] || Squares2X2Icon;
  const cover = categoryCover(category);

  const handleClick = () => {
    const slug = slugifyCategory(category.name);
    setActiveCategory(slug);
    router.push(`/${slug}`);
  };

  // --- Variante visual: portada con la foto de un producto de la categoría ---
  if (cover) {
    return (
      <button
        onClick={handleClick}
        aria-label={`Explorar ${category.name}`}
        className="
          group relative block h-full w-full
          overflow-hidden rounded-2xl
          border border-(--border-soft)
          shadow-(--shadow-sm) hover:shadow-(--shadow-lg)
          transition-all duration-300 hover:-translate-y-1
          cursor-pointer
          aspect-[4/5]
        "
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={cover}
          alt={category.name}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {/* Degradado para que el texto blanco se lea sobre cualquier foto. */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 z-10 flex flex-col items-start gap-0.5 p-4 text-left">
          <span className="text-sm font-bold text-white sm:text-base">
            {category.name}
          </span>
          <span className="text-xs font-semibold text-white/85 transition group-hover:text-white">
            Explorar →
          </span>
        </div>
      </button>
    );
  }

  // --- Variante con icono (sin fotos aún) ---
  return (
    <button
      onClick={handleClick}
      aria-label={`Explorar ${category.name}`}
      className="
        group relative flex h-full w-full flex-col
        rounded-2xl
        p-4 sm:p-6
        bg-(--category-bg)
        border border-(--border-soft)
        shadow-(--shadow-sm)
        hover:shadow-(--shadow-md)
        hover:bg-(--category-bg-hover)
        transition-all duration-300
        hover:-translate-y-1
        cursor-pointer
      "
    >
      <div className="relative z-10 flex flex-1 flex-col items-center justify-center text-center gap-3">
        <div
          className="
            w-12 h-12 sm:w-14 sm:h-14
            rounded-xl
            flex items-center justify-center
            bg-(--category-icon-bg)
            group-hover:bg-(--category-icon-bg-hover)
            transition
          "
        >
          <Icon
            className="
              w-6 h-6 sm:w-7 sm:h-7
              text-(--category-icon-color)
              group-hover:text-(--category-icon-color-hover)
            "
          />
        </div>

        <span className="text-xs sm:text-sm font-semibold text-(--text-primary)">
          {category.name}
        </span>

        <span className="text-[11px] sm:text-xs font-medium text-(--brand-accent)">
          Explorar →
        </span>
      </div>
    </button>
  );
}
