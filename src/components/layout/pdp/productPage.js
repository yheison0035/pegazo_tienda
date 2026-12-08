"use client";

import { useCallback, useEffect, useState } from "react";
import Container from "../container";
import Footer from "../footer";

import ProductGallery from "./productPage/productGallery";
import ProductInfo from "./productPage/productInfo";
import ProductDescription from "./productPage/productDescription";
import ProductUsage from "./productPage/productUsage";
import ProductFaq from "./productPage/productFaq";
import ProductReviews from "./productPage/reviews/productReviews";
import useProducts from "@/lib/utils/api/hooks/useProducts";
import Breadcrumbs from "../catalog/breadcrumbs";
import NewsSection from "@/components/sections/newsSection";
import OffersSection from "@/components/sections/offersSection";
import SectionWrapper from "../sectionWrapper";
import RelatedProducts from "@/components/sections/relatedProductsSection";
import BestSellersSection from "@/components/sections/bestSellersSection";

export default function ProductPage({ category, productSlug, initialProduct = null }) {
  // El producto ya viene resuelto del servidor (así sale en el HTML); solo se
  // vuelve a pedir si por algo no llegó.
  const [product, setProduct] = useState(initialProduct);
  const { getProductBySlug } = useProducts();

  const fetchProductBySlug = useCallback(async () => {
    try {
      const res = await getProductBySlug(productSlug);
      if (res?.success && res.data) {
        setProduct(res.data);
      }
    } catch (err) {
      console.error(err);
    }
  }, [getProductBySlug, productSlug]);

  useEffect(() => {
    if (initialProduct) return;
    fetchProductBySlug();
  }, [fetchProductBySlug, initialProduct]);

  // Tiempo real: revalida stock/precio del producto al volver a la pestaña,
  // al enfocar la ventana y cada 30s (silencioso).
  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === "visible") fetchProductBySlug();
    };
    const interval = setInterval(refresh, 30000);
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [fetchProductBySlug]);

  if (!product) return null;

  return (
    <>
      {/* pb en móvil: deja espacio para la barra de compra fija (lg:hidden). */}
      <main className="bg-(--bg-soft) pb-24 lg:pb-0">
        <Container>
          <SectionWrapper>
            <div className="pt-8">
              <Breadcrumbs category={category} product={product.name} />

              <section className="mt-6 rounded-lg border border-(--border-soft) bg-(--bg-page) p-4 sm:p-6">
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
                  <div className="lg:col-span-5">
                    <ProductGallery images={product.images} />
                  </div>
                  <div className="lg:col-span-7">
                    <ProductInfo product={product} category={category} />
                  </div>
                </div>
              </section>
              <ProductDescription product={product} />
              <ProductUsage product={product} />
              <ProductFaq product={product} />
              <ProductReviews
                productSlug={product.slug}
                initialRating={product.rating}
              />
            </div>
          </SectionWrapper>

          <SectionWrapper>
            <RelatedProducts productSlug={product.slug} />
          </SectionWrapper>
          <SectionWrapper>
            <BestSellersSection />
          </SectionWrapper>
          <SectionWrapper>
            <NewsSection />
          </SectionWrapper>
          <SectionWrapper>
            <OffersSection />
          </SectionWrapper>
        </Container>
      </main>

      <Footer />
    </>
  );
}
