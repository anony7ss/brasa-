"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import { brand } from "@/config/brand";
import { extras, money, productById, products } from "@/data/products";
import { checkoutSchema, orderMessage, unitPrice, type Checkout, type OrderPricing } from "@/lib/order";
import { useCart } from "@/providers/cart-provider";
import { TransitionLink } from "@/providers/transition-provider";
import { ArrowIcon, FlameIcon, PlusIcon } from "./icons";
import { Quantity } from "./product-menu";

const DELIVERY_FEE = 790;
const CASHBACK_RATE = 0.05;
const CASHBACK_STORAGE_KEY = "brasa:cashback";

type CouponDef = {
  code: string;
  label: string;
  minSubtotal?: number;
  calc: (subtotal: number, deliveryFee: number) => number;
};

const COUPONS: Record<string, CouponDef> = {
  BRASA10: {
    code: "BRASA10",
    label: "10% OFF no pedido",
    calc: (subtotal) => Math.round(subtotal * 0.1),
  },
  PRIMEIRAMORDIDA: {
    code: "PRIMEIRAMORDIDA",
    label: "R$ 10 OFF acima de R$ 40",
    minSubtotal: 4000,
    calc: () => 1000,
  },
  FRETEGRATIS: {
    code: "FRETEGRATIS",
    label: "Entrega grátis",
    calc: (_subtotal, deliveryFee) => deliveryFee,
  },
};

const paymentOptions: { id: Checkout["payment"]; label: string; hint: string }[] = [
  { id: "pix", label: "Pix", hint: "Aprovação rápida na confirmação" },
  { id: "cartao", label: "Cartão", hint: "Crédito ou débito na entrega/retirada" },
  { id: "dinheiro", label: "Dinheiro", hint: "Informe se precisa de troco" },
];

const steps = [
  { id: 1, title: "Dados & Entrega" },
  { id: 2, title: "Cupom & Pagamento" },
  { id: 3, title: "Revisão" },
] as const;

function generateOrderCode() {
  return `BRS-${String(1000 + (Date.now() % 9000))}`;
}

export function CheckoutView() {
  const cart = useCart();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [details, setDetails] = useState<Checkout>({
    name: "",
    phone: "",
    method: "retirada",
    payment: "pix",
    cardMode: "credito",
    changeFor: "",
    address: "",
    note: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [couponFeedback, setCouponFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [cashbackBalance, setCashbackBalance] = useState<number>(500);
  const [useCashback, setUseCashback] = useState(false);
  const [confirmed, setConfirmed] = useState<{
    code: string;
    message: string;
    details: Checkout;
    pricing: OrderPricing;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem(CASHBACK_STORAGE_KEY));
      if (Number.isFinite(saved) && saved >= 0 && localStorage.getItem(CASHBACK_STORAGE_KEY) !== null) {
        queueMicrotask(() => setCashbackBalance(Math.round(saved)));
      }
    } catch {
      /* Ignore storage restrictions */
    }
  }, []);

  const subtotal = cart.total;
  const baseDeliveryFee = details.method === "entrega" ? DELIVERY_FEE : 0;
  const activeCoupon = appliedCoupon ? COUPONS[appliedCoupon] : undefined;
  const couponValidForOrder =
    activeCoupon && (!activeCoupon.minSubtotal || subtotal >= activeCoupon.minSubtotal);
  const rawCouponDiscount = couponValidForOrder ? activeCoupon.calc(subtotal, baseDeliveryFee) : 0;
  const couponDiscount = Math.min(subtotal + baseDeliveryFee, rawCouponDiscount);
  const afterCoupon = Math.max(0, subtotal + baseDeliveryFee - couponDiscount);
  const cashbackUsed = useCashback ? Math.min(cashbackBalance, afterCoupon) : 0;
  const total = Math.max(0, afterCoupon - cashbackUsed);
  const cashbackEarned = Math.round(Math.max(0, subtotal - couponDiscount) * CASHBACK_RATE);

  const pricing: OrderPricing = {
    subtotal,
    deliveryFee: baseDeliveryFee,
    couponCode: couponValidForOrder ? activeCoupon.code : undefined,
    couponDiscount,
    cashbackUsed,
    cashbackEarned,
    total,
  };

  const upsellItems = products.filter(
    (p) => (p.category === "Bebidas" || p.category === "Acompanhamentos") && !cart.items.some((i) => i.productId === p.id),
  ).slice(0, 2);

  const update = <K extends keyof Checkout>(field: K, value: Checkout[K]) => {
    setDetails((current) => ({ ...current, [field]: value }));
    setErrors((current) => {
      const next = { ...current };
      delete next[field];
      return next;
    });
  };

  const applyCoupon = (rawCode?: string) => {
    const code = (rawCode ?? couponInput).trim().toUpperCase();
    if (!code) {
      setCouponFeedback({ type: "err", text: "Digite um código de cupom." });
      return;
    }
    const found = COUPONS[code];
    if (!found) {
      setCouponFeedback({ type: "err", text: "Cupom inválido ou expirado." });
      return;
    }
    if (found.minSubtotal && subtotal < found.minSubtotal) {
      setCouponFeedback({
        type: "err",
        text: `${found.code} vale para pedidos a partir de ${money(found.minSubtotal)}.`,
      });
      return;
    }
    if (found.code === "FRETEGRATIS" && details.method !== "entrega") {
      setCouponFeedback({
        type: "err",
        text: "FRETEGRATIS aplica na modalidade Entrega.",
      });
      return;
    }
    setAppliedCoupon(found.code);
    setCouponInput(found.code);
    setCouponFeedback({ type: "ok", text: `Cupom ${found.code} aplicado: ${found.label}.` });
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    setCouponInput("");
    setCouponFeedback(null);
  };

  const validateStepOne = () => {
    const stepErrors: Record<string, string> = {};
    if (details.name.trim().length < 2) stepErrors.name = "Informe seu nome.";
    if (details.method === "entrega" && details.address.trim().length < 10) {
      stepErrors.address = "Informe rua, número e bairro para a entrega.";
    }
    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
      return false;
    }
    return true;
  };

  const goToStep = (next: 1 | 2 | 3) => {
    if (next > 1 && !validateStepOne()) {
      setStep(1);
      return;
    }
    setStep(next);
  };

  const handleConfirm = (event: React.FormEvent) => {
    event.preventDefault();
    const result = checkoutSchema.safeParse(details);
    if (!result.success) {
      setErrors(Object.fromEntries(result.error.issues.map((issue) => [String(issue.path[0]), issue.message])));
      setStep(1);
      return;
    }
    if (!cart.items.length) return;
    const message = orderMessage(brand.name, cart.items, result.data, pricing);
    const code = generateOrderCode();
    const nextBalance = Math.max(0, cashbackBalance - cashbackUsed + cashbackEarned);
    setCashbackBalance(nextBalance);
    try {
      localStorage.setItem(CASHBACK_STORAGE_KEY, String(nextBalance));
    } catch {
      /* Ignore storage restrictions */
    }
    setConfirmed({ code, message, details: result.data, pricing });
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
              : "Seu pedido foi montado com sucesso! Você ganhou cashback para a próxima mordida."}
          </p>

          <div className="confirmed-tracker" aria-label="Status do pedido">
            <div className="tracker-step is-active">
              <b>1. Pedido recebido</b>
              <span>Agora</span>
            </div>
            <div className="tracker-step">
              <b>2. Na brasa</b>
              <span>~15 min</span>
            </div>
            <div className="tracker-step">
              <b>3. {confirmed.details.method === "entrega" ? "Saiu p/ entrega" : "Pronto no balcão"}</b>
              <span>{confirmed.details.method === "entrega" ? "~35 min" : "~20 min"}</span>
            </div>
          </div>

          {confirmed.pricing.cashbackEarned > 0 && (
            <div className="confirmed-cashback">
              +{money(confirmed.pricing.cashbackEarned)} de cashback creditado · Saldo atual: <strong>{money(cashbackBalance)}</strong>
            </div>
          )}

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
    <section className="checkout-page section-padding" data-nav-tone="dark" data-theme-color="#fff3db">
      <div className="checkout-stepper" role="tablist" aria-label="Etapas do checkout">
        {steps.map((item) => {
          const isCurrent = step === item.id;
          const isDone = step > item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isCurrent}
              className={`checkout-step-btn${isCurrent ? " is-current" : ""}${isDone ? " is-done" : ""}`}
              onClick={() => goToStep(item.id)}
            >
              <span className="step-num">{isDone ? "✓" : `0${item.id}`}</span>
              <span>{item.title}</span>
            </button>
          );
        })}
      </div>

      <div className="checkout-layout">
        <form onSubmit={handleConfirm} className="checkout-form-card" noValidate>
          {step === 1 && (
            <div className="checkout-step-panel">
              <h2>Dados e <em>entrega</em></h2>

              <fieldset className="delivery-choice">
                <legend>Como você quer receber?</legend>
                <label className={details.method === "retirada" ? "is-selected" : ""}>
                  <input type="radio" name="method" value="retirada" checked={details.method === "retirada"} onChange={() => update("method", "retirada")} />
                  <span>
                    <b>Retirar no balcão</b>
                    <small>Grátis · ~15–20 min</small>
                  </span>
                </label>
                <label className={details.method === "entrega" ? "is-selected" : ""}>
                  <input type="radio" name="method" value="entrega" checked={details.method === "entrega"} onChange={() => update("method", "entrega")} />
                  <span>
                    <b>Entrega em casa</b>
                    <small>{money(DELIVERY_FEE)} · ~30–40 min</small>
                  </span>
                </label>
              </fieldset>

              <div className="checkout-fields-row">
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

                <label className="field">
                  WhatsApp <span className="optional">(opcional)</span>
                  <input
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    value={details.phone}
                    maxLength={24}
                    placeholder="(51) 99999-9999"
                    onChange={(e) => update("phone", e.target.value)}
                  />
                </label>
              </div>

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

              <label className="field">
                Observações <span className="optional">(opcional)</span>
                <textarea
                  maxLength={300}
                  value={details.note}
                  placeholder="Ponto de referência, portão, sem cebola..."
                  onChange={(e) => update("note", e.target.value)}
                />
              </label>

              <div className="checkout-step-actions">
                <button type="button" className="button button-red checkout-submit" onClick={() => goToStep(2)}>
                  Continuar para cupom e pagamento <ArrowIcon />
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="checkout-step-panel">
              <h2>Cupom, cashback e <em>pagamento</em></h2>

              <div className="benefit-box">
                <div className="benefit-head">
                  <b>Cupom de desconto</b>
                  <div className="coupon-chips">
                    {Object.values(COUPONS).map((c) => (
                      <button key={c.code} type="button" className="coupon-chip" onClick={() => applyCoupon(c.code)}>
                        {c.code}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="coupon-row">
                  <input
                    type="text"
                    value={couponInput}
                    maxLength={24}
                    placeholder="Digite seu cupom (ex: BRASA10)"
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  />
                  {appliedCoupon ? (
                    <button type="button" className="coupon-btn is-remove" onClick={removeCoupon}>Remover</button>
                  ) : (
                    <button type="button" className="coupon-btn" onClick={() => applyCoupon()}>Aplicar</button>
                  )}
                </div>
                {couponFeedback && (
                  <small className={`coupon-feedback ${couponFeedback.type === "ok" ? "is-ok" : "is-err"}`}>
                    {couponFeedback.text}
                  </small>
                )}
              </div>

              <div className="cashback-box">
                <div>
                  <b>Cashback BRASA · Saldo: {money(cashbackBalance)}</b>
                  <small>Você também ganha +{money(cashbackEarned)} (5%) ao concluir este pedido.</small>
                </div>
                <label className="cashback-toggle">
                  <input
                    type="checkbox"
                    checked={useCashback}
                    disabled={cashbackBalance <= 0}
                    onChange={(e) => setUseCashback(e.target.checked)}
                  />
                  <span>{useCashback ? "Aplicando saldo" : "Usar saldo"}</span>
                </label>
              </div>

              <fieldset className="payment-choice">
                <legend>Forma de pagamento</legend>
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

              {details.payment === "cartao" && (
                <div className="payment-extra">
                  <span>Tipo do cartão na maquininha:</span>
                  <div className="card-mode-row">
                    <button type="button" className={details.cardMode === "credito" ? "is-active" : ""} onClick={() => update("cardMode", "credito")}>Crédito</button>
                    <button type="button" className={details.cardMode === "debito" ? "is-active" : ""} onClick={() => update("cardMode", "debito")}>Débito</button>
                  </div>
                </div>
              )}

              {details.payment === "dinheiro" && (
                <label className="field">
                  Troco para quanto? <span className="optional">(opcional)</span>
                  <input
                    type="text"
                    value={details.changeFor}
                    maxLength={40}
                    placeholder="Ex: R$ 50,00 ou Não preciso"
                    onChange={(e) => update("changeFor", e.target.value)}
                  />
                </label>
              )}

              <div className="checkout-step-actions is-split">
                <button type="button" className="button button-yellow" onClick={() => setStep(1)}>Voltar</button>
                <button type="button" className="button button-red" onClick={() => goToStep(3)}>
                  Revisar pedido <ArrowIcon />
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="checkout-step-panel">
              <h2>Revisão do <em>pedido</em></h2>

              <div className="review-grid">
                <div className="review-card">
                  <div className="review-head">
                    <b>Cliente &amp; {details.method === "entrega" ? "Entrega" : "Retirada"}</b>
                    <button type="button" onClick={() => setStep(1)}>Editar</button>
                  </div>
                  <p>{details.name}{details.phone ? ` · ${details.phone}` : ""}</p>
                  <p>{details.method === "entrega" ? details.address : "Retirada no balcão (Centro · Porto Alegre)"}</p>
                  {details.note && <p className="review-note">Obs.: {details.note}</p>}
                </div>

                <div className="review-card">
                  <div className="review-head">
                    <b>Pagamento &amp; Benefícios</b>
                    <button type="button" onClick={() => setStep(2)}>Editar</button>
                  </div>
                  <p>
                    {paymentOptions.find((p) => p.id === details.payment)?.label}
                    {details.payment === "cartao" ? ` (${details.cardMode === "debito" ? "Débito" : "Crédito"})` : ""}
                    {details.payment === "dinheiro" && details.changeFor ? ` · Troco p/ ${details.changeFor}` : ""}
                  </p>
                  {pricing.couponCode && <p>Cupom {pricing.couponCode} (-{money(pricing.couponDiscount)})</p>}
                  {pricing.cashbackUsed > 0 && <p>Cashback aplicado (-{money(pricing.cashbackUsed)})</p>}
                </div>
              </div>

              <div className="checkout-step-actions is-split">
                <button type="button" className="button button-yellow" onClick={() => setStep(2)}>Voltar</button>
                <button type="submit" className="button button-red">
                  {brand.ordersEnabled ? "Confirmar e enviar no WhatsApp" : "Finalizar pedido"} <ArrowIcon />
                </button>
              </div>

              <p className="checkout-privacy">
                Ao finalizar, você recebe o código do pedido e o resumo completo. Veja nossa{" "}
                <TransitionLink href="/privacidade">política de privacidade</TransitionLink>.
              </p>
            </div>
          )}
        </form>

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

          {upsellItems.length > 0 && (
            <div className="checkout-upsell">
              <span>Vai uma batata ou bebida?</span>
              <div className="upsell-grid">
                {upsellItems.map((item) => (
                  <button key={item.id} type="button" className="upsell-card" onClick={() => cart.add(item.id, 1)}>
                    <Image src={item.image} alt={item.name} width={44} height={44} />
                    <div>
                      <b>{item.name}</b>
                      <small>{money(item.price)}</small>
                    </div>
                    <PlusIcon />
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="checkout-total-card">
            <div className="total-line">
              <span>Subtotal ({cart.count} {cart.count === 1 ? "item" : "itens"})</span>
              <span>{money(subtotal)}</span>
            </div>
            <div className="total-line">
              <span>{details.method === "entrega" ? "Entrega estimada" : "Retirada no balcão"}</span>
              <span>{baseDeliveryFee > 0 ? money(baseDeliveryFee) : "Grátis"}</span>
            </div>
            {couponDiscount > 0 && (
              <div className="total-line is-discount">
                <span>Cupom {pricing.couponCode}</span>
                <span>- {money(couponDiscount)}</span>
              </div>
            )}
            {cashbackUsed > 0 && (
              <div className="total-line is-discount">
                <span>Cashback usado</span>
                <span>- {money(cashbackUsed)}</span>
              </div>
            )}
            <div className="total-final">
              <span>Total</span>
              <strong>{money(total)}</strong>
            </div>
            <p className="cashback-earn-pill">Você ganha +{money(cashbackEarned)} de cashback neste pedido</p>
          </div>
        </div>
      </div>
    </section>
  );
}
