"use client";

import { useEffect, useState } from "react";
import {
  ArrowDownTrayIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import { useWebsiteContext } from "@/context/websiteContext";
import { getCompanyName, getLogo } from "@/lib/website";

const DISMISS_KEY = "pzg:pwa-install-dismissed";

// Banner discreto para instalar la tienda como app (usa el evento
// beforeinstallprompt de Chrome/Edge/Android). Aparece solo si:
//  - el navegador ofrece la instalación,
//  - la app no está ya instalada (display standalone),
//  - el cliente no lo descartó antes (se recuerda en localStorage).
// En iOS no existe el evento, así que el banner no se muestra (ahí se instala
// con "Compartir → Añadir a inicio").
export default function InstallPrompt() {
  const { website } = useWebsiteContext();
  const [deferred, setDeferred] = useState(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem(DISMISS_KEY) === "1") return;
    } catch {
      /* noop */
    }

    const standalone =
      window.matchMedia?.("(display-mode: standalone)").matches ||
      window.navigator.standalone === true;
    if (standalone) return;

    const onPrompt = (e) => {
      e.preventDefault();
      setDeferred(e);
      setVisible(true);
    };
    const onInstalled = () => setVisible(false);

    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const dismiss = () => {
    setVisible(false);
    try {
      localStorage.setItem(DISMISS_KEY, "1");
    } catch {
      /* noop */
    }
  };

  const install = async () => {
    if (!deferred) return;
    deferred.prompt();
    try {
      await deferred.userChoice;
    } catch {
      /* noop */
    }
    setDeferred(null);
    setVisible(false);
  };

  if (!visible) return null;

  const name = getCompanyName(website) || "la tienda";
  const logo = getLogo(website);

  return (
    <div className="fixed inset-x-0 bottom-0 z-997 flex justify-center px-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
      <div className="flex w-full max-w-md items-center gap-3 rounded-2xl border border-(--border-soft) bg-(--bg-page) p-3 shadow-(--shadow-lg)">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={logo}
          alt={name}
          className="h-11 w-11 flex-none rounded-xl border border-(--border-soft) bg-(--bg-soft) object-contain p-1"
        />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-(--text-primary)">
            Instala {name}
          </p>
          <p className="truncate text-xs text-(--text-muted)">
            Acceso directo y más rápido desde tu pantalla de inicio.
          </p>
        </div>
        <button
          type="button"
          onClick={install}
          className="flex flex-none items-center gap-1.5 rounded-xl bg-(--cta-primary) px-3 py-2 text-sm font-semibold text-(--text-inverted) transition hover:bg-(--cta-primary-hover) cursor-pointer"
        >
          <ArrowDownTrayIcon className="h-4 w-4" />
          Instalar
        </button>
        <button
          type="button"
          onClick={dismiss}
          aria-label="Ahora no"
          className="flex-none rounded-lg p-1 text-(--text-muted) transition hover:bg-(--bg-soft) cursor-pointer"
        >
          <XMarkIcon className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
