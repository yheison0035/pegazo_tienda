"use client";

import { useCallback, useEffect, useState } from "react";

// Historial de búsquedas del cliente (como Mercado Libre): se guarda en el
// navegador (localStorage), nunca en el servidor. Solo texto que el propio
// cliente buscó; se puede borrar una a una o todas.
const KEY = "pzg:recent-searches";
const MAX = 8;

function read() {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr.filter((t) => typeof t === "string") : [];
  } catch {
    return [];
  }
}

function write(list) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    /* modo privado o storage lleno: no es crítico */
  }
}

export default function useRecentSearches() {
  const [recent, setRecent] = useState([]);

  // Se lee en el cliente tras montar para no romper el render del servidor.
  useEffect(() => {
    setRecent(read());
  }, []);

  const add = useCallback((term) => {
    const t = String(term || "").trim();
    if (t.length < 2) return;
    setRecent((prev) => {
      const next = [t, ...prev.filter((x) => x.toLowerCase() !== t.toLowerCase())].slice(0, MAX);
      write(next);
      return next;
    });
  }, []);

  const remove = useCallback((term) => {
    setRecent((prev) => {
      const next = prev.filter((x) => x.toLowerCase() !== String(term).toLowerCase());
      write(next);
      return next;
    });
  }, []);

  const clear = useCallback(() => {
    setRecent([]);
    write([]);
  }, []);

  return { recent, add, remove, clear };
}
