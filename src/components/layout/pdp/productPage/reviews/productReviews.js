"use client";

import { useCallback, useEffect, useState } from "react";
import {
  CheckBadgeIcon,
  ChatBubbleLeftRightIcon,
} from "@heroicons/react/24/outline";
import { StarIcon as StarSolid } from "@heroicons/react/24/solid";
import useReviews from "@/lib/utils/api/hooks/useReviews";
import Stars from "./stars";

const PAGE_SIZE = 10;

function formatDate(value) {
  try {
    return new Date(value).toLocaleDateString("es-CO", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  } catch {
    return "";
  }
}

// Selector de estrellas interactivo para el formulario.
function RatingInput({ value, onChange }) {
  const [hover, setHover] = useState(0);
  const active = hover || value;
  return (
    <div className="flex items-center gap-1" role="radiogroup" aria-label="Calificación">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={`${n} estrella${n > 1 ? "s" : ""}`}
          onMouseEnter={() => setHover(n)}
          onMouseLeave={() => setHover(0)}
          onClick={() => onChange(n)}
          className="cursor-pointer p-0.5"
        >
          <StarSolid
            className={`h-8 w-8 transition ${
              n <= active ? "text-amber-400" : "text-(--text-muted) opacity-40"
            }`}
          />
        </button>
      ))}
    </div>
  );
}

export default function ProductReviews({ productSlug, initialRating = null }) {
  const { fetchReviews, submitReview, submitting } = useReviews();
  const [data, setData] = useState(null); // { enabled, items, total, summary, config }
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    rating: 0,
    authorName: "",
    title: "",
    comment: "",
    authorEmail: "",
  });
  const [formError, setFormError] = useState(null);
  const [done, setDone] = useState(null); // mensaje tras enviar

  const load = useCallback(
    async (p = 1) => {
      try {
        const res = await fetchReviews(productSlug, { page: p, pageSize: PAGE_SIZE });
        setData(res);
        setItems((prev) => (p === 1 ? res.items || [] : [...prev, ...(res.items || [])]));
        setPage(p);
      } catch {
        /* el hook ya setea error; la sección simplemente no se muestra */
      }
    },
    [fetchReviews, productSlug],
  );

  useEffect(() => {
    load(1);
  }, [load]);

  // Componente apagado para este negocio → no se muestra nada.
  if (!data || data.enabled === false) return null;

  const summary = data.summary || { average: 0, count: 0, breakdown: {} };
  const total = data.total || 0;
  const hasMore = items.length < total;

  const update = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setFormError(null);
    if (!form.rating) return setFormError("Elige una calificación de 1 a 5 estrellas.");
    if (form.authorName.trim().length < 3)
      return setFormError("Escribe tu nombre.");
    if (form.comment.trim().length < 5)
      return setFormError("Cuéntanos un poco más sobre el producto.");
    try {
      const res = await submitReview(productSlug, {
        rating: form.rating,
        authorName: form.authorName.trim(),
        title: form.title.trim() || undefined,
        comment: form.comment.trim(),
        authorEmail: form.authorEmail.trim() || undefined,
      });
      setForm({ rating: 0, authorName: "", title: "", comment: "", authorEmail: "" });
      setShowForm(false);
      setDone(
        res?.pending
          ? "¡Gracias! Tu reseña se publicará cuando la revisemos."
          : "¡Gracias por tu reseña!",
      );
      // Si quedó aprobada al instante, recárgala.
      if (!res?.pending) load(1);
    } catch (err) {
      setFormError(err.message || "No se pudo enviar la reseña.");
    }
  };

  return (
    <section
      id="resenas"
      className="mt-6 scroll-mt-24 rounded-lg border border-(--border-soft) bg-(--bg-page) p-4 sm:p-6"
    >
      <h2 className="mb-5 text-lg font-semibold text-(--text-primary) sm:text-xl">
        Opiniones del producto
      </h2>

      {/* Resumen */}
      {summary.count > 0 ? (
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
          <div className="flex flex-col items-center justify-center sm:w-40">
            <span className="text-5xl font-bold text-(--text-primary)">
              {summary.average.toFixed(1)}
            </span>
            <Stars value={summary.average} size={20} className="mt-1" />
            <span className="mt-1 text-xs text-(--text-muted)">
              {summary.count} {summary.count === 1 ? "opinión" : "opiniones"}
            </span>
          </div>
          <div className="flex-1 space-y-1.5">
            {[5, 4, 3, 2, 1].map((n) => {
              const c = summary.breakdown?.[n] || 0;
              const pct = summary.count ? (c / summary.count) * 100 : 0;
              return (
                <div key={n} className="flex items-center gap-2 text-xs">
                  <span className="w-3 text-(--text-muted)">{n}</span>
                  <StarSolid className="h-3.5 w-3.5 text-amber-400" />
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-(--bg-soft)">
                    <div
                      className="h-full rounded-full bg-amber-400"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="w-6 text-right text-(--text-muted)">{c}</span>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <p className="text-sm text-(--text-muted)">
          Este producto aún no tiene opiniones. ¡Sé el primero en opinar!
        </p>
      )}

      {/* Mensaje de confirmación tras enviar */}
      {done && (
        <p className="mt-4 rounded-lg bg-(--success)/10 px-4 py-3 text-sm font-medium text-(--success)">
          {done}
        </p>
      )}

      {/* Botón / Formulario */}
      <div className="mt-5">
        {!showForm ? (
          <button
            onClick={() => {
              setShowForm(true);
              setDone(null);
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-(--cta-primary) px-4 py-2.5 text-sm font-semibold text-(--cta-primary) transition hover:bg-(--bg-soft) cursor-pointer"
          >
            <ChatBubbleLeftRightIcon className="h-5 w-5" />
            Escribir una opinión
          </button>
        ) : (
          <form
            onSubmit={onSubmit}
            className="space-y-4 rounded-xl border border-(--border-soft) bg-(--bg-soft) p-4 sm:p-5"
          >
            <div>
              <label className="mb-1.5 block text-sm font-medium text-(--text-primary)">
                Tu calificación
              </label>
              <RatingInput
                value={form.rating}
                onChange={(n) => setForm((f) => ({ ...f, rating: n }))}
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                value={form.authorName}
                onChange={update("authorName")}
                placeholder="Tu nombre"
                maxLength={80}
                className="w-full rounded-lg border border-(--border-soft) bg-(--bg-page) px-3 py-2.5 text-sm text-(--text-primary) outline-none focus:border-(--cta-primary)"
              />
              <input
                value={form.title}
                onChange={update("title")}
                placeholder="Título (opcional)"
                maxLength={120}
                className="w-full rounded-lg border border-(--border-soft) bg-(--bg-page) px-3 py-2.5 text-sm text-(--text-primary) outline-none focus:border-(--cta-primary)"
              />
            </div>
            <textarea
              value={form.comment}
              onChange={update("comment")}
              placeholder="Cuéntanos tu experiencia con el producto…"
              rows={4}
              maxLength={1500}
              className="w-full rounded-lg border border-(--border-soft) bg-(--bg-page) px-3 py-2.5 text-sm text-(--text-primary) outline-none focus:border-(--cta-primary)"
            />
            <input
              value={form.authorEmail}
              onChange={update("authorEmail")}
              type="email"
              placeholder="Correo (opcional, no se publica)"
              maxLength={160}
              className="w-full rounded-lg border border-(--border-soft) bg-(--bg-page) px-3 py-2.5 text-sm text-(--text-primary) outline-none focus:border-(--cta-primary)"
            />
            {formError && (
              <p className="text-sm font-medium text-(--danger)">{formError}</p>
            )}
            <div className="flex items-center gap-3">
              <button
                type="submit"
                disabled={submitting}
                className="rounded-xl bg-(--cta-primary) px-5 py-2.5 text-sm font-bold text-white transition hover:bg-(--cta-primary-hover) disabled:opacity-50 cursor-pointer"
              >
                {submitting ? "Enviando…" : "Enviar opinión"}
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="text-sm font-medium text-(--text-muted) hover:underline cursor-pointer"
              >
                Cancelar
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Lista de reseñas */}
      {items.length > 0 && (
        <ul className="mt-6 divide-y divide-(--border-soft)">
          {items.map((r) => (
            <li key={r.id} className="py-5">
              <div className="flex flex-wrap items-center gap-2">
                <Stars value={r.rating} size={15} />
                <span className="text-sm font-semibold text-(--text-primary)">
                  {r.authorName}
                </span>
                {r.verifiedPurchase && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-(--success)/10 px-2 py-0.5 text-[11px] font-semibold text-(--success)">
                    <CheckBadgeIcon className="h-3.5 w-3.5" />
                    Compra verificada
                  </span>
                )}
                <span className="text-xs text-(--text-muted)">
                  {formatDate(r.createdAt)}
                </span>
              </div>
              {r.title && (
                <p className="mt-2 text-sm font-semibold text-(--text-primary)">
                  {r.title}
                </p>
              )}
              <p className="mt-1 text-sm leading-relaxed text-(--text-secondary)">
                {r.comment}
              </p>
              {r.reply && (
                <div className="mt-3 rounded-lg border-l-2 border-(--cta-primary) bg-(--bg-soft) px-3 py-2">
                  <p className="text-xs font-semibold text-(--text-primary)">
                    Respuesta de la tienda
                  </p>
                  <p className="mt-0.5 text-sm text-(--text-secondary)">{r.reply}</p>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      {hasMore && (
        <button
          onClick={() => load(page + 1)}
          className="mt-4 w-full rounded-xl border border-(--border-soft) py-2.5 text-sm font-semibold text-(--text-primary) transition hover:bg-(--bg-soft) cursor-pointer"
        >
          Ver más opiniones
        </button>
      )}
    </section>
  );
}
