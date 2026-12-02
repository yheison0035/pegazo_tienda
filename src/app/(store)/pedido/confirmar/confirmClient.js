"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { getOrderByToken, confirmOrder } from "@/lib/utils/api/routes/orders";
import {
  CheckCircleIcon,
  ExclamationTriangleIcon,
} from "@heroicons/react/24/solid";
import {
  MapPinIcon,
  CreditCardIcon,
  TruckIcon,
} from "@heroicons/react/24/outline";

const cop = (n) =>
  typeof n === "number"
    ? n.toLocaleString("es-CO", {
        style: "currency",
        currency: "COP",
        maximumFractionDigits: 0,
      })
    : "";

export default function ConfirmClient() {
  const params = useSearchParams();
  const token = params.get("t");
  // loading | review | confirming | confirmed | error
  const [state, setState] = useState("loading");
  const [order, setOrder] = useState(null);
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;
    if (!token) {
      setState("error");
      return;
    }
    (async () => {
      try {
        const data = await getOrderByToken(token);
        setOrder(data);
        setState(data?.alreadyConfirmed ? "confirmed" : "review");
      } catch {
        setState("error");
      }
    })();
  }, [token]);

  const handleConfirm = async () => {
    setState("confirming");
    try {
      await confirmOrder(token);
      setState("confirmed");
    } catch {
      // Si falla el confirmar, volvemos a la revisión para reintentar.
      setState("review");
    }
  };

  // ---- Estados simples (cargando / error) ----
  if (state === "loading") {
    return (
      <Shell>
        <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-(--border-soft) border-t-(--brand-accent)" />
        <p className="text-center text-(--text-secondary)">
          Cargando tu pedido…
        </p>
      </Shell>
    );
  }

  if (state === "error" || !order) {
    return (
      <Shell>
        <ExclamationTriangleIcon className="mx-auto mb-3 h-16 w-16 text-(--warning)" />
        <h1 className="text-center text-2xl font-bold text-(--text-primary)">
          No pudimos abrir el pedido
        </h1>
        <p className="mt-2 text-center text-(--text-secondary)">
          El enlace no es válido o expiró. Si ya hiciste tu pedido, no te
          preocupes: también te contactaremos para coordinar la entrega.
        </p>
      </Shell>
    );
  }

  const confirmed = state === "confirmed";
  const accent = order.store?.color || undefined;

  return (
    <Shell wide>
      {/* Encabezado tienda */}
      <div className="mb-5 flex items-center gap-3">
        {order.store?.logo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={order.store.logo}
            alt={order.store?.name || "Tienda"}
            className="h-11 w-11 rounded-xl object-contain"
          />
        ) : null}
        <div>
          <p className="text-xs text-(--text-secondary)">
            {confirmed ? "Pedido confirmado" : "Revisa y confirma tu pedido"}
          </p>
          <h1 className="text-lg font-bold text-(--text-primary)">
            {order.store?.name}
          </h1>
        </div>
      </div>

      {/* Banner de estado */}
      {confirmed ? (
        <div className="mb-5 flex items-start gap-3 rounded-xl border border-(--border-soft) bg-(--bg-soft) p-4">
          <CheckCircleIcon className="h-6 w-6 shrink-0 text-(--success)" />
          <div>
            <p className="font-semibold text-(--text-primary)">
              ¡Pedido {order.code} confirmado!
            </p>
            <p className="text-sm text-(--text-secondary)">
              Gracias por confirmar. Lo estamos preparando y te contactaremos
              para coordinar la entrega. No necesitas hacer nada más.
            </p>
          </div>
        </div>
      ) : (
        <div className="mb-5 rounded-xl border border-(--border-soft) bg-(--bg-soft) p-4">
          <p className="text-sm text-(--text-secondary)">
            Pedido{" "}
            <span className="font-semibold text-(--text-primary)">
              {order.code}
            </span>
            . Verifica que los datos estén correctos y confirma para que lo
            preparemos.
          </p>
        </div>
      )}

      {/* Productos */}
      <section className="mb-4">
        <h2 className="mb-2 text-sm font-semibold text-(--text-primary)">
          Productos
        </h2>
        <ul className="divide-y divide-(--border-soft) rounded-xl border border-(--border-soft)">
          {order.items?.map((it, i) => (
            <li key={i} className="flex items-center gap-3 p-3">
              <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-(--bg-soft)">
                {it.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={it.image}
                    alt={it.name}
                    className="h-14 w-14 object-cover"
                  />
                ) : null}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-(--text-primary)">
                  {it.name}
                </p>
                <p className="text-xs text-(--text-secondary)">
                  {it.color ? `${it.color} · ` : ""}Cantidad: {it.quantity}
                </p>
              </div>
              <p className="shrink-0 text-sm font-semibold text-(--text-primary)">
                {cop(it.price * it.quantity)}
              </p>
            </li>
          ))}
        </ul>
      </section>

      {/* Datos de entrega y pago */}
      <section className="mb-4 grid gap-3 sm:grid-cols-2">
        {order.customer?.name || order.customer?.address ? (
          <InfoCard icon={MapPinIcon} title="Entrega">
            {order.customer?.name ? (
              <p className="font-medium text-(--text-primary)">
                {order.customer.name}
              </p>
            ) : null}
            {order.customer?.address ? <p>{order.customer.address}</p> : null}
            {order.customer?.phone ? <p>Tel: {order.customer.phone}</p> : null}
            {order.delivery?.estimatedTime ? (
              <p className="mt-1 flex items-center gap-1 text-xs">
                <TruckIcon className="h-4 w-4" />
                {order.delivery.estimatedTime}
              </p>
            ) : null}
          </InfoCard>
        ) : null}
        <InfoCard icon={CreditCardIcon} title="Pago">
          <p className="font-medium text-(--text-primary)">
            {order.payment?.label}
          </p>
          {order.payment?.isPaidOnline ? (
            <p className="text-xs">Pago ya realizado en línea.</p>
          ) : (
            <p className="text-xs">Pagas al recibir tu pedido.</p>
          )}
        </InfoCard>
      </section>

      {/* Totales */}
      <section className="mb-6 rounded-xl border border-(--border-soft) p-4 text-sm">
        {order.subtotal != null ? (
          <Row label="Subtotal" value={cop(order.subtotal)} />
        ) : null}
        {order.shippingCost != null ? (
          <Row
            label="Envío"
            value={order.shippingCost ? cop(order.shippingCost) : "Gratis"}
          />
        ) : null}
        <div className="mt-2 flex items-center justify-between border-t border-(--border-soft) pt-2">
          <span className="font-semibold text-(--text-primary)">Total</span>
          <span className="text-lg font-bold text-(--text-primary)">
            {cop(order.total)}
          </span>
        </div>
      </section>

      {/* Acción */}
      {confirmed ? (
        <HomeButton url={order.store?.url} />
      ) : (
        <button
          type="button"
          onClick={handleConfirm}
          disabled={state === "confirming"}
          style={accent ? { backgroundColor: accent } : undefined}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-(--cta-primary) px-5 py-3.5 font-semibold text-white transition hover:opacity-95 disabled:opacity-60"
        >
          {state === "confirming" ? (
            <>
              <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              Confirmando…
            </>
          ) : (
            <>
              <CheckCircleIcon className="h-5 w-5" />
              Confirmar pedido
            </>
          )}
        </button>
      )}
    </Shell>
  );
}

function Shell({ children, wide }) {
  return (
    <div className="mx-auto flex min-h-[70vh] flex-col justify-center px-4 py-10">
      <div
        className={`mx-auto w-full ${
          wide ? "max-w-xl" : "max-w-lg"
        } rounded-2xl border border-(--border-soft) bg-(--bg-page) p-6 shadow-sm sm:p-8`}
      >
        {children}
      </div>
    </div>
  );
}

function InfoCard({ icon: Icon, title, children }) {
  return (
    <div className="rounded-xl border border-(--border-soft) p-3">
      <p className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-(--text-secondary)">
        <Icon className="h-4 w-4" />
        {title}
      </p>
      <div className="space-y-0.5 text-sm text-(--text-secondary)">
        {children}
      </div>
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex items-center justify-between py-0.5 text-(--text-secondary)">
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}

function HomeButton({ url }) {
  // La página puede abrirse desde el dominio central de Pegazo, así que el botón
  // debe llevar al dominio REAL de la tienda (url); si no lo sabemos, a "/".
  return (
    <a
      href={url || "/"}
      className="mt-6 inline-flex w-full items-center justify-center rounded-xl bg-(--cta-primary) px-5 py-3 font-semibold text-white transition hover:bg-(--cta-primary-hover)"
    >
      Volver a la tienda
    </a>
  );
}
