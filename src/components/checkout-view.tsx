"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import { brand } from "@/config/brand";
import { extras, money, productById, products } from "@/data/products";
import { checkoutSchema, orderMessage, unitPrice, type CartLine, type Checkout, type OrderPricing } from "@/lib/order";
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

const paymentOptions: { id: Checkout["payment"]; label: string }[] = [
  { id: "pix", label: "Pix" },
  { id: "cartao", label: "Cartão" },
  { id: "dinheiro", label: "Dinheiro" },
];

const steps = [
  { id: 1, title: "Dados & Entrega" },
  { id: 2, title: "Cupom & Pagamento" },
  { id: 3, title: "Revisão" },
] as const;

function generateOrderCode() {
  return `BRS-${String(1000 + (Date.now() % 9000))}`;
}

function buildPixPayload(code: string, totalCents: number) {
  const value = (totalCents / 100).toFixed(2);
  return `00020126580014BR.GOV.BCB.PIX0136brasa-burger-pix-${code}520400005303986540${value.length}${value}5802BR5912BRASA BURGER6012PORTO ALEGRE62070503${code}6304A1B2`;
}

function FakePixQr({ seed }: { seed: string }) {
  const size = 21;
  const cells: boolean[] = [];
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const inFinder = (r: number, c: number) =>
    (r < 7 && c < 7) || (r < 7 && c >= size - 7) || (r >= size - 7 && c < 7);
  const finderPixel = (r: number, c: number) => {
    const lr = r >= size - 7 ? r - (size - 7) : r;
    const lc = c >= size - 7 ? c - (size - 7) : c;
    if (lr === 0 || lr === 6 || lc === 0 || lc === 6) return true;
    if (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4) return true;
    return false;
  };
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (inFinder(r, c)) {
        cells.push(finderPixel(r, c));
      } else {
        hash ^= r * 31 + c * 17;
        hash = Math.imul(hash, 16777619);
        cells.push((hash >>> 0) % 10 < 5);
      }
    }
  }
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="pix-qr-svg" aria-label="QR Code Pix para pagamento">
      <rect width={size} height={size} fill="#fff" />
      {cells.map((on, idx) =>
        on ? <rect key={idx} x={idx % size} y={Math.floor(idx / size)} width="1" height="1" fill="#471c24" /> : null,
      )}
    </svg>
  );
}

type ConfirmedOrder = {
  code: string;
  message: string;
  items: CartLine[];
  details: Checkout;
  pricing: OrderPricing;
  pixPaid: boolean;
};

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

  const [pixStage, setPixStage] = useState<{
    code: string;
    payload: string;
    details: Checkout;
    pricing: OrderPricing;
    items: CartLine[];
  } | null>(null);
  const [pixCopied, setPixCopied] = useState(false);
  const [pixSeconds, setPixSeconds] = useState(600);

  const [sendingStage, setSendingStage] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<ConfirmedOrder | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(CASHBACK_STORAGE_KEY);
      if (saved !== null) {
        const parsed = Number(saved);
        if (Number.isFinite(parsed) && parsed >= 0) {
          queueMicrotask(() => setCashbackBalance(Math.round(parsed)));
        }
      }
    } catch {
      /* Ignore storage restrictions */
    }
  }, []);

  useEffect(() => {
    if (!pixStage) return;
    const interval = setInterval(() => {
      setPixSeconds((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [pixStage]);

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

  const upsellItems = products
    .filter((p) => (p.category === "Bebidas" || p.category === "Acompanhamentos") && !cart.items.some((i) => i.productId === p.id))
    .slice(0, 2);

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
      setCouponFeedback({ type: "err", text: "FRETEGRATIS aplica na modalidade Entrega." });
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

  const finalizeWithAnimation = (
    orderCode: string,
    orderItems: CartLine[],
    orderDetails: Checkout,
    orderPricing: OrderPricing,
    isPix: boolean,
  ) => {
    setPixStage(null);
    setSendingStage(isPix ? "Verificando pagamento Pix..." : "Enviando pedido para a cozinha...");
    const message = orderMessage(brand.name, orderItems, orderDetails, orderPricing);
    const nextBalance = Math.max(0, cashbackBalance - orderPricing.cashbackUsed + orderPricing.cashbackEarned);

    setTimeout(() => {
      setSendingStage("Acendendo a brasa e gerando comanda...");
    }, 650);

    setTimeout(() => {
      setCashbackBalance(nextBalance);
      try {
        localStorage.setItem(CASHBACK_STORAGE_KEY, String(nextBalance));
      } catch {
        /* Ignore storage restrictions */
      }
      setSendingStage(null);
      setConfirmed({
        code: orderCode,
        message,
        items: orderItems,
        details: orderDetails,
        pricing: orderPricing,
        pixPaid: isPix,
      });
    }, 1450);
  };

  const handleConfirm = (event: React.FormEvent) => {
    event.preventDefault();
    if (sendingStage) return;
    const result = checkoutSchema.safeParse(details);
    if (!result.success) {
      setErrors(Object.fromEntries(result.error.issues.map((issue) => [String(issue.path[0]), issue.message])));
      setStep(1);
      return;
    }
    if (!cart.items.length) return;
    const code = generateOrderCode();
    const snapshotItems = [...cart.items];

    if (result.data.payment === "pix" && pricing.total > 0) {
      setPixSeconds(600);
      setPixCopied(false);
      setPixStage({
        code,
        payload: buildPixPayload(code, pricing.total),
        details: result.data,
        pricing,
        items: snapshotItems,
      });
      return;
    }

    finalizeWithAnimation(code, snapshotItems, result.data, pricing, false);
  };

  const copyPixCode = async () => {
    if (!pixStage) return;
    try {
      await navigator.clipboard.writeText(pixStage.payload);
      setPixCopied(true);
      setTimeout(() => setPixCopied(false), 2400);
    } catch {
      /* Clipboard may be unavailable */
    }
  };

  const copySummary = async () => {
    if (!confirmed) return;
    try {
      await navigator.clipboard.writeText(confirmed.message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      /* Clipboard may be unavailable */
    }
  };

  if (sendingStage) {
    return (
      <section className="checkout-page section-padding" data-nav-tone="dark" data-theme-color="#fff3db">
        <div className="checkout-sending" role="status" aria-live="polite">
          <div className="sending-ember">
            <FlameIcon />
            <span className="sending-ring" aria-hidden="true" />
          </div>
          <h2>{sendingStage}</h2>
          <div className="sending-dots" aria-hidden="true"><i /><i /><i /></div>
        </div>
      </section>
    );
  }

  if (pixStage) {
    const mins = String(Math.floor(pixSeconds / 60)).padStart(2, "0");
    const secs = String(pixSeconds % 60).padStart(2, "0");
    return (
      <section className="checkout-page section-padding" data-nav-tone="dark" data-theme-color="#fff3db">
        <div className="checkout-pix-card">
          <div className="pix-head">
            <span className="confirmed-badge"><FlameIcon /><span>PIX · #{pixStage.code}</span></span>
            <span className="pix-timer">Expira em {mins}:{secs}</span>
          </div>
          <h2>Pague com <em>Pix</em></h2>
          <div className="pix-amount">{money(pixStage.pricing.total)}</div>

          <div className="pix-qr-box">
            <FakePixQr seed={`${pixStage.code}-${pixStage.pricing.total}`} />
          </div>

          <div className="pix-copy-box">
            <input id="pix-payload" name="pixPayload" type="text" readOnly value={pixStage.payload} aria-label="Código Pix Copia e Cola" />
            <button type="button" onClick={copyPixCode}>
              {pixCopied ? "Copiado!" : "Copiar código"}
            </button>
          </div>

          <div className="pix-actions">
            <button
              type="button"
              className="button button-red"
              onClick={() => finalizeWithAnimation(pixStage.code, pixStage.items, pixStage.details, pixStage.pricing, true)}
            >
              Já paguei <ArrowIcon />
            </button>
            <button
              type="button"
              className="pix-back-link"
              onClick={() => {
                setPixStage(null);
                setStep(2);
              }}
            >
              Escolher outra forma de pagamento
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (confirmed) {
    const paymentLabel =
      confirmed.details.payment === "pix"
        ? confirmed.pixPaid
          ? "Pix · Pago"
          : "Pix"
        : confirmed.details.payment === "cartao"
          ? `Cartão (${confirmed.details.cardMode === "debito" ? "Débito" : "Crédito"})`
          : confirmed.details.changeFor
            ? `Dinheiro (Troco p/ ${confirmed.details.changeFor})`
            : "Dinheiro";

    return (
      <section className="checkout-page section-padding" data-nav-tone="dark" data-theme-color="#fff3db">
        <div className="checkout-confirmed">
          <div className="confirmed-top-row">
            <span className="confirmed-badge"><FlameIcon /><span>PEDIDO #{confirmed.code}</span></span>
            <span className="confirmed-eta">
              {confirmed.details.method === "entrega" ? "Entrega · ~30–40 min" : "Retirada · ~15–20 min"}
            </span>
          </div>
          <h2>Pedido na <em>brasa,</em> {confirmed.details.name}.</h2>

          <div className="receipt-card">
            <div className="receipt-section">
              <span className="receipt-label">ITENS</span>
              <ul>
                {confirmed.items.map((line) => {
                  const product = productById(line.productId);
                  const lineExtras = extras.filter((e) => line.extras.includes(e.id)).map((e) => e.name);
                  return (
                    <li key={line.key}>
                      <div>
                        <b>{line.quantity}× {product?.name}</b>
                        {lineExtras.length > 0 && <small>+ {lineExtras.join(", ")}</small>}
                        {line.note && <small>Obs.: {line.note}</small>}
                      </div>
                      <span>{money(unitPrice(line) * line.quantity)}</span>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="receipt-totals">
              <div><span>Subtotal</span><span>{money(confirmed.pricing.subtotal)}</span></div>
              <div>
                <span>{confirmed.details.method === "entrega" ? "Entrega" : "Retirada"}</span>
                <span>{confirmed.pricing.deliveryFee > 0 ? money(confirmed.pricing.deliveryFee) : "Grátis"}</span>
              </div>
              {confirmed.pricing.couponDiscount > 0 && (
                <div className="is-saving"><span>Cupom {confirmed.pricing.couponCode}</span><span>- {money(confirmed.pricing.couponDiscount)}</span></div>
              )}
              {confirmed.pricing.cashbackUsed > 0 && (
                <div className="is-saving"><span>Cashback usado</span><span>- {money(confirmed.pricing.cashbackUsed)}</span></div>
              )}
              <div className="receipt-grand">
                <span>Total</span>
                <strong>{money(confirmed.pricing.total)}</strong>
              </div>
            </div>

            <div className="receipt-meta">
              <div>
                <span className="receipt-label">PAGAMENTO</span>
                <p>{paymentLabel}</p>
              </div>
              <div>
                <span className="receipt-label">{confirmed.details.method === "entrega" ? "ENDEREÇO" : "LOCAL"}</span>
                <p>{confirmed.details.method === "entrega" ? confirmed.details.address : "Balcão · Rua da Brasa, 420 — Porto Alegre"}</p>
              </div>
            </div>

            {confirmed.pricing.cashbackEarned > 0 && (
              <div className="receipt-cashback">
                +{money(confirmed.pricing.cashbackEarned)} de cashback adicionado · Saldo atual: <strong>{money(cashbackBalance)}</strong>
              </div>
            )}
          </div>

          <div className="confirmed-actions">
            <button type="button" className="button button-yellow" onClick={copySummary}>
              {copied ? "Comprovante copiado!" : "Copiar comprovante"}
            </button>
            <TransitionLink
              href="/cardapio"
              className="button button-red"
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
                  <input id="method-retirada" type="radio" name="method" value="retirada" checked={details.method === "retirada"} onChange={() => update("method", "retirada")} />
                  <span>
                    <b>Retirar no balcão</b>
                    <small>Grátis · ~15–20 min</small>
                  </span>
                </label>
                <label className={details.method === "entrega" ? "is-selected" : ""}>
                  <input id="method-entrega" type="radio" name="method" value="entrega" checked={details.method === "entrega"} onChange={() => update("method", "entrega")} />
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
                    id="checkout-name"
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
                    id="checkout-phone"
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
                    id="checkout-address"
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
                  id="checkout-note"
                  name="note"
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
                    id="checkout-coupon"
                    name="coupon"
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
                    id="checkout-cashback"
                    name="useCashback"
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
                        id={`payment-${opt.id}`}
                        type="radio"
                        name="payment"
                        value={opt.id}
                        checked={details.payment === opt.id}
                        onChange={() => update("payment", opt.id)}
                      />
                      <span>
                        <b>{opt.label}</b>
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
                    id="checkout-change"
                    name="changeFor"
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
                  <p>{details.method === "entrega" ? details.address : "Retirada no balcão (Rua da Brasa, 420 · Porto Alegre)"}</p>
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
                  {details.payment === "pix" && pricing.total > 0 ? "Gerar Pix e pagar" : "Finalizar pedido"} <ArrowIcon />
                </button>
              </div>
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
                    <Image src={product.image} alt={product.name} width={120} height={100} loading="eager" />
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
                    <Image src={item.image} alt={item.name} width={44} height={44} loading="eager" />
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
