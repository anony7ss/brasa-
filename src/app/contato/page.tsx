import { brand } from "@/config/brand";
import { ContactForm } from "@/components/contact-form";
import { SmileIcon, ArrowIcon } from "@/components/icons";
import { OrganicDivider } from "@/components/sections";
import { TransitionLink } from "@/providers/transition-provider";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "Chega mais",
  "Fale com a BRASA. Tire dúvidas sobre pedidos, ingredientes, entrega e retirada.",
  "/contato",
);

const faqs = [
  {
    q: "Como faço um pedido?",
    a: "Escolha os produtos no cardápio, personalize os adicionais e siga para o checkout. Você revisa tudo, escolhe retirada ou entrega e confirma direto com a equipe.",
  },
  {
    q: "Posso alterar os ingredientes?",
    a: "Use o campo de observações ao escolher o produto ou no checkout. A equipe confirma se a alteração é possível antes de preparar seu pedido.",
  },
  {
    q: "Tenho uma restrição alimentar. E agora?",
    a: "Veja os ingredientes no detalhe do produto e converse com a equipe antes de pedir. O preparo pode envolver utensílios e superfícies compartilhadas.",
  },
  {
    q: "Como funciona o pagamento?",
    a: "O site organiza o pedido e você escolhe entre Pix, cartão ou dinheiro na entrega/retirada. O valor final e o prazo são confirmados diretamente com a equipe.",
  },
];

export default function ContactPage() {
  return (
    <>
      <section className="contact-hero" data-nav-tone="dark" data-theme-color="#ffdc74">
        <div className="contact-hero-copy">
          <h1 data-split>Chega <em>mais.</em></h1>
          <p>Dúvidas sobre pedidos, entrega, retirada ou ingredientes? A conversa é direta por aqui.</p>
        </div>
        <SmileIcon />
        <OrganicDivider />
      </section>

      <section className="contact-content section-padding" data-nav-tone="dark" data-theme-color="#fff3db">
        <div className="contact-info">
          <h2>Seu pedido.<br />Seu <em>momento.</em></h2>
          <div className="contact-cards">
            {brand.address && (
              <div className="contact-detail-card" data-reveal>
                <h3>Nosso endereço</h3>
                <p>{brand.address}<br />{brand.city}</p>
                <a className="text-link" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${brand.address} ${brand.city || ""}`)}`} target="_blank" rel="noopener noreferrer">Traçar rota <ArrowIcon /></a>
              </div>
            )}
            {brand.hours && (
              <div className="contact-detail-card" data-reveal>
                <h3>Quando a brasa acende</h3>
                <p>{brand.hours}</p>
              </div>
            )}
            {brand.email && (
              <div className="contact-detail-card" data-reveal>
                <h3>Por e-mail</h3>
                <a href={`mailto:${brand.email}`}>{brand.email}</a>
              </div>
            )}
            <div className="contact-detail-card" data-reveal>
              <h3>Retirada ou entrega?</h3>
              <p>Escolha a modalidade no checkout. A disponibilidade, a área de entrega e os prazos são confirmados com a equipe.</p>
              <TransitionLink className="text-link" href="/cardapio">Explorar o cardápio <ArrowIcon /></TransitionLink>
            </div>
          </div>
        </div>
        <div className="contact-form-wrap" data-reveal>
          <ContactForm />
        </div>
      </section>

      <section className="faq-section section-padding" data-nav-tone="light" data-theme-color="#471c24">
        <div className="faq-intro">
          <h2 data-split>Antes da<br /><em>primeira mordida.</em></h2>
          <p>As dúvidas mais comuns sobre pedidos, preparo e atendimento na {brand.name}.</p>
        </div>
        <div className="faq-list">
          {faqs.map(({ q, a }) => (
            <details key={q} className="faq-item">
              <summary>
                <span>{q}</span>
                <span className="faq-plus" aria-hidden="true">+</span>
              </summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
