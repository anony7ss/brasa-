import { brand } from "@/config/brand";
import { TransitionLink } from "@/providers/transition-provider";
import { OrganicDivider } from "@/components/sections";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "Política de cookies",
  "Entenda como este site utiliza armazenamento local no navegador e por que não usamos cookies de rastreamento.",
  "/cookies",
);

const sections = [
  {
    title: "Sem rastreamento ou anúncios",
    body: [
      `O site ${brand.name} não utiliza cookies de publicidade, pixels de redes sociais nem ferramentas de análise comportamental para acompanhar sua navegação.`,
    ],
  },
  {
    title: "Armazenamento local do carrinho",
    body: [
      "Para que você não perca os itens escolhidos ao recarregar a página ou voltar depois, guardamos os produtos, quantidades, adicionais e observações no armazenamento local (localStorage) do seu próprio navegador.",
      "Esses dados ficam apenas no seu dispositivo e são usados exclusivamente para montar o seu pedido.",
    ],
  },
  {
    title: "Preferências e funcionamento",
    body: [
      "O navegador também respeita automaticamente a configuração do seu sistema operacional para redução de movimento nas animações.",
      "Serviços de infraestrutura e hospedagem podem registrar dados técnicos essenciais (como endereço IP e horário da requisição) apenas para entregar as páginas e manter a segurança.",
    ],
  },
  {
    title: "Como limpar ou gerenciar",
    body: [
      "Você pode apagar os dados salvos a qualquer momento esvaziando o carrinho no site ou limpando os dados de navegação/armazenamento nas configurações do seu navegador.",
    ],
  },
];

export default function CookiesPage() {
  return (
    <>
      <section className="legal-hero tone-red" data-nav-tone="light" data-theme-color="#e73525">
        <div className="legal-hero-inner">
          <h1>Política de <em>cookies.</em></h1>
          <p>Transparência total sobre o que fica salvo no seu navegador enquanto você monta seu pedido na {brand.name}.</p>
          <nav className="legal-tabs" aria-label="Documentos legais">
            <TransitionLink href="/termos">Termos de uso</TransitionLink>
            <TransitionLink href="/privacidade">Privacidade</TransitionLink>
            <TransitionLink href="/cookies" aria-current="page">Cookies</TransitionLink>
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
            Ficou com alguma dúvida? Veja também a <TransitionLink href="/privacidade">política de privacidade</TransitionLink> ou fale com a equipe em <TransitionLink href="/contato">contato</TransitionLink>.
          </p>
        </div>
      </section>
    </>
  );
}
