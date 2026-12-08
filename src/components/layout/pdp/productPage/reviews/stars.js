"use client";

import { StarIcon as StarSolid } from "@heroicons/react/24/solid";
import { StarIcon as StarOutline } from "@heroicons/react/24/outline";

/**
 * Fila de estrellas de solo lectura (admite medias estrellas visuales mediante
 * un recorte). `value` 0..5, `size` en px.
 */
export default function Stars({ value = 0, size = 16, className = "" }) {
  const v = Math.max(0, Math.min(5, Number(value) || 0));
  return (
    <span
      className={`inline-flex items-center ${className}`}
      aria-label={`${v} de 5 estrellas`}
    >
      {[0, 1, 2, 3, 4].map((i) => {
        const fill = Math.max(0, Math.min(1, v - i)); // 0..1 de esta estrella
        return (
          <span
            key={i}
            className="relative inline-block"
            style={{ width: size, height: size }}
          >
            <StarOutline
              className="absolute inset-0 text-(--text-muted) opacity-50"
              style={{ width: size, height: size }}
            />
            {fill > 0 && (
              <span
                className="absolute inset-0 overflow-hidden"
                style={{ width: `${fill * 100}%` }}
              >
                <StarSolid
                  className="text-amber-400"
                  style={{ width: size, height: size }}
                />
              </span>
            )}
          </span>
        );
      })}
    </span>
  );
}
