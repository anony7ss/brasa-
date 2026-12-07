import type { Metadata } from "next";
import { brand } from "@/config/brand";
import { TransitionLink } from "@/providers/transition-provider";
import { ArrowIcon, FlameIcon, StarIcon } from "@/components/icons";
import { FinalCTA, OrganicDivider } from "@/components/sections";

export const metadata: Metadata = {
  title: "Unidades",
  description: `Encontre a unidade ${brand.name} mais perto de você: Centro Histórico, Moinhos de Vento e Cidade Baixa.`,
};

export default function UnidadesPage() {
  return (
    <>
      <section className="units-hero" data-nav-tone="light" data-theme-color="#e73525">
        <div className="units-hero-inner">
          <h1 data-split>Três endereços.<br /><em>Mesma brasa.</em></h1>
          <p>Escolha a unidade mais perto para retirar no balcão, comer no salão ou pedir delivery quentinho.</p>
          <TransitionLink href="/cardapio" className="button button-yellow">Ver cardápio completo <ArrowIcon /></TransitionLink>
        </div>
        <div className="units-hero-visual">
          <div className="units-hero-panel">
            <div className="units-panel-head">
              <span className="units-panel-badge"><FlameIcon /> PORTO ALEGRE · RS</span>
              <span className="units-panel-hours">18h – 00h</span>
            </div>
            <ul className="units-panel-list">
              {brand.units.map((unit, index) => (
                <li key={unit.id}>
                  <a href={`#unit-${unit.id}`} className="units-panel-item">
                    <span className="units-panel-index">0{index + 1}</span>
                    <div>
                      <strong>{unit.title}</strong>
                      <small>{unit.region} · {unit.services}</small>
                    </div>
                    <ArrowIcon />
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <StarIcon className="units-hero-star" />
        </div>
        <OrganicDivider />
      </section>

      <section className="units-section section-padding" data-nav-tone="dark" data-theme-color="#fff3db">
        <div className="units-grid">
          {brand.units.map((unit) => (
            <article key={unit.id} id={`unit-${unit.id}`} className="unit-card" data-reveal>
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
                <TransitionLink href={unit.href} className="button button-dark">
                  Pedir nesta unidade <ArrowIcon />
                </TransitionLink>
                <TransitionLink href="/contato" className="text-link">
                  Falar com a equipe <ArrowIcon />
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
