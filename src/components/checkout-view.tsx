"use client";
import { useState } from "react";
import Image from "next/image";
import { brand } from "@/config/brand";
import { extras, money, productById } from "@/data/products";
import { checkoutSchema, orderMessage, unitPrice, type Checkout } from "@/lib/order";
import { useCart } from "@/providers/cart-provider";
import { TransitionLink } from "@/providers/transition-provider";
import { ArrowIcon, FlameIcon } from "./icons";
import { Quantity } from "./product-menu";

const paymentOptions: { id: Checkout["payment"]; label: string; hint: string }[] = [
  { id: "pix", label: "Pix", hint: "Chave combinada na confirmação" },
  { id: "cartao", label: "Cartão", hint: "Débito ou crédito na entrega/retirada" },
  { id: "dinheiro", label: "Dinheiro", hint: "Informe troco nas observações" },
];

export function CheckoutView() {
  const cart = useCart();
  const [details, setDetails] = useState<Checkout>({
    name: "",
    method: "retirada",
    payment: "pix",
    address: "",
    note: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmed, setConfirmed] = useState<{ code: string; message: string; details: Checkout } | null>(null);
  const [copied, setCopied] = useState(false);

  const update = (field: keyof Checkout, value: string) => {
    setDetails((current) => ({ ...current, [field]: value }));
    setErrors((current) => {
      const next = { ...current };
      delete next[field];
      return next;
    });
  };

  const handleConfirm = (event: React.FormEvent) => {
    event.preventDefault();
    const result = checkoutSchema.safeParse(details);
    if (!result.success) {
      setErrors(Object.fromEntries(result.error.issues.map((issue) => [String(issue.path[0]), issue.message])));
      return;
    }
    if (!cart.items.length) return;
    const message = orderMessage(brand.name, cart.items, result.data);
    const code = `BRS-${String(Math.floor(1000 + Math.random() * 9000))}`;
    setConfirmed({ code, message, details: result.data });
    if (brand.ordersEnabled && brand.whatsapp) {
      const url = `https://wa.me/${brand.whatsapp}?text=${encodeURIComponent(message)}`;
      window.open(url, "_blank", "noopener,noreferrer");
    }
  };

  const copySummary = async () => {
    if (!confirmed) return;
    try {
      await navigator.clipboard.writeText(confirmed.message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      /* Clipboard may be unavailable on non-HTTPS origins */
    }
  };

  if (confirmed) {
    return (
      <section className="checkout-page section-padding" data-nav-tone="dark" data-theme-color="#fff3db">
        <div className="checkout-confirmed">
          <div className="confirmed-badge"><FlameIcon /><span>PEDIDO #{confirmed.code}</span></div>
          <h2>Tudo certo, <em>{confirmed.details.name}.</em></h2>
          <p className="confirmed-lead">
            {brand.ordersEnabled
              ? "Abrimos seu pedido no WhatsApp para confirmação direta com a equipe."
              : "Seu resumo está pronto abaixo para enviar ou apresentar à equipe."}
          </p>
          <div className="confirmed-summary">
            <pre>{confirmed.message}</pre>
          </div>
          <div className="confirmed-actions">
            {brand.ordersEnabled && brand.whatsapp && (
              <a
                className="button button-red"
                href={`https://wa.me/${brand.whatsapp}?text=${encodeURIComponent(confirmed.message)}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Abrir no WhatsApp <ArrowIcon />
              </a>
            )}
            <button type="button" className="button button-yellow" onClick={copySummary}>
              {copied ? "Resumo copiado!" : "Copiar resumo do pedido"}
            </button>
            <TransitionLink
              href="/cardapio"
              className="text-link"
              onClick={() => {
                cart.clear();
                setConfirmed(null);
              }}
            >
              Fazer novo pedido <ArrowIcon />
            </TransitionLink>
          </div>
        </div>
      </section>
    );
  }

  if (!cart.items.length) {
    return (
      <section className="checkout-page section-padding" data-nav-tone="dark" data-theme-color="#fff3db">
        <div className="checkout-empty">
          <h2>Seu carrinho ainda está <em>vazio.</em></h2>
          <p>Escolha seu burger no cardápio para montar e confirmar seu pedido aqui.</p>
          <TransitionLink href="/cardapio" className="button button-red">Explorar cardápio <ArrowIcon /></TransitionLink>
        </div>
      </section>
    );
  }

  return (
    <section className="checkout-page section-padding" data-nav-tone="dark">
      <div className="checkout-layout">
        <div className="checkout-items-col">
          <div className="checkout-col-head">
            <h2>Seu pedido</h2>
            <TransitionLink href="/cardapio" className="text-link">Adicionar mais <ArrowIcon /></TransitionLink>
          </div>
          <ul className="checkout-list">
            {cart.items.map((line) => {
              const product = productById(line.productId)!;
              return (
                <li key={line.key} className="checkout-item-card">
                  <div className="checkout-item-img">
                    <Image src={product.image} alt={product.name} width={120} height={100} />
                  </div>
                  <div className="checkout-item-info">
                    <div className="checkout-item-top">
                      <h3>{product.name}</h3>
                      <strong>{money(unitPrice(line) * line.quantity)}</strong>
                    </div>
                    {line.extras.length > 0 && (
                      <p className="checkout-item-extras">
                        {extras.filter((extra) => line.extras.includes(extra.id)).map((extra) => extra.name).join(" + ")}
                      </p>
                    )}
                    {line.note && <p className="checkout-item-note">Obs.: {line.note}</p>}
                    <div className="checkout-item-controls">
                      <Quantity value={line.quantity} onChange={(amount) => cart.quantity(line.key, amount)} label={product.name} allowZero />
                      <button type="button" className="checkout-remove" onClick={() => cart.remove(line.key)}>Remover</button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
          <div className="checkout-total-card">
            <div>
              <span>Subtotal ({cart.count} {cart.count === 1 ? "item" : "itens"})</span>
              <strong>{money(cart.total)}</strong>
            </div>
            <p>Eventual taxa de entrega e prazo são confirmados diretamente pela equipe.</p>
          </div>
        </div>

        <form onSubmit={handleConfirm} className="checkout-form-card" noValidate>
          <h2>Como você quer <em>receber?</em></h2>

          <fieldset className="delivery-choice">
            <legend>Modalidade</legend>
            <label>
              <input type="radio" name="method" value="retirada" checked={details.method === "retirada"} onChange={() => update("method", "retirada")} />
              Vou retirar
            </label>
            <label>
              <input type="radio" name="method" value="entrega" checked={details.method === "entrega"} onChange={() => update("method", "entrega")} />
              Quero receber
            </label>
          </fieldset>

          <label className="field">
            Seu nome
            <input
              name="name"
              autoComplete="given-name"
              value={details.name}
              maxLength={80}
              placeholder="Como podemos te chamar?"
              onChange={(e) => update("name", e.target.value)}
              aria-invalid={!!errors.name}
              aria-describedby={errors.name ? "checkout-name-error" : undefined}
            />
            {errors.name && <small id="checkout-name-error" className="field-error">{errors.name}</small>}
          </label>

          {details.method === "entrega" && (
            <label className="field">
              Endereço completo
              <textarea
                name="address"
                autoComplete="street-address"
                maxLength={240}
                value={details.address}
                placeholder="Rua, número, complemento e bairro..."
                onChange={(e) => update("address", e.target.value)}
                aria-invalid={!!errors.address}
                aria-describedby={errors.address ? "checkout-address-error" : undefined}
              />
              {errors.address && <small id="checkout-address-error" className="field-error">{errors.address}</small>}
            </label>
          )}

          <fieldset className="payment-choice">
            <legend>Pagamento na entrega/retirada</legend>
            <div className="payment-grid">
              {paymentOptions.map((opt) => (
                <label key={opt.id} className={details.payment === opt.id ? "is-selected" : ""}>
                  <input
                    type="radio"
                    name="payment"
                    value={opt.id}
                    checked={details.payment === opt.id}
                    onChange={() => update("payment", opt.id)}
                  />
                  <span>
                    <b>{opt.label}</b>
                    <small>{opt.hint}</small>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <label className="field">
            Observações <span className="optional">(opcional)</span>
            <textarea
              maxLength={300}
              value={details.note}
              placeholder="Ponto de referência, troco, sem cebola..."
              onChange={(e) => update("note", e.target.value)}
            />
          </label>

          <button type="submit" className="button button-red checkout-submit">
            {brand.ordersEnabled ? "Confirmar e enviar no WhatsApp" : "Confirmar pedido"} <ArrowIcon />
          </button>

          <p className="checkout-privacy">
            Ao confirmar, você pode revisar o resumo completo e enviar para a equipe. Veja nossa{" "}
            <TransitionLink href="/privacidade">política de privacidade</TransitionLink>.
          </p>
        </form>
      </div>
    </section>
  );
}
