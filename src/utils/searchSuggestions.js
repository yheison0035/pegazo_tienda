// Sugerencias de términos (autocompletar) derivadas de los productos que ya
// devolvió la búsqueda — al estilo Mercado Libre, pero sin pedir nada extra al
// servidor. Propone marcas y frases cortas de los nombres que contienen lo que
// el cliente escribió, sin repetir el término exacto.
export function buildSuggestions(results, term, limit = 5) {
  const t = String(term || "").toLowerCase().trim();
  if (!t || !Array.isArray(results)) return [];

  const seen = new Set([t]);
  const out = [];
  const push = (value) => {
    const v = String(value || "").trim();
    const key = v.toLowerCase();
    if (!v || v.length < 2 || seen.has(key)) return;
    if (!key.includes(t)) return;
    seen.add(key);
    out.push(v);
  };

  // 1) Marcas (lo más útil para afinar).
  for (const p of results) push(p?.brand);

  // 2) Frases cortas (primeras palabras) de los nombres de producto.
  for (const p of results) {
    const words = String(p?.name || "").split(/\s+/).filter(Boolean);
    if (words.length >= 2) push(words.slice(0, 3).join(" "));
  }

  return out.slice(0, limit);
}
