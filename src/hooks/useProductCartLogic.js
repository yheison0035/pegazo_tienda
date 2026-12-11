"use client";

import { useEffect, useMemo, useState } from "react";
import { useCart } from "@/context/cartContext";
import { useToast } from "@/context/toastContext";

export default function useProductCartLogic(product, initialQty = 1) {
  const { addToCart, updateItemQuantity, getItemsByProduct, ready } = useCart();
  const toast = useToast();

  // Matriz de variantes: [{ variantId, name(color), size, stock }]
  const variants = product.colors || [];

  // Colores distintos (un representante por color, ignorando ÚNICO/null) y
  // tallas distintas. Un producto puede tener color, talla, ambos o ninguno.
  const colorOptions = useMemo(() => {
    const map = new Map();
    for (const v of variants) {
      if (v.name && v.name !== "ÚNICO" && !map.has(v.name)) map.set(v.name, v);
    }
    return [...map.values()];
  }, [variants]);
  const sizeOptions = useMemo(
    () => [...new Set(variants.map((v) => v.size).filter(Boolean))],
    [variants]
  );

  const hasColors = colorOptions.length > 0;
  const hasSize = sizeOptions.length > 0;
  const isWeight = product.unit === "PESO";
  const step = isWeight ? 0.5 : 1;
  const minQty = isWeight ? 0.5 : 1;
  const r2 = (n) => Math.round(n * 100) / 100;

  const [selectedColor, setSelectedColor] = useState(null);
  const [selectedSize, setSelectedSize] = useState(null);
  const [qty, setQty] = useState(initialQty);
  const [error, setError] = useState(null);

  const itemsInCart = getItemsByProduct(product.id);

  // TODAS las variantes que coinciden con la selección (color/talla). Puede
  // haber DUPLICADAS con el mismo color/talla (dato del CRM): se manejan sumando
  // su stock y eligiendo una con existencias para el carrito.
  const matching = useMemo(() => {
    return variants.filter(
      (v) =>
        (!hasColors || v.name === selectedColor) &&
        (!hasSize || v.size === selectedSize)
    );
  }, [variants, hasColors, hasSize, selectedColor, selectedSize]);

  // Variante concreta para el carrito: preferir una CON stock.
  const resolved =
    matching.find((v) => (v.stock || 0) > 0) ||
    matching[0] ||
    (variants.length === 1 ? variants[0] : null);

  const selectedVariantId = resolved?.variantId ?? variants[0]?.variantId ?? null;
  // Los elaborados sin control de stock (platos) se pueden pedir siempre.
  const tracksStock = product.trackStock !== false;
  // "Seguir vendiendo sin stock" (backorder, como Shopify): se puede pedir
  // aunque el stock real llegue a 0; se ve igual que los demás productos.
  const backorder = product.backorder === true;
  const unlimited = !tracksStock || backorder;
  // Stock = suma de TODAS las variantes que coinciden (maneja duplicados).
  const rawStock = matching.length
    ? matching.reduce((s, v) => s + (v.stock || 0), 0)
    : variants.length === 1
      ? variants[0].stock
      : 0;
  const colorStock = unlimited ? 9999 : rawStock;

  // Preselección: color único / talla única / variante única.
  useEffect(() => {
    if (hasColors && colorOptions.length === 1 && !selectedColor) {
      setSelectedColor(colorOptions[0].name);
    }
    if (hasSize && sizeOptions.length === 1 && !selectedSize) {
      setSelectedSize(sizeOptions[0]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [colorOptions.length, sizeOptions.length]);

  function selectColor(color) {
    setSelectedColor(color.name ?? color);
    setError(null);
  }
  function selectSize(size) {
    setSelectedSize(size);
    setError(null);
  }

  function incrementQty() {
    setQty((q) => (r2(q + step) <= colorStock ? r2(q + step) : q));
  }
  function decrementQty() {
    setQty((q) => Math.max(minQty, r2(q - step)));
  }

  function handleAddToCart() {
    if (hasColors && !selectedColor) {
      setError("Selecciona un color");
      return false;
    }
    if (hasSize && !selectedSize) {
      setError("Selecciona una talla");
      return false;
    }
    if (!colorStock || qty > colorStock) {
      setError(
        isWeight
          ? `Solo hay ${colorStock} kg disponibles`
          : `Solo hay ${colorStock} unidades disponibles`
      );
      return false;
    }

    const key = `${product.id}-${selectedColor ?? ""}-${selectedSize ?? ""}`;
    const existing = itemsInCart.find(
      (i) => i.color === selectedColor && (i.size ?? null) === (selectedSize ?? null)
    );
    if (!existing) {
      addToCart(
        {
          id: product.id,
          name: product.name,
          slug: product.slug,
          category: product.category,
          price: product.price,
          oldPrice: product.oldPrice ?? null,
          discount: product.discount ?? 0,
          images: product.images || product.image,
          color: selectedColor,
          size: selectedSize,
          variantId: selectedVariantId,
          stock: colorStock,
        },
        qty
      );
      toast.success("Se añadió al carrito correctamente");
    } else {
      updateItemQuantity(key, qty);
      toast.success("Se actualizó la cantidad del carrito");
    }

    setError(null);
    return true;
  }

  const alreadyInCart = !!itemsInCart.find(
    (i) => i.color === selectedColor && (i.size ?? null) === (selectedSize ?? null)
  );
  const actionLabel = alreadyInCart ? "Actualizar carrito" : "Añadir al carrito";

  return {
    ready,
    hasColors,
    hasSize,
    isWeight,
    colorOptions,
    sizeOptions,
    selectedColor,
    selectedSize,
    colorStock,
    // Producto "ilimitado" (bajo pedido / sin control de stock): la tienda NO
    // debe mostrar el tope interno (9999); la UI enseña "Disponible".
    unlimited,
    qty,
    error,
    alreadyInCart,
    actionLabel,
    selectColor,
    selectSize,
    incrementQty,
    decrementQty,
    handleAddToCart,
  };
}
