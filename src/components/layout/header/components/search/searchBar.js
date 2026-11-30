"use client";

import {
  MagnifyingGlassIcon,
  MicrophoneIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import { useState, useEffect, useRef, useCallback } from "react";
import useProducts from "@/lib/utils/api/hooks/useProducts";
import useRecentSearches from "@/hooks/useRecentSearches";
import useVoiceSearch from "@/hooks/useVoiceSearch";
import SearchResults from "./searchResult";
import SearchPanel from "./searchPanel";

export default function SearchBar() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [open, setOpen] = useState(false);
  const [searched, setSearched] = useState(false); // ya corrió una búsqueda

  const { searchProducts, loading } = useProducts();
  const { recent, add, remove, clear } = useRecentSearches();
  const containerRef = useRef(null);
  const inputRef = useRef(null);

  const term = query.trim();
  const typing = term.length >= 2;

  // Búsqueda por voz: al dictar, llena el input (el efecto de abajo busca).
  const handleVoice = useCallback((text) => {
    setQuery(text);
    setOpen(true);
    inputRef.current?.focus();
  }, []);
  const voice = useVoiceSearch(handleVoice);

  // Resultados mientras escribe, con debounce real (una sola petición cuando
  // el cliente deja de teclear ~250 ms) en vez de una por tecla.
  useEffect(() => {
    if (!typing) {
      setResults([]);
      setSearched(false);
      return;
    }
    let alive = true;
    setSearched(false);
    const id = setTimeout(async () => {
      try {
        const res = await searchProducts(term);
        const data = res?.success && Array.isArray(res.data)
          ? res.data
          : Array.isArray(res?.data)
            ? res.data
            : Array.isArray(res)
              ? res
              : [];
        if (alive) {
          setResults(data);
          setSearched(true);
        }
      } catch {
        if (alive) {
          setResults([]);
          setSearched(true);
        }
      }
    }, 250);
    return () => {
      alive = false;
      clearTimeout(id);
    };
  }, [term, typing, searchProducts]);

  // Cerrar al hacer clic fuera.
  useEffect(() => {
    function handleClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Cerrar con Escape.
  useEffect(() => {
    function onKey(e) {
      if (e.key === "Escape") {
        setOpen(false);
        inputRef.current?.blur();
      }
    }
    if (open) document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  // Registra el término buscado en el historial (recientes).
  const remember = useCallback((t) => add(t), [add]);

  const pickTerm = useCallback((t) => {
    setQuery(t);
    setOpen(true);
    inputRef.current?.focus();
  }, []);

  const showResults = open && typing;
  const showPanel = open && !typing;

  return (
    <>
      {/* Scrim: al abrir el buscador atenúa el fondo y enfoca la búsqueda. */}
      {open && (
        <div
          className="fixed inset-0 z-998 bg-black/20 backdrop-blur-[1px]"
          onClick={() => setOpen(false)}
        />
      )}

      <div ref={containerRef} className="relative z-999 w-full max-w-3xl">
        {/* Barra estilo Mercado Libre: input + micrófono + botón de búsqueda */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (typing) {
              remember(term);
              setOpen(true);
            }
          }}
          className="
            flex w-full items-stretch overflow-hidden
            rounded-lg border border-(--border-soft) bg-(--bg-page)
            shadow-(--shadow-sm) transition
            focus-within:border-(--brand-primary)
            focus-within:ring-2 focus-within:ring-(--brand-primary)/30
          "
        >
          <input
            ref={inputRef}
            type="search"
            aria-label="Buscar productos"
            placeholder="Buscar productos, marcas y más…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setOpen(true)}
            className="
              min-w-0 flex-1
              bg-transparent px-4 py-2.5
              text-(--text-primary) placeholder:text-(--text-muted)
              outline-none
              [&::-webkit-search-cancel-button]:appearance-none
            "
          />

          {/* Limpiar (cuando hay texto) */}
          {query && (
            <button
              type="button"
              aria-label="Limpiar"
              onClick={() => {
                setQuery("");
                inputRef.current?.focus();
              }}
              className="flex flex-none items-center px-2 text-(--text-muted) transition hover:text-(--text-primary) cursor-pointer"
            >
              <XMarkIcon className="h-5 w-5" />
            </button>
          )}

          {/* Micrófono (búsqueda por voz) — solo si el navegador lo soporta */}
          {voice.supported && (
            <button
              type="button"
              aria-label="Buscar por voz"
              onClick={() => (voice.listening ? voice.stop() : voice.start())}
              className={`flex flex-none items-center px-3 transition cursor-pointer ${
                voice.listening
                  ? "text-(--cta-primary) animate-pulse"
                  : "text-(--text-muted) hover:text-(--brand-primary)"
              }`}
            >
              <MicrophoneIcon className="h-5 w-5" />
            </button>
          )}

          <button
            type="submit"
            aria-label="Buscar"
            className="
              flex flex-none items-center justify-center
              px-4 sm:px-6
              bg-(--cta-primary) text-(--text-inverted)
              transition hover:bg-(--cta-primary-hover)
              cursor-pointer
            "
          >
            <MagnifyingGlassIcon className="h-5 w-5" />
          </button>
        </form>

        {/* Aviso mientras escucha el micrófono */}
        {voice.listening && (
          <div className="absolute top-full z-999 mt-2 w-full rounded-xl border border-(--border-soft) bg-(--bg-page) px-4 py-3 text-sm text-(--text-secondary) shadow-(--shadow-lg)">
            <span className="flex items-center gap-2">
              <MicrophoneIcon className="h-5 w-5 text-(--cta-primary) animate-pulse" />
              Escuchando… di lo que buscas
            </span>
          </div>
        )}

        {/* Panel inicial (sin escribir) */}
        {showPanel && !voice.listening && (
          <SearchPanel
            onPickTerm={pickTerm}
            onClose={() => setOpen(false)}
            recent={recent}
            onRemoveRecent={remove}
            onClearRecent={clear}
          />
        )}

        {/* Resultados mientras escribe */}
        {showResults && !voice.listening && (
          <SearchResults
            results={results}
            loading={loading && !searched}
            searched={searched}
            term={term}
            onPick={(name) => {
              remember(name || term);
              setOpen(false);
            }}
          />
        )}
      </div>
    </>
  );
}
