import apiFetch from "../../auth/client";

// Artículos del blog publicados (públicos, por dominio). Devuelve [] si la
// tienda no tiene el blog activado.
export async function getBlogPosts() {
  return apiFetch("/blog/public/posts", { auth: false });
}

// Un artículo publicado por su slug.
export async function getBlogPost(slug) {
  return apiFetch(`/blog/public/posts/${slug}`, { auth: false });
}
