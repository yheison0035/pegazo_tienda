import SimpleHeader from "@/components/layout/checkout/components/simpleHeader";
import CheckoutProviderWrapper from "@/context/checkoutProviderWrapper";

// El checkout (y su resultado) no deben indexarse: son páginas transaccionales
// y privadas, sin valor para buscadores. noindex, pero follow para no cortar el
// rastreo de enlaces internos.
export const metadata = {
  robots: { index: false, follow: true },
};

export default function CheckoutLayout({ children }) {
  return (
    <CheckoutProviderWrapper>
      <SimpleHeader />
      <main className="min-h-screen bg-(--bg-soft)">{children}</main>
    </CheckoutProviderWrapper>
  );
}
