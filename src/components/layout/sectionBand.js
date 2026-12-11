/**
 * Banda a todo el ancho con su propio fondo. Alternar fondos entre secciones da
 * ritmo a la home (en vez de una sola columna gris) y separa visualmente cada
 * bloque. El contenido queda centrado en el contenedor estándar.
 *
 * Se envuelve DENTRO de cada sección (después de su posible `return null`), así
 * una sección vacía no deja una banda de color vacía.
 */
export default function Band({ bg = "page", offer = false, children }) {
  const bgClass = bg === "soft" ? "bg-(--bg-soft)" : "bg-(--bg-page)";
  return (
    <section
      className={offer ? "" : bgClass}
      // La banda de ofertas lleva un tinte sutil del color de acción para que
      // destaque sin romper el tema (se recalcula con el tema de cada empresa).
      style={
        offer
          ? {
              background:
                "color-mix(in srgb, var(--cta-primary) 6%, var(--bg-page))",
            }
          : undefined
      }
    >
      <div className="mx-auto max-w-7xl px-4 py-12 sm:py-16 md:px-6 lg:px-8">
        {children}
      </div>
    </section>
  );
}
