import { z } from "zod";
import { extras, money, productById } from "@/data/products";
export const lineSchema = z.object({ key: z.string().max(100), productId: z.string().max(40), quantity: z.number().int().min(1).max(20), extras: z.array(z.string().max(30)).max(3), note: z.string().max(240) });
export const cartSchema = z.object({ version: z.literal(1), items: z.array(lineSchema).max(50) });
export type CartLine = z.infer<typeof lineSchema>;
export function unitPrice(line: CartLine): number {
  const product = productById(line.productId);
  if (!product) return 0;
  return product.price + (product.extras ? extras.filter((extra) => line.extras.includes(extra.id)).reduce((sum, extra) => sum + extra.price, 0) : 0);
}
export function cartTotal(items: CartLine[]) { return items.reduce((sum, line) => sum + unitPrice(line) * line.quantity, 0); }
export const checkoutSchema = z.object({
  name: z.string().trim().min(2, "Informe seu nome.").max(80),
  method: z.enum(["retirada", "entrega"]),
  payment: z.enum(["pix", "cartao", "dinheiro"]),
  address: z.string().trim().max(240),
  note: z.string().trim().max(300),
}).superRefine((data, ctx) => {
  if (data.method === "entrega" && data.address.length < 10) ctx.addIssue({ code: "custom", path: ["address"], message: "Informe rua, número e bairro para a entrega." });
});
export type Checkout = z.infer<typeof checkoutSchema>;
const paymentLabels: Record<Checkout["payment"], string> = { pix: "Pix", cartao: "Cartão", dinheiro: "Dinheiro" };
export function orderMessage(name: string, items: CartLine[], details: Checkout) {
  return [`Olá, ${name}! Quero fazer este pedido:`, "", ...items.map((line) => {
    const product = productById(line.productId);
    return [`${line.quantity}× ${product?.name} — ${money(unitPrice(line) * line.quantity)}`, ...extras.filter((extra) => line.extras.includes(extra.id)).map((extra) => `  + ${extra.name}`), ...(line.note ? [`  Obs.: ${line.note}`] : [])].join("\n");
  }), "", `Subtotal: ${money(cartTotal(items))}`, `Nome: ${details.name}`, `Modalidade: ${details.method}`, `Pagamento na entrega/retirada: ${paymentLabels[details.payment]}`, ...(details.method === "entrega" ? [`Endereço: ${details.address}`, "Taxa e prazo de entrega a confirmar."] : []), ...(details.note ? [`Observações: ${details.note}`] : []), "Aguardo confirmação da disponibilidade e do valor final."].join("\n");
}
