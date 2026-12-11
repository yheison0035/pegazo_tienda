/**
 * Paquete de tema "default" = el diseño ACTUAL de la tienda.
 *
 * Son re-exportaciones de los componentes que ya existen, así el default no
 * cambia en nada mientras montamos la arquitectura de temas. Los temas nuevos
 * (neon, minimal, etc.) redefinen solo los slots que quieran; lo que no
 * redefinan cae a este paquete.
 *
 * Ver el contrato en `src/themes/contract.md`.
 */

import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import SimpleHeader from "@/components/layout/checkout/components/simpleHeader";
import Home from "@/components/layout/main";
import CategoryView from "@/components/layout/catalog/catalogClient";
import ProductView from "@/components/layout/pdp/productPage";
import CartDrawer from "@/components/layout/cart/cartDrawer";
import CheckoutView from "@/components/layout/checkout/checkoutView";
import AccountView from "@/components/layout/account/accountView";

const defaultTheme = {
  Header,
  Footer,
  SimpleHeader,
  Home,
  CategoryView,
  ProductView,
  CartDrawer,
  CheckoutView,
  AccountView,
};

export default defaultTheme;
