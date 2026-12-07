"use client";

import { useCallback, useEffect, useState } from "react";
import useSections from "@/lib/utils/api/hooks/useSections";
import HorizontalSection from "./horizontalSection";

// Sección "Productos estrella": los que el dueño marcó como destacados en el
// CRM. Si no hay ninguno marcado, no se muestra nada.
export default function FeaturedSection() {
  const [items, setItems] = useState([]);
  const { getFeatured, loading } = useSections();

  const fetchFeatured = useCallback(async () => {
    try {
      const { data } = await getFeatured();
      setItems(data || []);
    } catch (err) {
      console.error(err);
    }
  }, [getFeatured]);

  useEffect(() => {
    fetchFeatured();
  }, [fetchFeatured]);

  if (!loading && items.length === 0) return null;

  return (
    <HorizontalSection
      title="Productos estrella"
      subtitle="Lo mejor de nuestra tienda"
      items={items}
      loading={loading}
      type="product"
      layout="horizontal"
    />
  );
}
