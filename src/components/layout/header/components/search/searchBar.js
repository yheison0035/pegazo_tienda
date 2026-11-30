"use client";

import {
  MagnifyingGlassIcon,
  MicrophoneIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import useProducts from "@/lib/utils/api/hooks/useProducts";
import useRecentSearches from "@/hooks/useRecentSearches";
import useVoiceSearch from "@/hooks/useVoiceSearch";
import { useIsMobile } from "@/hooks/useIsMobile";
import Portal from "@/components/ui/portal";
import SearchResults from "./searchResult";
import SearchPanel from "./searchPanel";

export default function SearchBar() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [open, setOpen] = useState(false);
  const [searched, setSearched] = useState(false); // ya corrió una búsqueda
  const [activeIndex, setActiveIndex] = useState(-1); // fila marcada con teclado

  const { searchProducts, loading } = useProducts();
  const { recent, add, remove, clear } = useRecentSearches();
  const isMobile = useIsMobile();
  const router = useRouter();
  const containerRef = useRef(null);
  const inputRef = useRef(null);
  const mobileInputRef = useRef(null);

  const term = query.trim();
  const typing = term.length >= 2;
  const navItems = results.slice(0, 8);

  const focusInput = useCallback(() => {
    (mobileInputRef.current || inputRef.current)?.focus();
  }, []);

  // Búsqueda por voz: al dictar, llena el input (el efecto de abajo busca).
  const handleVoice = useCallback(
    (text) => {
      setQuery(text);
      setOpen(true);
      focusInput();
    },
    [focusInput],
  );
  const voice = useVoiceSearch(handleVoice);

  // Resultados mientras escribe, con debounce real (~250 ms).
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
        const data = Array.isArray(res?.data)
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

  // Al cambiar lo escrito o los resultados, se reinicia la fila marcada.
  useEffect(() => {
    setActiveIndex(-1);
  }, [term, results]);

  // Guarda el término buscado en el historial (recientes).
  const remember = useCallback((t) => add(t), [add]);

  const pickTerm = useCallback(
    (t) => {
      setQuery(t);
      setOpen(true);
      focusInput();
    },
    [focusInput],
  );

  // Teclado sobre los resultados: ↑ ↓ para moverse, Enter para abrir el
  // producto marcado (sin marcar, Enter envía la búsqueda).
  const onInputKeyDown = useCallback(
    (e) => {
      if (!typing || navItems.length === 0) return;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setOpen(true);
        setActiveIndex((i) => (i + 1) % navItems.length);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setOpen(true);
        setActiveIndex((i) => (i <= 0 ? navItems.length - 1 : i - 1));
      } else if (e.key === "Enter" && activeIndex >= 0) {
        const p = navItems[activeIndex];
        if (p) {
          e.preventDefault();
          remember(p.name || term);
          setOpen(false);
          router.push(`/${p.category}/${p.slug}`);
        }
      }
    },
    [typing, navItems, activeIndex, term, router, remember],
  );

  // Cerrar al hacer clic fuera (solo escritorio; en móvil es pantalla completa).
  useEffect(() => {
    function handleClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    if (!isMobile) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isMobile]);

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

  // Bloquea el scroll del fondo mientras el buscador está a pantalla completa.
  const mobileFull = isMobile && open;
  useEffect(() => {
    if (!mobileFull) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileFull]);

  const showResults = open && typing;
  const showPanel = open && !typing;

  const dropdownProps = {
    results,
    loading: loading && !searched,
    searched,
    term,
    activeIndex,
    onHoverItem: setActiveIndex,
    onPickTerm: pickTerm,
    onPick: (name) => {
      remember(name || term);
      setOpen(false);
    },
  };
  const panelProps = {
    onPickTerm: pickTerm,
    onClose: () => setOpen(false),
    recent,
    onRemoveRecent: remove,
    onClearRecent: clear,
  };

  // Barra (input + limpiar + micrófono + lupa). Se reutiliza en escritorio y en
  // el overlay móvil con su propio ref.
  const renderForm = (ref, autoFocus = false) => (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (typing) {
          remember(term);
          setOpen(true);
        }
      }}
      className="
        flex w-full flex-1 items-stretch overflow-hidden
        rounded-lg border border-(--border-soft) bg-(--bg-page)
        shadow-(--shadow-sm) transition
        focus-within:border-(--brand-primary)
        focus-within:ring-2 focus-within:ring-(--brand-primary)/30
      "
    >
      <input
        ref={ref}
        autoFocus={autoFocus}
        type="search"
        aria-label="Buscar productos"
        placeholder="Buscar productos, marcas y más…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onFocus={() => setOpen(true)}
        onKeyDown={onInputKeyDown}
        role="combobox"
        aria-expanded={showResults}
        aria-autocomplete="list"
        className="
          min-w-0 flex-1
          bg-transparent px-4 py-2.5
          text-(--text-primary) placeholder:text-(--text-muted)
          outline-none
          [&::-webkit-search-cancel-button]:appearance-none
        "
      />

      {query && (
        <button
          type="button"
          aria-label="Limpiar"
          onClick={() => {
            setQuery("");
            focusInput();
          }}
          className="flex flex-none items-center px-2 text-(--text-muted) transition hover:text-(--text-primary) cursor-pointer"
        >
          <XMarkIcon className="h-5 w-5" />
        </button>
      )}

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
  );

  const voiceNotice = voice.listening && (
    <div className="rounded-xl border border-(--border-soft) bg-(--bg-page) px-4 py-3 text-sm text-(--text-secondary) shadow-(--shadow-sm)">
      <span className="flex items-center gap-2">
        <MicrophoneIcon className="h-5 w-5 text-(--cta-primary) animate-pulse" />
        Escuchando… di lo que buscas
      </span>
    </div>
  );

  return (
    <>
      {/* ---------- MÓVIL: buscador a pantalla completa (como ML) ---------- */}
      {mobileFull && (
        <Portal>
          <div className="fixed inset-0 z-1000 flex flex-col bg-(--bg-page)">
            <div className="flex items-center gap-2 border-b border-(--border-soft) p-3">
              {renderForm(mobileInputRef, true)}
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="flex-none px-1 text-sm font-semibold text-(--text-secondary) cursor-pointer"
              >
                Cancelar
              </button>
            </div>
            <div className="flex-1 space-y-3 overflow-y-auto p-3">
              {voiceNotice}
              {!voice.listening && showPanel && (
                <SearchPanel embedded {...panelProps} />
              )}
              {!voice.listening && showResults && (
                <SearchResults embedded {...dropdownProps} />
              )}
            </div>
          </div>
        </Portal>
      )}

      {/* ---------- ESCRITORIO: dropdown bajo la barra ---------- */}
      {open && !isMobile && (
        <div
          className="fixed inset-0 z-998 bg-black/20 backdrop-blur-[1px]"
          onClick={() => setOpen(false)}
        />
      )}

      <div ref={containerRef} className="relative z-999 w-full max-w-3xl">
        {renderForm(inputRef)}

        {!isMobile && (
          <>
            {voice.listening && (
              <div className="absolute top-full z-999 mt-2 w-full">
                {voiceNotice}
              </div>
            )}
            {!voice.listening && showPanel && <SearchPanel {...panelProps} />}
            {!voice.listening && showResults && (
              <SearchResults {...dropdownProps} />
            )}
          </>
        )}
      </div>
    </>
  );
}
