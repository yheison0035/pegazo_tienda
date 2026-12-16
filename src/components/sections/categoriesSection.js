"use client";

import { useCallback, useEffect, useState } from "react";
import useCategories from "@/lib/utils/api/hooks/useCategories";
import HorizontalSection from "./horizontalSection";
import Band from "@/components/layout/sectionBand";

// `highlight` (opción por tienda "Resaltar categorías"): muestra las categorías
// como una banda horizontal deslizable y protagonista, en vez de la rejilla.
export default function CategoriesSection({ highlight = false }) {
  const [categories, setCategories] = useState([]);
  const { getCategories, loading } = useCategories();

  const fetchCategories = useCallback(async () => {
    try {
      const { data } = await getCategories();
      setCategories(data);
    } catch (err) {
      console.error(err);
    }
  }, [getCategories]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  if (!loading && categories.length === 0) {
    return null;
  }

  return (
    <Band bg="page">
      <HorizontalSection
        title="Categorías"
        subtitle="Encuentra fácilmente lo que estás buscando"
        items={categories}
        loading={loading}
        type="category"
        layout={highlight ? "slider" : "grid"}
        itemsPerPageDesktop={6} // 3 x 2
        itemsPerPageMobile={4} // 2 x 2
      />
    </Band>
  );
}
