import type { Metadata } from "next";
import { brand } from "@/config/brand";
import { TransitionLink } from "@/providers/transition-provider";
import { ArrowIcon, StarIcon } from "@/components/icons";
import { FinalCTA, OrganicDivider } from "@/components/sections";

export const metadata: Metadata = {
  title: "Unidades",
  description: `Encontre a unidade ${brand.name} mais perto de você: Pinhais, Batel e Ca'dore.`,
};

export default function UnidadesPage() {
  return (
    <>
      <section className="units-hero" data-nav-tone="light" data-theme-color="#e73525">
        <div className="units-hero-inner">
          <span className="eyebrow">NOSSAS CASAS · CURITIBA E REGIÃO</span>
          <h1 data-split>Três endereços.<br /><em>Mesma brasa.</em></h1>
          <p>Escolha a unidade mais perto para retirar no balcão, comer no salão ou pedir delivery quentinho.</p>
          <TransitionLink href="/cardapio" className="button button-yellow">Ver cardápio completo <ArrowIcon /></TransitionLink>
        </div>
        <StarIcon className="units-hero-star" />
        <OrganicDivider />
      </section>

      <section className="units-section section-padding" data-nav-tone="dark" data-theme-color="#fff3db">
        <div className="units-grid">
          {brand.units.map((unit) => (
            <article key={unit.id} className="unit-card" data-reveal>
              <span className="eyebrow">{unit.region}</span>
              <h2>{unit.title}</h2>
              <p>{unit.description}</p>
              <dl className="unit-meta">
                <div>
                  <dt>HORÁRIO</dt>
                  <dd>{unit.hours}</dd>
                </div>
                <div>
                  <dt>ATENDIMENTO</dt>
                  <dd>{unit.services}</dd>
                </div>
              </dl>
              <div className="unit-actions">
                <a href={unit.ifoodUrl} target="_blank" rel="noopener noreferrer" className="button button-dark">
                  Pedir no iFood <ArrowIcon />
                </a>
                <TransitionLink href="/cardapio" className="text-link">
                  Ver cardápio do site <ArrowIcon />
                </TransitionLink>
              </div>
            </article>
          ))}
        </div>
      </section>

      <FinalCTA />
    </>
  );
}
