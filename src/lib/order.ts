import { z } from "zod";
import { extras, money, productById } from "@/data/products";

export const lineSchema = z.object({
  key: z.string().max(100),
  productId: z.string().max(40),
  quantity: z.number().int().min(1).max(20),
  extras: z.array(z.string().max(30)).max(3),
  note: z.string().max(240),
});
export const cartSchema = z.object({ version: z.literal(1), items: z.array(lineSchema).max(50) });
export type CartLine = z.infer<typeof lineSchema>;

export function unitPrice(line: CartLine): number {
  const product = productById(line.productId);
  if (!product) return 0;
  return product.price + (product.extras ? extras.filter((extra) => line.extras.includes(extra.id)).reduce((sum, extra) => sum + extra.price, 0) : 0);
}

export function cartTotal(items: CartLine[]) {
  return items.reduce((sum, line) => sum + unitPrice(line) * line.quantity, 0);
}

export const checkoutSchema = z.object({
  name: z.string().trim().min(2, "Informe seu nome.").max(80),
  phone: z.string().trim().max(24).optional().default(""),
  method: z.enum(["retirada", "entrega"]),
  payment: z.enum(["pix", "cartao", "dinheiro"]),
  cardMode: z.enum(["credito", "debito"]).optional().default("credito"),
  changeFor: z.string().trim().max(40).optional().default(""),
  address: z.string().trim().max(240),
  note: z.string().trim().max(300),
}).superRefine((data, ctx) => {
  if (data.method === "entrega" && data.address.length < 10) {
    ctx.addIssue({ code: "custom", path: ["address"], message: "Informe rua, número e bairro para a entrega." });
  }
});

export type Checkout = z.infer<typeof checkoutSchema>;

export type OrderPricing = {
  subtotal: number;
  deliveryFee: number;
  couponCode?: string;
  couponDiscount: number;
  cashbackUsed: number;
  cashbackEarned: number;
  total: number;
};

const paymentLabels: Record<Checkout["payment"], string> = {
  pix: "Pix",
  cartao: "Cartão",
  dinheiro: "Dinheiro",
};

export function orderMessage(name: string, items: CartLine[], details: Checkout, pricing?: OrderPricing) {
  const subtotal = pricing?.subtotal ?? cartTotal(items);
  const paymentDetail =
    details.payment === "cartao"
      ? `${paymentLabels[details.payment]} (${details.cardMode === "debito" ? "Débito" : "Crédito"})`
      : details.payment === "dinheiro" && details.changeFor
        ? `${paymentLabels[details.payment]} (Troco para ${details.changeFor})`
        : paymentLabels[details.payment];

  return [
    `Olá, ${name}! Quero fazer este pedido:`,
    "",
    ...items.map((line) => {
      const product = productById(line.productId);
      return [
        `${line.quantity}× ${product?.name} — ${money(unitPrice(line) * line.quantity)}`,
        ...extras.filter((extra) => line.extras.includes(extra.id)).map((extra) => `  + ${extra.name}`),
        ...(line.note ? [`  Obs.: ${line.note}`] : []),
      ].join("\n");
    }),
    "",
    `Subtotal: ${money(subtotal)}`,
    ...(pricing && pricing.deliveryFee > 0 ? [`Entrega estimada: ${money(pricing.deliveryFee)}`] : []),
    ...(pricing?.couponCode && pricing.couponDiscount > 0 ? [`Cupom (${pricing.couponCode}): -${money(pricing.couponDiscount)}`] : []),
    ...(pricing && pricing.cashbackUsed > 0 ? [`Cashback utilizado: -${money(pricing.cashbackUsed)}`] : []),
    `Total final: ${money(pricing?.total ?? subtotal)}`,
    ...(pricing && pricing.cashbackEarned > 0 ? [`Cashback ganho neste pedido: +${money(pricing.cashbackEarned)}`] : []),
    "",
    `Nome: ${details.name}`,
    ...(details.phone ? [`WhatsApp: ${details.phone}`] : []),
    `Modalidade: ${details.method === "entrega" ? "Entrega" : "Retirada no balcão"}`,
    `Pagamento: ${paymentDetail}`,
    ...(details.method === "entrega" ? [`Endereço: ${details.address}`] : []),
    ...(details.note ? [`Observações: ${details.note}`] : []),
    "Aguardo confirmação do pedido.",
  ].join("\n");
}
