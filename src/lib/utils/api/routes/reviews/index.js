import apiFetch from "../../auth/client";

// Reseñas de la tienda online (componente "reviews"). Si el componente está
// apagado, el backend devuelve { enabled: false, ... } y la tienda no pinta nada.

export async function getProductReviews(productSlug, { page = 1, pageSize = 10 } = {}) {
  return apiFetch(
    `/ecommerce/product/${productSlug}/reviews?page=${page}&pageSize=${pageSize}`,
  );
}

export async function createProductReview(productSlug, payload) {
  return apiFetch(`/ecommerce/product/${productSlug}/reviews`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
