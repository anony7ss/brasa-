import { CheckoutView } from "@/components/checkout-view";
import { OrganicDivider } from "@/components/sections";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "Finalizar pedido",
  "Revise seus itens, escolha retirada ou entrega e confirme seu pedido na BRASA.",
  "/checkout",
);

export default function CheckoutPage() {
  return (
    <>
      <section className="legal-hero tone-red" data-nav-tone="light" data-theme-color="#e73525">
        <div className="legal-hero-inner">
          <h1>Finalizar <em>pedido.</em></h1>
          <p>Revise seus itens, escolha entrega ou retirada e deixe tudo pronto pra brasa.</p>
        </div>
        <OrganicDivider />
      </section>
      <CheckoutView />
    </>
  );
}
