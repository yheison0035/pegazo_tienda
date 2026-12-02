import apiFetch from "../../auth/client";

/**
 * Consulta pública del estado de un pedido. Seguro: exige número de pedido o guía
 * + cédula (ambos deben coincidir en el mismo pedido). No requiere sesión.
 */
export async function trackOrder({ ref, document }) {
  const query = new URLSearchParams({ ref: ref || "", document: document || "" });
  return apiFetch(`/ecommerce/order/track?${query.toString()}`, {
    auth: false,
  });
}

// Detalle completo de un pedido del cliente logueado (requiere sesión).
export async function getMyOrder(code) {
  return apiFetch(`/ecommerce/orders/${encodeURIComponent(code)}`);
}

// Resumen del pedido para la página de confirmación (el cliente revisa antes de
// confirmar). Solo con el token, sin sesión.
export async function getOrderByToken(token) {
  const query = new URLSearchParams({ t: token || "" });
  return apiFetch(`/ecommerce/order/by-token?${query.toString()}`, {
    auth: false,
  });
}

// Confirma el pedido con el token del enlace del WhatsApp/correo.
export async function confirmOrder(token) {
  return apiFetch("/ecommerce/order/confirm", {
    method: "POST",
    auth: false,
    body: JSON.stringify({ token }),
  });
}
