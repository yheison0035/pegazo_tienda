"use client";

import { useState } from "react";
import { ChevronDownIcon } from "@heroicons/react/24/outline";

/**
 * Preguntas frecuentes del producto (acordeón). Las escribe el dueño en el CRM
 * (ecommerceContent.faq) y solo llegan si el componente "faq" está habilitado
 * para el negocio. Si no hay FAQs, no se pinta nada.
 */
export default function ProductFaq({ product }) {
  const faq = Array.isArray(product?.content?.faq) ? product.content.faq : [];
  // El dueño puede marcar UNA pregunta como "abierta por defecto" (item.open).
  const defaultOpen = faq.findIndex((f) => f?.open === true);
  const [open, setOpen] = useState(defaultOpen >= 0 ? defaultOpen : null);

  if (faq.length === 0) return null;

  return (
    <section className="mt-6 rounded-lg border border-(--border-soft) bg-(--bg-page) p-4 sm:p-6">
      <h2 className="mb-4 text-lg font-semibold text-(--text-primary) sm:text-xl">
        Preguntas frecuentes
      </h2>
      <ul className="divide-y divide-(--border-soft)">
        {faq.map((item, i) => {
          const isOpen = open === i;
          return (
            <li key={i}>
              <button
                type="button"
                onClick={() => setOpen(isOpen ? null : i)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-3 py-3.5 text-left cursor-pointer"
              >
                <span className="text-sm font-medium text-(--text-primary) sm:text-base">
                  {item.q}
                </span>
                <ChevronDownIcon
                  className={`h-5 w-5 flex-none text-(--text-muted) transition-transform ${
                    isOpen ? "rotate-180" : ""
                  }`}
                />
              </button>
              {isOpen && (
                <p className="pb-4 text-sm leading-relaxed text-(--text-secondary) whitespace-pre-line">
                  {item.a}
                </p>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
