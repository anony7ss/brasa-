import Image from "next/image";
import { MenuCatalog } from "@/components/product-menu";
import { OrganicDivider } from "@/components/sections";
import { StarIcon } from "@/components/icons";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "Cardápio",
  "Escolha seu burger, personalize os adicionais e monte seu pedido com acompanhamentos, bebidas e molhos.",
  "/cardapio",
);

export default function MenuPage() {
  return (
    <>
      <section className="menu-hero" data-nav-tone="light" data-theme-color="#471c24">
        <div className="menu-hero-copy">
          <h1 data-split>Fome de<br /><em>quê?</em></h1>
          <p>Escolha o seu, capriche nos extras e deixe o resto com a brasa.</p>
          <a href="#escolher" className="button button-yellow">Encontrar meu favorito <span aria-hidden="true">↓</span></a>
        </div>
        <div className="menu-hero-media" data-parallax>
          <Image
            src="/images/original-cutout.webp"
            width={900}
            height={770}
            alt="Hambúrguer com queijo, picles e salada"
            sizes="(max-width: 700px) 80vw, 45vw"
            loading="eager"
          />
          <StarIcon className="menu-hero-star" />
        </div>
        <OrganicDivider />
      </section>
      <MenuCatalog />
    </>
  );
}
