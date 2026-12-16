"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/cartContext";
import { useWebsiteContext } from "@/context/websiteContext";
import { getCompanyName, getWhatsappDigits } from "@/lib/website";
import { useToast } from "@/context/toastContext";
import CheckoutContainer from "@/components/layout/checkout/components/checkoutContainer";
import CheckoutBackLink from "@/components/layout/checkout/components/checkoutBackLink";
import CheckoutLoader from "@/components/layout/checkout/components/checkoutLoader";

const money = (n) => `$${Math.round(Number(n) || 0).toLocaleString()}`;

// Checkout "por WhatsApp" (opción por tienda checkoutMode='whatsapp'): no hay
// pasarela ni pedido en el sistema. El cliente deja su nombre (y, si quiere,
// teléfono/ciudad) y al enviar se abre el WhatsApp del negocio con el carrito y
// el total ya escritos, para cerrar la venta por chat.
export default function WhatsappCheckout() {
  const { items, clearCart, ready } = useCart();
  const { website } = useWebsiteContext();
  const toast = useToast();
  const router = useRouter();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [notes, setNotes] = useState("");
  const [sending, setSending] = useState(false);

  const subtotal = useMemo(
    () =>
      items.reduce(
        (acc, i) => acc + (Number(i.price) || 0) * (Number(i.quantity) || 0),
        0,
      ),
    [items],
  );

  const phoneDigits = getWhatsappDigits(website);
  const storeName = getCompanyName(website);

  // Carrito vacío: que no se quede en una pantalla rota.
  if (ready && items.length === 0) {
    return <CheckoutLoader />;
  }

  const buildMessage = () => {
    const lines = [];
    lines.push(`🖼️ *Nuevo pedido${storeName ? ` — ${storeName}` : ""}*`);
    lines.push("");
    items.forEach((i, idx) => {
      const qty = Number(i.quantity) || 0;
      const unit = Number(i.price) || 0;
      lines.push(`${idx + 1}) ${i.name}${i.color ? ` (${i.color})` : ""}`);
      lines.push(`   ${qty} × ${money(unit)} = ${money(unit * qty)}`);
    });
    lines.push("");
    lines.push(`*Total: ${money(subtotal)}*`);
    lines.push("");
    lines.push(`👤 Cliente: ${name.trim()}`);
    if (phone.trim()) lines.push(`📞 Teléfono: ${phone.trim()}`);
    if (city.trim()) lines.push(`📍 Ciudad: ${city.trim()}`);
    if (notes.trim()) lines.push(`📝 Nota: ${notes.trim()}`);
    return lines.join("\n");
  };

  const handleSend = () => {
    if (!name.trim()) {
      toast.error("Escribe tu nombre para enviar el pedido.");
      return;
    }
    if (!phoneDigits) {
      toast.error(
        "Esta tienda aún no tiene WhatsApp configurado. Intenta más tarde.",
      );
      return;
    }
    setSending(true);
    try {
      const url = `https://wa.me/${phoneDigits}?text=${encodeURIComponent(
        buildMessage(),
      )}`;
      // Abrir el chat (nueva pestaña). Luego vaciar el carrito y volver al inicio.
      window.open(url, "_blank", "noopener,noreferrer");
      clearCart();
      toast.success("Te llevamos a WhatsApp para confirmar tu pedido.");
      router.push("/");
    } finally {
      setSending(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm focus:border-(--color-primary) focus:outline-none focus:ring-2 focus:ring-(--color-primary)/20";

  return (
    <>
      <CheckoutContainer>
        <CheckoutBackLink />

        <div className="grid grid-cols-1 gap-8 pb-24 lg:grid-cols-3 lg:pb-0">
          {/* Datos del cliente */}
          <div className="lg:col-span-2">
            <h1 className="mb-1 text-xl font-semibold text-gray-900">
              Finaliza tu pedido por WhatsApp
            </h1>
            <p className="mb-5 text-sm text-gray-500">
              Déjanos tus datos y te llevamos al WhatsApp de la tienda con tu
              pedido listo para confirmar.
            </p>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="sm:col-span-2">
                <span className="mb-1 block text-xs font-medium text-gray-600">
                  Nombre *
                </span>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Tu nombre"
                  className={inputClass}
                />
              </label>
              <label>
                <span className="mb-1 block text-xs font-medium text-gray-600">
                  Teléfono (opcional)
                </span>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Ej: 300 123 4567"
                  className={inputClass}
                />
              </label>
              <label>
                <span className="mb-1 block text-xs font-medium text-gray-600">
                  Ciudad (opcional)
                </span>
                <input
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Tu ciudad"
                  className={inputClass}
                />
              </label>
              <label className="sm:col-span-2">
                <span className="mb-1 block text-xs font-medium text-gray-600">
                  Nota para la tienda (opcional)
                </span>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  placeholder="Ej: detalles del cuadro, foto a usar, medidas…"
                  className={inputClass}
                />
              </label>
            </div>
          </div>

          {/* Resumen del carrito */}
          <aside className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <h2 className="mb-3 text-sm font-semibold text-gray-800">
              Tu pedido
            </h2>
            <ul className="divide-y divide-gray-100">
              {items.map((i) => (
                <li
                  key={i.key || `${i.name}-${i.color || ""}`}
                  className="flex items-start justify-between gap-3 py-2 text-sm"
                >
                  <span className="text-gray-700">
                    {i.name}
                    <span className="text-gray-400"> × {i.quantity}</span>
                    {i.color && (
                      <span className="block text-xs text-gray-400">
                        {i.color}
                      </span>
                    )}
                  </span>
                  <span className="whitespace-nowrap font-medium text-gray-800">
                    {money((Number(i.price) || 0) * (Number(i.quantity) || 0))}
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-3">
              <span className="text-sm font-semibold text-gray-800">Total</span>
              <span className="text-lg font-bold text-gray-900">
                {money(subtotal)}
              </span>
            </div>

            <button
              type="button"
              onClick={handleSend}
              disabled={sending}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-green-500 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-green-600 disabled:opacity-60"
            >
              {sending ? "Abriendo WhatsApp…" : "Enviar pedido por WhatsApp"}
            </button>
            <p className="mt-2 text-center text-[11px] text-gray-400">
              El pago y la entrega se acuerdan directamente por WhatsApp.
            </p>
          </aside>
        </div>
      </CheckoutContainer>

      {sending && <CheckoutLoader />}
    </>
  );
}
