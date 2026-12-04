import { firstImage } from "@/utils/media";

export function mapSearchProduct(product) {
  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    price: product.price,
    oldPrice: product.oldPrice,
    discount: product.discount,
    stock: product.stock,
    colors: product.colors,
    // Imagen de la card: siempre una foto (la galería puede traer videos).
    image: firstImage(product.image) || firstImage(product.images),
    images: product.images,
    description: product.description,
    category: product.category,
    unit: product.unit,
    trackStock: product.trackStock,
    // Etiquetas opcionales del producto (si el backend las envía).
    tags: product.tags || product.labels || [],
    // Datos opcionales para la card (si el backend los envía): marca, rating y
    // ventas. Si no vienen, la card simplemente no los muestra.
    brand: product.brand ?? null,
    rating: product.rating ?? null,
    sold: product.sold ?? product.soldCount ?? null,
  };
}
