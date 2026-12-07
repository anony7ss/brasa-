import type { Metadata } from "next";
import { brand } from "@/config/brand";
import { TransitionLink } from "@/providers/transition-provider";
import { ArrowIcon, StarIcon } from "@/components/icons";
import { FinalCTA, OrganicDivider } from "@/components/sections";

export const metadata: Metadata = {
  title: "Unidades",
  description: `Encontre a unidade ${brand.name} mais perto de você: Pinhais, Batel e Ca'dore.`,
};

const units = [
  {
    name: "Salamanca Pinhais",
    region: "Pinhais · PR",
    hours: "Ter a Dom · 18h às 23h30",
    services: "Salão · Retirada · Delivery",
    tone: "yellow",
    description: "Chapa quente no coração de Pinhais com espaço para reunir a galera e retirada rápida no balcão.",
  },
  {
    name: "Salamanca Batel",
    region: "Batel · Curitiba",
    hours: "Seg a Dom · 18h às 23h45",
    services: "Salão · Retirada · Delivery",
    tone: "red",
    description: "Nossa casa no Batel com smash servido na hora, batata crocante e entrega ágil na região.",
  },
  {
    name: "Salamanca Ca'dore",
    region: "Ca'dore · Curitiba",
    hours: "Ter a Dom · 18h às 23h",
    services: "Balcão · Vila Gastronômica · Delivery",
    tone: "wine",
    description: "Na vila gastronômica mais movimentada da cidade: peça direto no balcão e aproveite ao ar livre.",
  },
] as const;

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
          {units.map((unit) => (
            <article key={unit.name} className={`unit-card tone-${unit.tone}`} data-reveal>
              <span className="eyebrow">{unit.region}</span>
              <h2>{unit.name}</h2>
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
                <TransitionLink href="/cardapio" className="button button-dark">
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
