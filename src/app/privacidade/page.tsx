import { brand } from "@/config/brand";
import { TransitionLink } from "@/providers/transition-provider";
import { OrganicDivider } from "@/components/sections";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "Privacidade",
  "Como este site utiliza os dados do carrinho, as informações do pedido e os canais de contato.",
  "/privacidade",
);

const sections = [
  {
    title: "O que fica no seu navegador",
    body: [
      "O carrinho utiliza o armazenamento local do navegador para guardar produtos, quantidades, adicionais e observações, permitindo recuperar sua seleção ao voltar ao site.",
      "Você pode remover esses dados esvaziando o carrinho ou limpando os dados do site nas configurações do navegador. Este site não inclui ferramentas de publicidade ou análise de navegação.",
    ],
  },
  {
    title: "Informações do pedido",
    body: [
      "Seu nome, endereço de entrega e observações gerais são preenchidos apenas para preparar a mensagem de pedido. Esses campos ficam na memória da página durante a visita e não são gravados no carrinho persistente.",
      "Não informe dados bancários, documentos ou informações sensíveis nos campos de observação.",
    ],
  },
  {
    title: "WhatsApp e e-mail",
    body: [
      "Ao continuar para o WhatsApp ou para o aplicativo de e-mail, os dados preenchidos são incluídos em uma mensagem cujo envio depende da sua confirmação no aplicativo escolhido.",
      "As informações recebidas pela equipe são usadas para responder à sua solicitação e atender ao pedido. O site não processa pagamentos nem solicita dados de cartão.",
    ],
  },
  {
    title: "Hospedagem e segurança",
    body: [
      "A infraestrutura de hospedagem pode registrar dados técnicos, como endereço IP, horário e página solicitada, para entregar o conteúdo, manter a segurança e diagnosticar falhas.",
    ],
  },
  {
    title: "Seus direitos e solicitações",
    body: [
      "Para perguntar sobre dados enviados à equipe ou solicitar acesso, correção ou exclusão, utilize os canais disponíveis na página de contato.",
    ],
  },
  {
    title: "Atualizações",
    body: [
      `Esta política pode ser atualizada caso o funcionamento do site ${brand.name} ou seus canais mudem. Consulte esta página para acompanhar a versão vigente.`,
    ],
  },
];

export default function PrivacyPage() {
  return (
    <>
      <section className="legal-hero tone-wine" data-nav-tone="light" data-theme-color="#471c24">
        <div className="legal-hero-inner">
          <h1>Política de <em>privacidade.</em></h1>
          <p>Informação clara sobre como o site {brand.name} trata seus dados durante a escolha do pedido e no atendimento.</p>
          <nav className="legal-tabs" aria-label="Documentos legais">
            <TransitionLink href="/termos">Termos de uso</TransitionLink>
            <TransitionLink href="/privacidade" aria-current="page">Privacidade</TransitionLink>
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
            Quer falar com a equipe? Acesse <TransitionLink href="/contato">contato</TransitionLink> ou veja nossa <TransitionLink href="/cookies">política de cookies</TransitionLink>.
          </p>
        </div>
      </section>
    </>
  );
}
