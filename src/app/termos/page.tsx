import { brand } from "@/config/brand";
import { TransitionLink } from "@/providers/transition-provider";
import { OrganicDivider } from "@/components/sections";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "Termos de uso",
  "Informações sobre o cardápio, confirmação dos pedidos, entregas, pagamentos e utilização do site.",
  "/termos",
);

const sections = [
  {
    title: "Cardápio e disponibilidade",
    body: [
      "As imagens são ilustrativas e a apresentação pode variar. Ingredientes, adicionais, preços e disponibilidade devem ser conferidos no cardápio e confirmados pela equipe no atendimento.",
    ],
  },
  {
    title: "Como o pedido é confirmado",
    body: [
      "Adicionar produtos ao carrinho ou abrir a mensagem no WhatsApp não confirma a compra automaticamente. O pedido é confirmado diretamente com a equipe após verificar itens, valor final, entrega ou retirada e prazo.",
      "O subtotal exibido soma produtos e adicionais selecionados. Eventuais taxas de entrega são informadas antes da confirmação. O site não realiza cobrança online.",
    ],
  },
  {
    title: "Entrega e retirada",
    body: [
      "A disponibilidade da modalidade, a área atendida, o local de retirada e os prazos são combinados durante o atendimento. Confira seus dados antes de enviar a mensagem e avise caso precise corrigi-los.",
    ],
  },
  {
    title: "Ingredientes e restrições alimentares",
    body: [
      "Consulte a composição disponível nos detalhes de cada produto e informe qualquer restrição à equipe antes de confirmar o pedido. Ingredientes podem ser manipulados em áreas ou utensílios compartilhados.",
    ],
  },
  {
    title: "Alterações e cancelamentos",
    body: [
      "Para alterar ou cancelar um pedido, entre em contato com a equipe o quanto antes. O atendimento considera o estágio de preparo e os direitos aplicáveis ao consumidor.",
    ],
  },
  {
    title: "Uso do site",
    body: [
      `O site ${brand.name} permite explorar o cardápio e organizar pedidos para atendimento direto. Utilize os campos apenas para informações do seu pedido e não envie dados de terceiros sem autorização.`,
    ],
  },
];

export default function TermsPage() {
  return (
    <>
      <section className="legal-hero tone-yellow" data-nav-tone="dark" data-theme-color="#ffdc74">
        <div className="legal-hero-inner">
          <h1>Termos de <em>uso.</em></h1>
          <p>Tudo explicado de forma direta sobre o funcionamento do cardápio, pedidos e atendimento na {brand.name}.</p>
          <nav className="legal-tabs" aria-label="Documentos legais">
            <TransitionLink href="/termos" aria-current="page">Termos de uso</TransitionLink>
            <TransitionLink href="/privacidade">Privacidade</TransitionLink>
            <TransitionLink href="/cookies">Cookies</TransitionLink>
          </nav>
        </div>
        <OrganicDivider />
      </section>

      <section className="legal-body section-padding" data-nav-tone="dark" data-theme-color="#fff3db">
        <div className="legal-grid">
          {sections.map((section) => (
            <article key={section.title} className="legal-card" data-reveal>
              <h2>{section.title}</h2>
              {section.body.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </article>
          ))}
        </div>
        <div className="legal-footer-note">
          <p>
            Precisa falar com a gente? Acesse os <TransitionLink href="/contato">canais de contato</TransitionLink> ou confira a <TransitionLink href="/privacidade">política de privacidade</TransitionLink>.
          </p>
        </div>
      </section>
    </>
  );
}
