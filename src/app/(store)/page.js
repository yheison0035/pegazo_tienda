"use client";

import Footer from "@/components/layout/footer";
import Header from "@/components/layout/header";
import Main from "@/components/layout/main";
import { useWebsiteContext } from "@/context/websiteContext";
import { storeH1 } from "@/lib/seo";

export default function Home() {
  const { website } = useWebsiteContext();

  return (
    <>
      {/* H1 de la home (nombre + tipo de negocio): va sr-only para no alterar el
          diseño del hero, pero da a buscadores la señal on-page principal. */}
      <h1 className="sr-only">{storeH1(website)}</h1>
      <Header />
      <Main />
      <Footer />
    </>
  );
}
