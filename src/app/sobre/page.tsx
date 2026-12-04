import Image from "next/image";
import { brand } from "@/config/brand";
import { ArrowIcon, FlameIcon, SmileIcon } from "@/components/icons";
import { FlavorStrip, FinalCTA, OrganicDivider } from "@/components/sections";
import { TransitionLink } from "@/providers/transition-provider";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "Nosso jeito",
  "Conheça o jeito BRASA: boa comida, conversa solta e prazer em cada mordida.",
  "/sobre",
);

const values = [
  { title: "Vem como você é.", text: "Sem dress code. Sem jeito certo de morder.", tone: "yellow" },
  { title: "Dividir faz parte.", text: "O momento, a mesa e, se der vontade, a batata.", tone: "red" },
  { title: "Aproveita até o fim.", text: "Da primeira mordida à última conversa.", tone: "cream" },
];

export default function AboutPage() {
  return (
    <>
      <section className="about-hero" data-nav-tone="light" data-theme-color="#e73525">
        <div className="about-hero-copy">
          <h1 data-split>Tem brasa.<br />Tem <em>alma.</em></h1>
          <p>Um burger na mão. Uma boa conversa na mesa. É disso que a gente gosta.</p>
          <TransitionLink href="/cardapio" className="button button-yellow">Ver o cardápio <ArrowIcon /></TransitionLink>
        </div>
        <div className="about-hero-art" aria-hidden="true">
          <FlameIcon className="about-flame" />
        </div>
        <OrganicDivider />
      </section>

      <FlavorStrip />

      <section className="manifesto section-padding" data-nav-tone="dark" data-theme-color="#fff3db">
        <div className="manifesto-photo" data-parallax>
          <Image
            src="/images/editorial-burger.webp"
            alt="Hambúrguer com queijo e salada servido à mesa"
            width={850}
            height={1100}
            sizes="(max-width: 700px) 90vw, 44vw"
            loading="eager"
          />
        </div>
        <div className="manifesto-copy" data-reveal>
          <h2 data-split>Leve a vida.<br />Leve um<br /><em>burger.</em></h2>
          <p>Acreditamos nos encontros que não precisam de ocasião especial. No convite de última hora. Na batata dividida. No molho que escapa e vira risada.</p>
          <p>O {brand.name} é sobre isso: comida com personalidade, sem cerimônia. Um lugar no seu dia para esquecer a pressa e aproveitar o agora.</p>
          <div className="manifesto-actions">
            <TransitionLink href="/ingredientes" className="button button-dark">Por dentro das camadas <ArrowIcon /></TransitionLink>
            <SmileIcon />
          </div>
        </div>
      </section>

      <section className="brand-values section-padding" data-nav-tone="light" data-theme-color="#471c24">
        <div className="values-head">
          <h2 data-split>Poucas regras.<br /><em>Muito sabor.</em></h2>
        </div>
        <div className="values-grid">
          {values.map((item) => (
            <article key={item.title} className={`pillar-card tone-${item.tone}`} data-reveal>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </article>
          ))}
        </div>
      </section>

      <FinalCTA />
    </>
  );
}
