"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { confirmOrder } from "@/lib/utils/api/routes/orders";
import {
  CheckCircleIcon,
  ExclamationTriangleIcon,
} from "@heroicons/react/24/solid";

export default function ConfirmClient() {
  const params = useSearchParams();
  const token = params.get("t");
  const [state, setState] = useState("loading"); // loading | ok | already | error
  const [code, setCode] = useState("");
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
        const res = await confirmOrder(token);
        setCode(res?.code || "");
        setState(res?.alreadyConfirmed ? "already" : "ok");
      } catch {
        setState("error");
      }
    })();
  }, [token]);

  const isOk = state === "ok" || state === "already";

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-lg flex-col items-center justify-center px-4 py-12 text-center">
      <div className="w-full rounded-2xl border border-(--border-soft) bg-(--bg-page) p-8 shadow-sm">
        {state === "loading" ? (
          <>
            <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-(--border-soft) border-t-(--brand-accent)" />
            <p className="text-(--text-secondary)">Confirmando tu pedido…</p>
          </>
        ) : isOk ? (
          <>
            <CheckCircleIcon className="mx-auto mb-3 h-16 w-16 text-(--success)" />
            <h1 className="text-2xl font-bold text-(--text-primary)">
              {state === "already"
                ? "Tu pedido ya estaba confirmado"
                : "¡Pedido confirmado!"}
            </h1>
            <p className="mt-2 text-(--text-secondary)">
              {code ? (
                <>
                  Pedido{" "}
                  <span className="font-semibold text-(--text-primary)">
                    {code}
                  </span>
                  .{" "}
                </>
              ) : null}
              Gracias por confirmar. Lo estamos preparando y te contactaremos
              para coordinar la entrega. Pagas al recibir.
            </p>
          </>
        ) : (
          <>
            <ExclamationTriangleIcon className="mx-auto mb-3 h-16 w-16 text-(--warning)" />
            <h1 className="text-2xl font-bold text-(--text-primary)">
              No pudimos confirmar el pedido
            </h1>
            <p className="mt-2 text-(--text-secondary)">
              El enlace no es válido o expiró. Si ya hiciste tu pedido, no te
              preocupes: también te contactaremos para coordinar la entrega.
            </p>
          </>
        )}

        <Link
          href="/"
          className="mt-6 inline-flex items-center justify-center rounded-xl bg-(--cta-primary) px-5 py-3 font-semibold text-white transition hover:bg-(--cta-primary-hover)"
        >
          Volver a la tienda
        </Link>
      </div>
    </div>
  );
}
