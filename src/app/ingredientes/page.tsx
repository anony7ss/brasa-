import Image from "next/image";
import { IngredientStory } from "@/components/motion-system";
import { FlavorStrip, FinalCTA, OrganicDivider } from "@/components/sections";
import { ArrowIcon } from "@/components/icons";
import { TransitionLink } from "@/providers/transition-provider";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "Por dentro do sabor",
  "Conheça as camadas que formam uma boa mordida: pão, carne, queijo, folhas, tomate e molho.",
  "/ingredientes",
);

const pillars = [
  { title: "Temperatura", text: "Chapa pelando encontra pão macio e folha fresca na mesma mordida.", tone: "yellow" },
  { title: "Crocância", text: "Borda tostada, alface firme e casquinha dourada em cada camada.", tone: "red" },
  { title: "Equilíbrio", text: "Cremosidade do queijo quebrada pela acidez na medida do tomate e picles.", tone: "cream" },
  { title: "Liga final", text: "Molho da casa que amarra os sabores do primeiro ao último pedaço.", tone: "wine" },
];

export default function IngredientsPage() {
  return (
    <>
      <section className="ingredients-intro" data-nav-tone="dark" data-theme-color="#ffdc74">
        <div className="ingredients-intro-copy">
          <h1 data-split>Por dentro<br />é ainda <em>melhor.</em></h1>
          <p>A graça está no encontro. Texturas, temperaturas e sabores que se completam entre dois pães.</p>
          <a href="#camadas" className="button button-dark">Abrir as camadas <span aria-hidden="true">↓</span></a>
        </div>
        <div className="ingredients-intro-media" data-parallax>
          <Image
            src="/images/burger-table.webp"
            alt="Camadas de carne, queijo e vegetais de um hambúrguer"
            width={950}
            height={600}
            sizes="(max-width: 700px) 90vw, 48vw"
            preload
          />
        </div>
        <OrganicDivider />
      </section>

      <FlavorStrip />

      <div id="camadas">
        <IngredientStory full />
      </div>

      <section className="ingredient-pillars section-padding" data-nav-tone="dark" data-theme-color="#fff3db">
        <div className="pillars-head">
          <h2 data-split>O detalhe<br />faz a <em>mordida.</em></h2>
          <TransitionLink href="/cardapio" className="button button-red">Ver todos os burgers <ArrowIcon /></TransitionLink>
        </div>
        <div className="pillars-grid">
          {pillars.map((item) => (
            <article key={item.title} className={`pillar-card tone-${item.tone}`} data-reveal>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </article>
          ))}
        </div>
        <p className="pillars-footnote">
          Consulte os ingredientes completos de cada receita nos detalhes do cardápio. Tem alguma restrição alimentar? Converse com a equipe antes de finalizar seu pedido.
        </p>
      </section>

      <FinalCTA />
    </>
  );
}
