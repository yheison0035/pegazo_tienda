"use client";

import { useEffect, useState } from "react";
import OffersSection from "@/components/sections/offersSection";
import CategoriesSection from "@/components/sections/categoriesSection";
import NewsSection from "@/components/sections/newsSection";
import BestSellersSection from "@/components/sections/bestSellersSection";
import HeroSection from "@/components/sections/heroSection";
import BenefitsStrip from "@/components/sections/benefitsStrip";
import BlogSection from "@/components/sections/blogSection";
import { useWebsiteContext } from "@/context/websiteContext";

export default function Main() {
  // Opciones por tienda (no afectan a otras): ocultar la bienvenida y/o resaltar
  // las categorías como banda protagonista arriba del catálogo.
  const { website } = useWebsiteContext();
  const settings = website?.settings || {};
  const hideWelcome = !!settings.hideWelcome;
  const highlightCategories = !!settings.highlightCategories;
  const blogEnabled = !!settings.blogEnabled;
  // Mide la altura REAL del header (fijo) para que el contenido arranque justo
  // debajo, sin espacio blanco ni quedar tapado. Clases pt-* quedan de respaldo
  // mientras se mide (evita el salto inicial).
  const [padTop, setPadTop] = useState(0);
  useEffect(() => {
    const header = document.querySelector("header");
    if (!header) return;
    const measure = () => setPadTop(header.offsetHeight);
    measure();
    window.addEventListener("resize", measure);
    let ro;
    if ("ResizeObserver" in window) {
      ro = new ResizeObserver(measure);
      ro.observe(header);
    }
    return () => {
      window.removeEventListener("resize", measure);
      ro?.disconnect();
    };
  }, []);

  return (
    <main
      className="bg-(--bg-soft) md:pt-49 pt-70"
      style={padTop ? { paddingTop: padTop } : undefined}
    >
      {/* Banner a TODO el ancho, pegado bajo el header (fuera del contenedor).
          "Ocultar bienvenida" (opción por tienda) lo quita y el catálogo arranca
          de una. */}
      {!hideWelcome && <HeroSection />}

      {/* Franja de confianza (envío, contra entrega, pago seguro, garantía). */}
      <BenefitsStrip />

      {/* Cada sección se pinta en su propia banda de fondo alternado para dar
          ritmo a la home. Una sección vacía no renderiza nada (ni su banda).
          Con "Resaltar categorías", la banda de categorías es deslizable y
          protagonista (va primero, como ya está). */}
      <CategoriesSection highlight={highlightCategories} />
      <BestSellersSection />
      <NewsSection />
      <OffersSection />

      {/* Bloque "Del blog": últimos artículos. Solo si la tienda activó el blog
          (opción por tienda); además no renderiza nada si no hay publicados. */}
      {blogEnabled && <BlogSection />}
    </main>
  );
}
