"use client";

import { useCallback, useEffect, useRef, useState } from "react";

// Búsqueda por voz (como el micrófono de Mercado Libre). Usa la Web Speech API
// del navegador (SpeechRecognition). Si el navegador no la soporta —p. ej.
// Firefox— `supported` es false y el botón del micrófono no se muestra.
//
// onResult(texto) se llama con lo que dictó el cliente; onResult se guarda en un
// ref para no reiniciar el reconocimiento en cada render.
export default function useVoiceSearch(onResult) {
  const [supported, setSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef(null);
  const onResultRef = useRef(onResult);

  useEffect(() => {
    onResultRef.current = onResult;
  }, [onResult]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();
    recognition.lang = "es-CO";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.continuous = false;

    recognition.onresult = (event) => {
      const transcript = event?.results?.[0]?.[0]?.transcript || "";
      const clean = transcript.trim().replace(/\.$/, "");
      if (clean) onResultRef.current?.(clean);
    };
    recognition.onend = () => setListening(false);
    recognition.onerror = () => setListening(false);

    recognitionRef.current = recognition;
    setSupported(true);

    return () => {
      try {
        recognition.abort();
      } catch {
        /* noop */
      }
    };
  }, []);

  const start = useCallback(() => {
    const recognition = recognitionRef.current;
    if (!recognition || listening) return;
    try {
      setListening(true);
      recognition.start();
    } catch {
      setListening(false);
    }
  }, [listening]);

  const stop = useCallback(() => {
    try {
      recognitionRef.current?.stop();
    } catch {
      /* noop */
    }
    setListening(false);
  }, []);

  return { supported, listening, start, stop };
}
