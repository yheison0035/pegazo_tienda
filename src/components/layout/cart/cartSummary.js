"use client";

import Link from "next/link";
import { useCart } from "@/context/cartContext";
import {
  LockClosedIcon,
  ShieldCheckIcon,
  TruckIcon,
  BoltIcon,
  BanknotesIcon,
} from "@heroicons/react/24/outline";
import { FaWhatsapp } from "react-icons/fa";
import { useWebsiteContext } from "@/context/websiteContext";
import { getWhatsapp } from "@/lib/website";
import useVertical from "@/hooks/useVertical";
import { shippingFor, availableDeliveryModes } from "@/utils/shipping";

export default function CartSummary({ onClose }) {
  const { items } = useCart();
  const { website } = useWebsiteContext();
  const vertical = useVertical();

  const subtotal = items.reduce(
    (acc, item) => acc + item.price * item.quantity,
    0,
  );

  const storeShipping = website?.company?.storeShipping || null;
  // Si la tienda usa transportadoras, el envío se calcula por CIUDAD en el
  // checkout; en el carrito no se puede saber aún.
  const carrierMode =
    Array.isArray(storeShipping?.carriers) &&
    storeShipping.carriers.some((c) => c && c.enabled !== false);
  const modes = availableDeliveryModes(storeShipping, vertical?.fulfillment);
  const estimateMode =
    modes.find((m) => m === "shipping" || m === "local_delivery") || modes[0];
  const { cost: legacyShippingCost } = shippingFor(
    storeShipping,
    estimateMode,
    subtotal,
  );
  // Si el dueño marcó "el precio ya incluye el envío", no se cobra ni se muestra
  // ningún estimado de envío (estilo Shopify: precio final claro para el cliente).
  const shippingIncluded = storeShipping?.shippingIncluded === true;
  const shippingCost = shippingIncluded ? 0 : carrierMode ? 0 : legacyShippingCost;
  const total = subtotal + shippingCost;

  // Métodos de pago que habilitó el dueño (misma fuente que la PDP y el
  // checkout: company.storePaymentMethods). Sin config → ambos.
  const configured = Array.isArray(website?.company?.storePaymentMethods)
    ? website.company.storePaymentMethods
    : [];
  const hasConfig = configured.length > 0;
  const showOnline = hasConfig ? configured.includes("ONLINE") : true;
  const showCod = hasConfig ? configured.includes("COD") : true;

  // % de descuento por pagar en línea (incentivo al prepago). Aplica a los
  // productos (subtotal), no al envío — estilo Shopify: precio claro.
  const discountPct = Math.max(
    0,
    Math.min(100, Number(website?.company?.onlinePaymentDiscountPercent) || 0),
  );
  const payNowSubtotal =
    discountPct > 0 ? Math.round(subtotal * (1 - discountPct / 100)) : subtotal;
  const payNowTotal = payNowSubtotal + shippingCost;
  const payNowSaving = total - payNowTotal;

  // Ahorro total (suma de descuentos por precio anterior).
  const savings = items.reduce((acc, item) => {
    if (item.oldPrice && item.oldPrice > item.price) {
      return acc + (item.oldPrice - item.price) * item.quantity;
    }
    return acc;
  }, 0);

  const totalUnits = items.reduce((acc, item) => acc + item.quantity, 0);

  // Barra de progreso "envío gratis" (si el dueño configuró un umbral).
  const freeFrom =
    storeShipping?.freeFrom ?? storeShipping?.shipping?.freeFrom ?? null;
  const hasFreeShipping = freeFrom != null && freeFrom > 0;
  const reachedFree = hasFreeShipping && subtotal >= freeFrom;
  const remaining = hasFreeShipping ? Math.max(0, freeFrom - subtotal) : 0;
  const progress = hasFreeShipping
    ? Math.min(100, Math.round((subtotal / freeFrom) * 100))
    : 0;

  const whatsapp = getWhatsapp(website);
  const products = items
    .map((item) => {
      let text = `• ${item.name}\n`;
      if (item.color) text += `Color: ${item.color}\n`;
      text += `Cantidad: ${item.quantity}\n`;
      text += `Precio: $${item.price.toLocaleString()}`;
      return text;
    })
    .join("\n\n");

  const message = `🛒 *SOLICITUD DE COMPRA*

Hola, deseo realizar la siguiente compra:

${products}

━━━━━━━━━━━━━━
*Subtotal:* $${subtotal.toLocaleString()}
━━━━━━━━━━━━━━

Quedo atento para finalizar el pedido.`;

  const whatsappUrl = whatsapp
    ? `https://wa.me/57${whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(
        message,
      )}`
    : null;

  return (
    <div className="shrink-0 border-t border-(--border-soft) bg-(--bg-page)">
      {/* Barra de envío gratis */}
      {hasFreeShipping && !shippingIncluded && (
        <div className="px-4 pt-3">
          <p className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-(--text-secondary)">
            <TruckIcon className="h-4 w-4 flex-none text-(--success)" />
            {reachedFree ? (
              <span className="font-semibold text-(--success)">
                ¡Genial! Tienes envío gratis 🎉
              </span>
            ) : (
              <span>
                Te faltan{" "}
                <strong className="text-(--text-primary)">
                  ${remaining.toLocaleString()}
                </strong>{" "}
                para el envío gratis
              </span>
            )}
          </p>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-(--bg-muted)">
            <div
              className="h-full rounded-full bg-(--success) transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      <div className="space-y-3 px-4 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom))]">
        {/* Totales */}
        <div className="space-y-1">
          <div className="flex justify-between text-sm text-(--text-secondary)">
            <span>
              Subtotal ({totalUnits}{" "}
              {totalUnits === 1 ? "producto" : "productos"})
            </span>
            <span className="font-medium text-(--text-primary)">
              ${subtotal.toLocaleString()}
            </span>
          </div>

          {savings > 0 && (
            <div className="flex justify-between text-sm">
              <span className="text-(--success)">Ahorras</span>
              <span className="font-medium text-(--success)">
                −${savings.toLocaleString()}
              </span>
            </div>
          )}

          {shippingIncluded ? (
            <div className="flex justify-between gap-3 text-sm">
              <span className="text-(--text-secondary)">Envío</span>
              <span className="font-semibold text-(--success)">Incluido</span>
            </div>
          ) : (
            <div className="flex justify-between gap-3 text-sm text-(--text-secondary)">
              <span>Envío estimado</span>
              {carrierMode && !reachedFree ? (
                <span className="text-right text-xs text-(--text-muted)">
                  Se calcula por tu ciudad en el pago
                </span>
              ) : (
                <span
                  className={`font-medium ${
                    shippingCost === 0
                      ? "text-(--success)"
                      : "text-(--text-primary)"
                  }`}
                >
                  {shippingCost === 0
                    ? "Gratis"
                    : `$${shippingCost.toLocaleString()}`}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Total */}
        <div className="flex items-center justify-between border-t border-(--border-soft) pt-2.5">
          <span className="text-base font-semibold text-(--text-primary)">
            Total
          </span>
          <span className="text-xl font-bold text-(--cta-primary)">
            ${total.toLocaleString()}
          </span>
        </div>

        {/* CTAs de pago — sincronizados con la PDP: lo que el dueño habilite
            (Pago en línea / Contra entrega) aparece aquí con el mismo diseño.
            El checkout queda preseleccionado con ?payment=... */}
        {showOnline && (
          <Link
            href="/checkout?payment=online"
            onClick={onClose}
            className="relative flex w-full flex-col items-center justify-center rounded-xl bg-(--cta-primary) py-3 font-bold text-white shadow-lg shadow-(--cta-primary)/30 transition hover:bg-(--cta-primary-hover) animate-cta-pulse"
          >
            <span className="flex items-center gap-2 text-base leading-none">
              <BoltIcon className="h-5 w-5" />
              Pagar ahora
              {discountPct > 0 && (
                <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-extrabold text-(--cta-primary) shadow-sm">
                  -{discountPct}% OFF
                </span>
              )}
            </span>
            {discountPct > 0 && (
              <span className="mt-1 text-[11px] font-medium leading-none text-white/90">
                Pagando en línea ${payNowTotal.toLocaleString()} · ahorras $
                {payNowSaving.toLocaleString()}
              </span>
            )}
          </Link>
        )}

        {showCod && (
          <Link
            href="/checkout?payment=cod"
            onClick={onClose}
            className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-(--cta-primary) py-2.5 font-semibold text-(--cta-primary) transition hover:bg-(--bg-soft)"
          >
            <BanknotesIcon className="h-5 w-5" />
            Pago contra entrega
          </Link>
        )}

        {/* Si el dueño no dejó ningún método configurado, un CTA neutro que
            lleva al checkout a elegir (nunca dejamos el carrito sin salida). */}
        {!showOnline && !showCod && (
          <Link
            href="/checkout"
            onClick={onClose}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-(--cta-primary) py-3.5 text-base font-semibold text-white shadow-sm transition hover:opacity-90"
          >
            <LockClosedIcon className="h-5 w-5" />
            Finalizar compra
          </Link>
        )}

        {/* Alternativa WhatsApp */}
        {whatsappUrl && (
          <Link
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onClose}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-(--success) py-2.5 text-sm font-semibold text-(--success) transition hover:bg-(--success)/10"
          >
            <FaWhatsapp className="h-5 w-5" />
            Comprar por WhatsApp
          </Link>
        )}

        {/* Confianza */}
        <div className="flex items-center justify-center gap-1.5 text-[11px] text-(--text-muted)">
          <ShieldCheckIcon className="h-3.5 w-3.5 flex-none" />
          <span>
            {shippingIncluded
              ? "Compra protegida · Envío incluido en el precio"
              : "Compra protegida · El envío se confirma en el pago"}
          </span>
        </div>
      </div>
    </div>
  );
}
