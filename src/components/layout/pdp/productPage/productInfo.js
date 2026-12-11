"use client";

import { useRouter } from "next/navigation";
import useProductCartLogic from "@/hooks/useProductCartLogic";
import useVertical from "@/hooks/useVertical";
import { useWebsiteContext } from "@/context/websiteContext";
import { useFavorites } from "@/context/favoritesContext";
import { getColorHexByName } from "@/utils/getColor";
import {
  PlusIcon,
  MinusIcon,
  ShoppingCartIcon,
  TruckIcon,
  ShieldCheckIcon,
  HeartIcon as HeartOutline,
  BoltIcon,
  BanknotesIcon,
  CheckBadgeIcon,
} from "@heroicons/react/24/outline";
import { HeartIcon as HeartSolid } from "@heroicons/react/24/solid";
import Stars from "./reviews/stars";

// Umbral legado de envío gratis (solo si la empresa NO configuró envíos).
const FREE_SHIPPING_FROM = 100000;

export default function ProductInfo({ product, category }) {
  const {
    ready,
    hasColors,
    hasSize,
    colorOptions,
    sizeOptions,
    selectedColor,
    selectedSize,
    selectSize,
    colorStock,
    unlimited,
    isWeight,
    qty,
    error,
    selectColor,
    incrementQty,
    decrementQty,
    handleAddToCart,
    alreadyInCart,
  } = useProductCartLogic({ ...product, category }, 1);
  const v = useVertical();
  const { website } = useWebsiteContext();
  const { isFavorite, toggleFavorite } = useFavorites();
  const router = useRouter();

  const fav = isFavorite(product?.id);

  if (!ready) return null;

  const shipCfg = website?.company?.storeShipping?.shipping;
  const freeFrom = shipCfg?.freeFrom ?? FREE_SHIPPING_FROM;
  // "El precio ya incluye el envío": no se muestra ningún umbral de envío gratis,
  // solo el mensaje claro de que el envío va incluido.
  const shippingIncluded =
    website?.company?.storeShipping?.shippingIncluded === true;
  const freeShipping = freeFrom != null && product.price * qty >= freeFrom;
  const savings =
    product.oldPrice && product.oldPrice > product.price
      ? product.oldPrice - product.price
      : 0;
  // Un producto ilimitado (bajo pedido) nunca es "pocas unidades" ni agotado.
  const lowStock = !unlimited && colorStock > 0 && colorStock <= 5;
  const soldOut = !unlimited && colorStock <= 0 && product.trackStock !== false;

  // Métodos de pago que el dueño habilitó (COD / ONLINE). Sin config: ambos.
  const configured = Array.isArray(website?.company?.storePaymentMethods)
    ? website.company.storePaymentMethods
    : [];
  const hasConfig = configured.length > 0;
  const showOnline = hasConfig ? configured.includes("ONLINE") : true;
  const showCod = hasConfig ? configured.includes("COD") : true;

  // % de descuento por pagar en línea (incentivo al prepago). 0 = sin descuento.
  const discountPct = Math.max(
    0,
    Math.min(100, Number(website?.company?.onlinePaymentDiscountPercent) || 0),
  );
  const payNowTotal =
    discountPct > 0
      ? Math.round(product.price * qty * (1 - discountPct / 100))
      : product.price * qty;

  // Agrega al carrito y va al checkout con el método preseleccionado.
  const go = (method) => {
    if (handleAddToCart()) router.push(`/checkout?payment=${method}`);
  };

  return (
    <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
      {/* ---------- Info (centro) ---------- */}
      <div className="min-w-0 flex-1 space-y-4">
        {/* Etiquetas */}
        {(product.discount > 0 || lowStock) && (
          <div className="flex flex-wrap items-center gap-1.5">
            {product.discount > 0 && (
              <span className="rounded-md bg-(--cta-primary) px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white">
                Oferta -{product.discount}%
              </span>
            )}
            {lowStock && (
              <span className="rounded-md bg-(--warning) px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white">
                ¡Últimas {colorStock}!
              </span>
            )}
          </div>
        )}

        <h1 className="text-lg sm:text-2xl font-semibold text-(--text-primary)">
          {product.name}
        </h1>

        {/* Calificación (estrellas). Solo si hay reseñas aprobadas reales. */}
        {product.rating?.count > 0 && (
          <a
            href="#resenas"
            className="inline-flex items-center gap-2 text-sm text-(--text-secondary) hover:underline"
          >
            <span className="font-semibold text-(--text-primary)">
              {product.rating.average.toFixed(1)}
            </span>
            <Stars value={product.rating.average} size={16} />
            <span className="text-(--text-muted)">
              ({product.rating.count}{" "}
              {product.rating.count === 1 ? "reseña" : "reseñas"})
            </span>
          </a>
        )}

        {/* Precio: Antes (tachado) / Ahora (grande) + % OFF + ahorro */}
        <div className="space-y-0.5">
          {product.oldPrice && product.oldPrice > product.price && (
            <span className="block text-sm text-(--text-muted) line-through">
              ${product.oldPrice.toLocaleString()}
            </span>
          )}
          <div className="flex items-center gap-3 flex-wrap">
            <span className="text-3xl font-bold text-(--text-primary)">
              ${product.price.toLocaleString()}
              {isWeight && (
                <span className="text-base font-medium text-(--text-muted)"> / kg</span>
              )}
            </span>
            {product.discount > 0 && (
              <span className="text-base font-semibold text-(--success)">
                {product.discount}% OFF
              </span>
            )}
          </div>
          {savings > 0 && (
            <span className="block text-sm font-semibold text-(--success)">
              Ahorras ${savings.toLocaleString()}
            </span>
          )}
        </div>

        {/* Puntos llamativos (producto estrella). Solo si el dueño los cargó. */}
        {Array.isArray(product.content?.highlights) &&
          product.content.highlights.length > 0 && (
            <ul className="space-y-1.5">
              {product.content.highlights.map((h, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2 text-sm text-(--text-secondary)"
                >
                  <CheckBadgeIcon className="mt-0.5 h-5 w-5 flex-none text-(--success)" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          )}

        {hasColors && (
          <div>
            <p className="mb-2 text-sm font-medium text-(--text-primary)">Color</p>
            <div className="flex flex-wrap gap-3">
              {colorOptions.map((c) => (
                <button
                  key={c.name}
                  onClick={() => selectColor(c)}
                  title={c.name}
                  className={`h-8 w-8 rounded-full border transition cursor-pointer ${
                    selectedColor === c.name
                      ? "border-(--brand-accent) ring-2 ring-(--brand-accent)"
                      : "border-(--border-soft)"
                  }`}
                  style={{ backgroundColor: getColorHexByName(c.name) }}
                />
              ))}
            </div>
          </div>
        )}

        {hasSize && (
          <div>
            <p className="mb-2 text-sm font-medium text-(--text-primary)">Talla</p>
            <div className="flex flex-wrap gap-2">
              {sizeOptions.map((s) => (
                <button
                  key={s}
                  onClick={() => selectSize(s)}
                  className={`min-w-10 rounded-lg border px-3 py-1.5 text-sm font-medium transition cursor-pointer ${
                    selectedSize === s
                      ? "border-(--cta-primary) bg-(--bg-soft) text-(--text-primary)"
                      : "border-(--border-soft) text-(--text-muted) hover:bg-(--bg-soft)"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ---------- Caja de compra (derecha, estilo Mercado Libre) ---------- */}
      <aside className="w-full lg:w-80 lg:flex-none lg:sticky lg:top-24">
        <div className="rounded-2xl border border-(--border-soft) bg-(--bg-page) p-4 shadow-(--shadow-sm) space-y-4">
          {shippingIncluded ? (
            <div className="flex items-start gap-2 text-sm">
              <TruckIcon className="h-5 w-5 flex-none text-(--success)" />
              <span className="font-medium text-(--success)">
                Envío incluido en el precio
              </span>
            </div>
          ) : (
            v.fulfillment.includes("shipping") &&
            freeFrom != null && (
              <div className="flex items-start gap-2 text-sm">
                <TruckIcon className="h-5 w-5 flex-none text-(--success)" />
                <span className={freeShipping ? "text-(--success) font-medium" : "text-(--text-muted)"}>
                  {freeShipping
                    ? "Envío gratis"
                    : `Envío gratis desde $${freeFrom.toLocaleString()}`}
                </span>
              </div>
            )
          )}

          <div>
            <p className="text-sm font-semibold text-(--text-primary)">
              {unlimited
                ? "Disponible"
                : colorStock > 0
                  ? "Stock disponible"
                  : "Sin stock"}
            </p>
            {unlimited ? (
              <p className="text-xs text-(--text-muted)">Bajo pedido</p>
            ) : (
              colorStock > 0 && (
                <p className={`text-xs ${lowStock ? "text-(--warning)" : "text-(--text-muted)"}`}>
                  {lowStock
                    ? `¡Solo quedan ${colorStock}!`
                    : `${colorStock} unidades`}
                </p>
              )
            )}
          </div>

          {/* Cantidad */}
          <div>
            <p className="mb-1 text-xs font-medium text-(--text-muted)">
              {isWeight ? "Cantidad (kg)" : "Cantidad"}
            </p>
            <div className="inline-flex items-center rounded-xl border border-(--border-soft)">
              <button onClick={decrementQty} className="p-3 cursor-pointer" aria-label="Disminuir">
                <MinusIcon className="h-4 w-4" />
              </button>
              <span className="px-4 font-semibold">{qty}</span>
              <button
                onClick={incrementQty}
                disabled={qty >= colorStock}
                className="p-3 disabled:opacity-40 cursor-pointer"
                aria-label="Aumentar"
              >
                <PlusIcon className="h-4 w-4" />
              </button>
            </div>
          </div>

          {alreadyInCart && (
            <p className="text-xs text-(--success)">✔ Ya está en tu carrito</p>
          )}
          {error && <p className="text-xs font-medium text-(--danger)">{error}</p>}

          {/* Acciones.
              En móvil los botones de PAGO viven solo en la barra flotante
              inferior (evita botones duplicados); aquí quedan ocultos con
              `hidden lg:flex`. "Agregar al carrito" sí permanece estático. */}
          <div className="space-y-2.5 pt-1">
            {showOnline && (
              <button
                onClick={() => go("online")}
                disabled={soldOut}
                className="relative hidden w-full items-center justify-center gap-2 rounded-xl bg-(--cta-primary) py-3.5 font-bold text-white shadow-lg shadow-(--cta-primary)/30 transition hover:bg-(--cta-primary-hover) disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer animate-cta-pulse lg:flex"
              >
                <BoltIcon className="h-5 w-5" />
                Pagar ahora
                {discountPct > 0 && (
                  <span className="rounded-full bg-white px-2 py-0.5 text-xs font-extrabold text-(--cta-primary) shadow-sm">
                    -{discountPct}% OFF
                  </span>
                )}
              </button>
            )}
            {showOnline && discountPct > 0 && !soldOut && (
              <p className="hidden text-center text-xs font-semibold text-(--success) lg:block">
                Pagando en línea: ${payNowTotal.toLocaleString()}{" "}
                <span className="font-normal text-(--text-muted)">
                  (ahorras ${(product.price * qty - payNowTotal).toLocaleString()})
                </span>
              </p>
            )}
            {showCod && (
              <button
                onClick={() => go("cod")}
                disabled={soldOut}
                className="hidden w-full items-center justify-center gap-2 rounded-xl border-2 border-(--cta-primary) py-3 font-semibold text-(--cta-primary) transition hover:bg-(--bg-soft) disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer lg:flex"
              >
                <BanknotesIcon className="h-5 w-5" />
                Pago contra entrega
              </button>
            )}
            <button
              onClick={handleAddToCart}
              disabled={soldOut}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-(--border-soft) py-3 text-sm font-semibold text-(--text-primary) transition hover:bg-(--bg-soft) disabled:opacity-50 cursor-pointer"
            >
              <ShoppingCartIcon className="h-5 w-5" />
              {v.addToCart}
            </button>
            <button
              onClick={() => toggleFavorite(product)}
              aria-pressed={fav}
              className={`flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold transition cursor-pointer ${
                fav
                  ? "text-(--danger) hover:bg-(--danger)/10"
                  : "text-(--text-muted) hover:bg-(--bg-soft)"
              }`}
            >
              {fav ? (
                <HeartSolid className="h-5 w-5 text-(--danger)" />
              ) : (
                <HeartOutline className="h-5 w-5" />
              )}
              {fav ? "En tus favoritos" : "Agregar a favoritos"}
            </button>
          </div>

          {(product.content?.warranty || v.warrantyBadge) && (
            <div className="flex items-center gap-2 border-t border-(--border-soft) pt-3 text-xs text-(--text-muted)">
              <ShieldCheckIcon className="h-4 w-4 flex-none text-(--success)" />
              {product.content?.warranty
                ? `Compra segura · ${product.content.warranty}`
                : "Compra segura · Garantía incluida"}
            </div>
          )}
        </div>
      </aside>

      {/* ---------- Barra de compra FIJA en móvil (muy visible) ---------- */}
      <div className="fixed inset-x-0 bottom-0 z-50 border-t border-(--border-soft) bg-(--bg-page)/95 px-3 py-2.5 shadow-[0_-6px_20px_-8px_rgba(0,0,0,0.25)] backdrop-blur lg:hidden">
        {soldOut ? (
          <div className="w-full rounded-xl bg-(--bg-soft) py-3 text-center text-sm font-semibold text-(--text-muted)">
            Sin stock por ahora
          </div>
        ) : (
          <div className="flex items-center gap-2">
            {showOnline && (
              <button
                onClick={() => go("online")}
                className="relative flex flex-1 flex-col items-center justify-center rounded-xl bg-(--cta-primary) py-2.5 font-bold text-white shadow-lg shadow-(--cta-primary)/40 transition active:scale-[0.98] animate-cta-glow"
              >
                <span className="flex items-center gap-1.5 text-[15px] leading-none">
                  <BoltIcon className="h-4 w-4" />
                  Pagar ahora
                  {discountPct > 0 && (
                    <span className="rounded-full bg-white px-1.5 py-0.5 text-[11px] font-extrabold text-(--cta-primary) shadow-sm">
                      -{discountPct}% OFF
                    </span>
                  )}
                </span>
                {discountPct > 0 && (
                  <span className="mt-0.5 text-[11px] font-medium leading-none text-white/90">
                    ${payNowTotal.toLocaleString()}
                  </span>
                )}
              </button>
            )}
            {showCod && (
              <button
                onClick={() => go("cod")}
                className={`flex ${
                  showOnline ? "flex-1" : "flex-1"
                } flex-col items-center justify-center rounded-xl border-2 border-(--cta-primary) py-2.5 font-semibold text-(--cta-primary) transition active:scale-[0.98]`}
              >
                <span className="flex items-center gap-1.5 text-[15px] leading-none">
                  <BanknotesIcon className="h-4 w-4" />
                  Contra entrega
                </span>
                <span className="mt-0.5 text-[11px] font-medium leading-none text-(--text-muted)">
                  ${(product.price * qty).toLocaleString()}
                </span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
